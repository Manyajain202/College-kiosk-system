const express = require('express');
const router = express.Router();
const controller = require('../controllers/meetingController');

// Direct route bindings with logging
router.get('/availability', (req, res, next) => {
  if (controller && typeof controller.checkAvailability === 'function') {
    return controller.checkAvailability(req, res, next);
  }
  return res.json({ success: true, available: true });
});

router.post('/', (req, res, next) => {
  console.log('📥 [Router Received]: Incoming POST /api/meetings body:', req.body);
  if (controller && typeof controller.bookMeeting === 'function') {
    return controller.bookMeeting(req, res, next);
  }
  console.error('❌ [meetingRoutes Error]: controller.bookMeeting is NOT a function!');
  return res.status(500).json({ success: false, message: 'Meeting controller function bookMeeting not found' });
});

router.get('/', (req, res, next) => {
  if (controller && typeof controller.listMeetings === 'function') {
    return controller.listMeetings(req, res, next);
  }
  return res.json({ success: true, meetings: [] });
});

router.patch('/:id/status', (req, res, next) => {
  if (controller && typeof controller.updateStatus === 'function') {
    return controller.updateStatus(req, res, next);
  }
  return res.json({ success: true });
});

router.get('/status/:id', (req, res, next) => {
  if (controller && typeof controller.checkMeetingStatus === 'function') {
    return controller.checkMeetingStatus(req, res, next);
  }
  return res.json({ success: true, status: 'pending' });
});

router.post('/complete/:id', (req, res, next) => {
  if (controller && typeof controller.completeMeetingApi === 'function') {
    return controller.completeMeetingApi(req, res, next);
  }
  return res.json({ success: true });
});

router.post('/:id/complete', (req, res, next) => {
  if (controller && typeof controller.completeMeetingApi === 'function') {
    return controller.completeMeetingApi(req, res, next);
  }
  return res.json({ success: true });
});

router.get('/respond/:id/:status', (req, res, next) => {
  if (controller && typeof controller.respondMeetingWeb === 'function') {
    return controller.respondMeetingWeb(req, res, next);
  }
  return res.json({ success: true, message: 'Response received' });
});

// End-of-Day Visitor Report Dispatch (Manual & Automated trigger)
router.get('/send-daily-report', async (req, res) => {
  try {
    const { generateAndSendDailyReports } = require('../services/reportService');
    const targetDate = req.query.date || null;
    const teacherId = req.query.teacherId || null;
    const result = await generateAndSendDailyReports(targetDate, teacherId);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/send-daily-report', async (req, res) => {
  try {
    const { generateAndSendDailyReports } = require('../services/reportService');
    const targetDate = req.body?.date || req.query.date || null;
    const teacherId = req.body?.teacherId || req.query.teacherId || null;
    const result = await generateAndSendDailyReports(targetDate, teacherId);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Instant Testing Route for Follow-Up Completion Prompt (No waiting for 15 minutes!)
router.get('/trigger-followup', async (req, res) => {
  try {
    const { loadMeetingsDb } = require('../controllers/meetingController');
    const { sendAppointmentCompletionPrompt } = require('../services/whatsappService');
    const meetings = loadMeetingsDb();
    
    if (!meetings || meetings.length === 0) {
      return res.status(404).json({ success: false, message: 'No appointment records found in database.' });
    }

    // Sort strictly by createdAt descending so absolute newest appointment is first!
    const sorted = meetings.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    let target = null;

    // 1. Direct phone filter override: e.g. /trigger-followup?phone=9019646918
    const phoneFilter = (req.query.phone || req.query.visitorPhone || '').replace(/[^0-9]/g, '');
    if (phoneFilter) {
      const last10 = phoneFilter.slice(-10);
      target = sorted.find(m => {
        const vp = (m.visitorPhone || '').replace(/[^0-9]/g, '');
        const tp = (m.teacherWhatsapp || m.teacherPhone || '').replace(/[^0-9]/g, '');
        return vp.slice(-10) === last10 || tp.slice(-10) === last10;
      });
    }

    // 2. Direct ID or Passcode filter override: e.g. /trigger-followup?id=BMS-4719
    const idFilter = (req.query.id || req.query.passCode || '').trim().toUpperCase();
    if (!target && idFilter) {
      target = sorted.find(m => (m.id || '').toUpperCase() === idFilter || (m.passCode || '').toUpperCase() === idFilter);
    }

    // 3. Auto-detect today's newest appointment (today's accepted, then today's pending, then today's any)
    const todayStr = new Date().toISOString().slice(0, 10);
    if (!target) {
      target = sorted.find(m => m.date === todayStr && m.status === 'accepted') ||
               sorted.find(m => m.date === todayStr && m.status === 'pending') ||
               sorted.find(m => m.date === todayStr);
    }

    // 4. Fallback: absolute latest appointment created (sorted[0])
    if (!target) {
      target = sorted.find(m => m.status === 'accepted') ||
               sorted.find(m => m.status === 'pending') ||
               sorted[0];
    }
                 
    if (!target) {
      return res.status(404).json({ success: false, message: 'No active appointment found to test follow-up prompt.' });
    }

    console.log(`\n⏰ [MANUAL FOLLOW-UP TRIGGER]: Testing completion prompt for ${target.visitorName} (${target.visitorPhone}) with ${target.teacherName}...`);
    const sent = await sendAppointmentCompletionPrompt(target);

    if (sent) {
      if (!target.remindersSent) target.remindersSent = [];
      if (!target.remindersSent.includes('completion_prompt')) {
        target.remindersSent.push('completion_prompt');
      }
      const { saveMeetingsDb } = require('../controllers/meetingController');
      saveMeetingsDb(meetings);
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState === 1) {
        try {
          const Meeting = require('../models/Meeting');
          await Meeting.updateOne({ passCode: target.passCode }, { $set: { remindersSent: target.remindersSent } });
        } catch (_) {}
      }
    }

    return res.json({
      success: sent,
      appointmentId: target.id,
      passCode: target.passCode,
      date: target.date,
      timeSlot: target.timeSlot,
      visitorName: target.visitorName,
      visitorPhone: target.visitorPhone,
      teacherName: target.teacherName,
      teacherPhone: target.teacherPhone || target.teacherWhatsapp,
      status: target.status,
      message: sent 
        ? `✅ Follow-up prompt delivered to ${target.visitorName} (${target.visitorPhone})! Reply YES or DONE on WhatsApp to test session end.`
        : `⚠️ Could not dispatch WhatsApp message to ${target.visitorPhone}. Ensure WhatsApp Gateway is online.`
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/trigger-followup', async (req, res) => {
  try {
    const { loadMeetingsDb } = require('../controllers/meetingController');
    const { sendAppointmentCompletionPrompt } = require('../services/whatsappService');
    const { meetingId, phone } = req.body || {};
    const meetings = loadMeetingsDb();
    
    if (!meetings || meetings.length === 0) {
      return res.status(404).json({ success: false, message: 'No appointment records found in database.' });
    }

    // Sort strictly by createdAt descending so absolute newest appointment is first!
    const sorted = meetings.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    let target = null;

    if (meetingId) {
      target = sorted.find(m => m.id === meetingId || m.passCode === meetingId);
    }
    if (!target && phone) {
      const last10 = String(phone).replace(/[^0-9]/g, '').slice(-10);
      target = sorted.find(m => {
        const vp = (m.visitorPhone || '').replace(/[^0-9]/g, '');
        return vp.slice(-10) === last10;
      });
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    if (!target) {
      target = sorted.find(m => m.date === todayStr && m.status === 'accepted') ||
               sorted.find(m => m.date === todayStr && m.status === 'pending') ||
               sorted.find(m => m.date === todayStr);
    }
    if (!target) {
      target = sorted.find(m => m.status === 'accepted') ||
               sorted.find(m => m.status === 'pending') ||
               sorted[0];
    }
    if (!target) {
      return res.status(404).json({ success: false, message: 'No active appointment found to test follow-up prompt.' });
    }

    const sent = await sendAppointmentCompletionPrompt(target);
    return res.json({ success: sent, meeting: target });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
