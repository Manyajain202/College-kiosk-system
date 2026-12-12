/**
 * Automated Reminder and Follow-Up Service for BMSCCM Kiosk
 * 1. 15-Minute Prior Reminder: Dispatched to faculty WhatsApp & Email
 * 2. Automated Completion Prompt: Dispatched to visitor after their 15m or 30m appointment duration:
 *    "Are you done with the appointment with [Teacher Name]?"
 */
const path = require('path');
const mongoose = require('mongoose');
const Meeting = require('../models/Meeting');
const { loadMeetingsDb, saveMeetingsDb } = require('../controllers/meetingController');
const { sendReminderWhatsApp, sendAppointmentCompletionPrompt } = require('./whatsappService');
const { sendMeetingEmailAlert } = require('./emailService');

function getSlotTimeMinutes(timeSlotStr, duration = 30) {
  let startMinutes = 11 * 60; // default 11:00
  let endMinutes = 11 * 60 + 30;

  if (timeSlotStr && timeSlotStr.includes('-')) {
    const parts = timeSlotStr.split('-');
    
    // Clean and parse start time
    const startPart = (parts[0] || '').trim();
    let [startHStr, startMStr] = startPart.split(':');
    let startH = parseInt(startHStr, 10);
    let startM = parseInt((startMStr || '0').replace(/[^0-9]/g, ''), 10);
    
    if (!isNaN(startH)) {
      // In BMSCCM college hours (10:00 to 17:00), 1, 2, 3, 4, 5 are PM (13:00 to 17:00)
      if (startH < 8) startH += 12;
      startMinutes = startH * 60 + (isNaN(startM) ? 0 : startM);
    }

    // Clean and parse end time
    const endPart = (parts[1] || '').trim();
    let [endHStr, endMStr] = endPart.split(':');
    let endH = parseInt(endHStr, 10);
    let endM = parseInt((endMStr || '0').replace(/[^0-9]/g, ''), 10);

    if (!isNaN(endH)) {
      if (endH < 8) endH += 12;
      endMinutes = endH * 60 + (isNaN(endM) ? 0 : endM);
    } else {
      endMinutes = startMinutes + (Number(duration) || 30);
    }
  } else {
    endMinutes = startMinutes + (Number(duration) || 30);
  }

  return { startMinutes, endMinutes };
}

let lastDailyReportDate = null;

function startReminderScheduler() {
  console.log('⏰ [Reminder Service] Automated WhatsApp/Email reminder & appointment follow-up scheduler active (checks every 30s).');

  setInterval(async () => {
    try {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
      const currentDay = String(now.getDate()).padStart(2, '0');
      const todayStr = `${currentYear}-${currentMonth}-${currentDay}`;
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      // 3. Automated End-of-Day Visitor Summary Report at 16:00 (4:00 PM)
      if (currentMinutes >= 16 * 60 && lastDailyReportDate !== todayStr) {
        console.log(`\n⏰ [4:00 PM REACHED]: Triggering End-of-Day Visitor Reports for all teachers for ${todayStr}...`);
        try {
          const { generateAndSendDailyReports } = require('./reportService');
          await generateAndSendDailyReports(todayStr);
          lastDailyReportDate = todayStr;
        } catch (e) {
          console.error('❌ [Daily Report Dispatch Error]:', e.message);
        }
      }

      const meetingsList = loadMeetingsDb();
      let hasChanges = false;

      for (const meeting of meetingsList) {
        if (!meeting.remindersSent) meeting.remindersSent = [];

        // Only process meetings scheduled for today
        if (meeting.date !== todayStr) continue;

        const { startMinutes, endMinutes } = getSlotTimeMinutes(meeting.timeSlot, meeting.duration);

        // 1. 15-Minute Prior Reminder (for accepted appointments)
        if (
          meeting.status === 'accepted' &&
          !meeting.remindersSent.includes('15m_before') &&
          currentMinutes >= (startMinutes - 15) &&
          currentMinutes < startMinutes
        ) {
          console.log(`🔔 [15m Reminder]: Dispatching for ${meeting.visitorName} with ${meeting.teacherName} at ${meeting.timeSlot}...`);
          try {
            await sendReminderWhatsApp(meeting, '15m_before');
            await sendMeetingEmailAlert(meeting);
          } catch (e) {
            console.error('❌ [15m Reminder Dispatch Error]:', e.message);
          }
          meeting.remindersSent.push('15m_before');
          hasChanges = true;
        }

        // 2. Automated Follow-Up Prompt after Appointment Duration (15m or 30m)
        // Checks if current time has reached or passed the end of their meeting duration
        if (
          (meeting.status === 'accepted' || meeting.status === 'pending') &&
          meeting.status !== 'denied' &&
          meeting.status !== 'completed' &&
          !meeting.remindersSent.includes('completion_prompt') &&
          currentMinutes >= endMinutes
        ) {
          console.log(`\n======================================================`);
          console.log(`⏰ [APPOINTMENT DURATION ELAPSED]: ${meeting.duration}m passed for ${meeting.visitorName} & ${meeting.teacherName}`);
          console.log(`📲 Sending: "Are you done with the appointment with ${meeting.teacherName}?" to ${meeting.visitorPhone}`);
          console.log(`======================================================\n`);

          let promptSent = false;
          try {
            promptSent = await sendAppointmentCompletionPrompt(meeting);
          } catch (e) {
            console.error('❌ [Completion Prompt Dispatch Error]:', e.message);
          }

          meeting.promptAttempts = (meeting.promptAttempts || 0) + 1;
          if (promptSent || meeting.promptAttempts >= 2) {
            meeting.remindersSent.push('completion_prompt');
            hasChanges = true;
            if (promptSent) {
              console.log(`✅ [Follow-Up Prompt Sent]: Prompt delivered to ${meeting.visitorName}!\n`);
            } else {
              console.log(`ℹ️ [Follow-Up Notice]: Attempted prompt to ${meeting.visitorName} (${meeting.visitorPhone}). Marked complete to prevent loop.\n`);
            }
          } else {
            console.warn(`⚠️ [Follow-Up Prompt Retry Pending]: Could not deliver to ${meeting.visitorName}. Will retry once more...\n`);
          }
        }
      }

      if (hasChanges) {
        saveMeetingsDb(meetingsList);

        if (mongoose.connection.readyState === 1) {
          try {
            for (const m of meetingsList) {
              await Meeting.updateOne(
                { passCode: m.passCode },
                { $set: { remindersSent: m.remindersSent } }
              );
            }
          } catch (_) {}
        }
      }

    } catch (loopErr) {
      console.error('❌ [Reminder Scheduler Loop Error]:', loopErr.message);
    }
  }, 30 * 1000); // Runs every 30 seconds
}

module.exports = { startReminderScheduler, getSlotTimeMinutes };
