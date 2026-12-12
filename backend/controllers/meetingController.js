const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Meeting = require('../models/Meeting');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_MEETINGS_FILE = path.join(DATA_DIR, 'meetings_db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (_) {}
  }
}

function loadMeetingsDb() {
  ensureDataDir();
  if (fs.existsSync(DB_MEETINGS_FILE)) {
    try {
      const raw = fs.readFileSync(DB_MEETINGS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch (_) {}
  }
  return [];
}

function saveMeetingsDb(list) {
  ensureDataDir();
  try {
    fs.writeFileSync(DB_MEETINGS_FILE, JSON.stringify(list, null, 2), 'utf8');
    return true;
  } catch (_) {
    return false;
  }
}

let sendMeetingWhatsAppAlert = async () => {};
let sendVisitorWhatsAppAlert = async () => {};
try {
  const wa = require('../services/whatsappService');
  if (wa && wa.sendMeetingWhatsAppAlert) sendMeetingWhatsAppAlert = wa.sendMeetingWhatsAppAlert;
  if (wa && wa.sendVisitorWhatsAppAlert) sendVisitorWhatsAppAlert = wa.sendVisitorWhatsAppAlert;
} catch (_) {}

let sendMeetingEmailAlert = async () => {};
try {
  const mail = require('../services/emailService');
  if (mail && mail.sendMeetingEmailAlert) sendMeetingEmailAlert = mail.sendMeetingEmailAlert;
} catch (_) {}

// Check slot availability (Appointment hours: strictly 10:00 AM - 04:00 PM, no past slots)
async function checkAvailability(req, res) {
  try {
    const { teacherId, date, timeSlot } = req.query;
    if (!teacherId || !date || !timeSlot) {
      return res.status(400).json({ success: false, message: 'teacherId, date and timeSlot are required.' });
    }

    const now = new Date();
    const todayYear = now.getFullYear();
    const todayMonth = String(now.getMonth() + 1).padStart(2, '0');
    const todayDay = String(now.getDate()).padStart(2, '0');
    const todayStr = `${todayYear}-${todayMonth}-${todayDay}`;

    // 1. Cannot book past date
    if (date < todayStr) {
      return res.json({ available: false, reason: 'Cannot book appointment for a past date' });
    }

    // 2. Strict appointment hours 10:00 AM - 04:00 PM (10:00 to 16:00)
    const [startHourStr, startMinStr] = (timeSlot.split('-')[0] || '').trim().split(':');
    const startHour = parseInt(startHourStr, 10);
    const startMin = parseInt(startMinStr || '0', 10);
    const slotTotalMinutes = startHour * 60 + startMin;

    if (isNaN(slotTotalMinutes) || slotTotalMinutes < 10 * 60 || slotTotalMinutes > 16 * 60) {
      return res.json({ available: false, reason: 'Appointment hours are strictly 10:00 AM to 04:00 PM' });
    }

    // 3. Cannot book past slots for today
    if (date === todayStr) {
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      if (slotTotalMinutes <= currentMinutes) {
        return res.json({ available: false, reason: 'This time slot has already passed' });
      }
    }

    const meetings = loadMeetingsDb();
    const busy = meetings.find(m => 
      m.teacherId === teacherId && 
      m.date === date && 
      m.timeSlot === timeSlot && 
      m.status !== 'denied' && 
      m.status !== 'completed'
    );
    if (busy) {
      return res.json({ available: false, reason: 'Slot already reserved by another visitor appointment' });
    }

    return res.json({ available: true, reason: 'Faculty is available for appointment' });
  } catch (e) {
    return res.json({ available: true, reason: 'Faculty is available for appointment' });
  }
}

// Book a new meeting and save permanently
async function bookMeeting(req, res, next) {
  try {
    const {
      id,
      passCode,
      visitorName,
      visitorPhone,
      visitorCategory,
      purpose,
      department,
      teacherId,
      teacherName,
      teacherEmail,
      teacherPhone,
      teacherWhatsapp,
      cabin,
      date,
      timeSlot,
      duration
    } = req.body;

    const assignedPassCode = passCode || `BMS-${Math.floor(1000 + Math.random() * 9000)}`;
    const assignedId = id || `MTG-${Math.floor(1000 + Math.random() * 9000)}`;
    let resolvedTeacherEmail = (teacherEmail || '').trim();
    let resolvedTeacherWhatsapp = (teacherWhatsapp || teacherPhone || '').trim();

    // Auto-lookup in faculty_db.json if email or whatsapp is missing from request
    if (!resolvedTeacherEmail || !resolvedTeacherWhatsapp) {
      try {
        const DB_FACULTY_FILE = path.join(DATA_DIR, 'faculty_db.json');
        if (fs.existsSync(DB_FACULTY_FILE)) {
          const rawFac = fs.readFileSync(DB_FACULTY_FILE, 'utf8');
          const facList = JSON.parse(rawFac);
          if (Array.isArray(facList)) {
            const fac = facList.find(f => 
              (teacherId && f.id === teacherId) || 
              (teacherName && f.name && f.name.toLowerCase().trim() === String(teacherName).toLowerCase().trim())
            );
            if (fac) {
              if (!resolvedTeacherEmail && fac.email) {
                resolvedTeacherEmail = fac.email.trim();
                console.log(`🔍 [Faculty DB Match]: Resolved email "${resolvedTeacherEmail}" for ${fac.name}`);
              }
              if (!resolvedTeacherWhatsapp && (fac.whatsapp || fac.phone)) {
                resolvedTeacherWhatsapp = (fac.whatsapp || fac.phone).trim();
              }
            }
          }
        }
      } catch (_) {}
    }

    console.log('\n======================================================');
    console.log('📥 [NEW APPOINTMENT BOOKING RECEIVED FROM KIOSK]');
    console.log(`👤 Visitor: ${visitorName || 'Guest'} (${visitorPhone || 'No Phone'})`);
    console.log(`🎯 Purpose: ${purpose || 'Appointment'}`);
    console.log(`👨‍🏫 Faculty: ${teacherName || 'Faculty'} (WA: ${resolvedTeacherWhatsapp || 'None'})`);
    console.log(`📧 Faculty Email (Receiver): ${resolvedTeacherEmail || 'NONE CONFIGURED'}`);
    console.log(`🎫 Pass Code: ${assignedPassCode}`);
    console.log('======================================================\n');

    const meetingData = {
      id: assignedId,
      passCode: assignedPassCode,
      visitorName: visitorName || 'Visitor',
      visitorPhone: visitorPhone || '',
      visitorCategory: visitorCategory || 'Parents',
      purpose: purpose || 'General Appointment',
      department: department || 'General',
      teacherId: teacherId || 'FAC-DEFAULT',
      teacherName: teacherName || 'Faculty Member',
      teacherEmail: resolvedTeacherEmail,
      teacherPhone: teacherPhone || resolvedTeacherWhatsapp || '',
      teacherWhatsapp: resolvedTeacherWhatsapp || teacherWhatsapp || teacherPhone || '',
      cabin: cabin || 'Faculty Block',
      date: date || new Date().toISOString().split('T')[0],
      timeSlot: timeSlot || '11:00 - 11:30',
      duration: duration || 30,
      status: 'pending',
      remindersSent: ['initial_booking'],
      createdAt: new Date().toISOString()
    };

    const meetingsList = loadMeetingsDb();
    meetingsList.unshift(meetingData);
    saveMeetingsDb(meetingsList);

    if (mongoose.connection.readyState === 1) {
      try {
        await Meeting.create(meetingData);
      } catch (_) {}
    }

    console.log(`💾 [Appointment Saved to Disk]: ID=${assignedId} | Pass=${assignedPassCode}`);

    // 1. Dispatch WhatsApp Alert to teacher
    try {
      console.log(`🚀 [Dispatching WhatsApp Alert to Teacher at ${meetingData.teacherWhatsapp}]...`);
      await sendMeetingWhatsAppAlert(meetingData);
    } catch (err) {
      console.error('❌ [WhatsApp Dispatch Error]:', err.message);
    }

    // 2. Dispatch WhatsApp Confirmation Pass to Visitor (Ensures visitor has chat open with bot)
    try {
      if (meetingData.visitorPhone) {
        console.log(`🚀 [Dispatching WhatsApp Pass to Visitor at ${meetingData.visitorPhone}]...`);
        await sendVisitorWhatsAppAlert(meetingData);
      }
    } catch (err) {
      console.error('❌ [Visitor WhatsApp Dispatch Error]:', err.message);
    }

    // 3. Dispatch Email Alert directly to teacher's inbox
    try {
      console.log(`🚀 [Dispatching Email Alert to Teacher at ${meetingData.teacherEmail || 'NO EMAIL'}]...`);
      await sendMeetingEmailAlert(meetingData);
    } catch (err) {
      console.error('❌ [Email Dispatch Error]:', err.message);
    }

    res.status(201).json({
      success: true,
      message: 'Appointment registered successfully.',
      meeting: meetingData
    });
  } catch (e) {
    console.error('❌ [bookMeeting Exception]:', e.message);
    next(e);
  }
}

// Real-time status polling for Kiosk pass screen
async function checkMeetingStatus(req, res) {
  try {
    const id = req.params.id;
    const meetingsList = loadMeetingsDb();
    const meeting = meetingsList.find(m => m.passCode === id || m.id === id || m._id === id);

    if (!meeting) {
      return res.json({ success: true, status: 'pending', passCode: id });
    }

    return res.json({ success: true, status: meeting.status, meeting });
  } catch (err) {
    return res.json({ success: true, status: 'pending' });
  }
}

// WhatsApp Reply Handler: Teacher responds ACCEPT or DENY
async function handleWhatsAppReply(identifier, status) {
  try {
    const cleanId = (identifier || '').trim();
    const cleanDigits = cleanId.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : cleanDigits;

    const meetingsList = loadMeetingsDb();
    let meeting = meetingsList.find(m => m.passCode && m.passCode.toUpperCase() === cleanId.toUpperCase());

    if (!meeting && cleanDigits) {
      meeting = meetingsList.find(m => {
        const teachWa = (m.teacherWhatsapp || m.teacherPhone || '').replace(/[^0-9]/g, '');
        const teachLast10 = teachWa.length >= 10 ? teachWa.slice(-10) : teachWa;
        return m.status === 'pending' && ((teachLast10 && teachLast10 === last10) || cleanDigits.includes(teachWa) || teachWa.includes(cleanDigits));
      });
    }

    if (!meeting) {
      meeting = meetingsList.find(m => m.status === 'pending');
    }

    if (!meeting) {
      console.warn(`⚠️ [WhatsApp Sync]: No pending appointment found for identifier: "${identifier}"`);
      return { success: false };
    }

    meeting.status = status;
    meeting.respondedAt = new Date().toISOString();
    saveMeetingsDb(meetingsList);

    if (mongoose.connection.readyState === 1) {
      try {
        await Meeting.updateOne({ passCode: meeting.passCode }, { $set: { status, respondedAt: new Date() } });
      } catch (_) {}
    }

    console.log(`\n🎉 [STATUS UPDATED VIA WHATSAPP]: Pass ${meeting.passCode} is now permanently "${status.toUpperCase()}"!`);
    return { success: true, meeting };
  } catch (err) {
    console.error('❌ [handleWhatsAppReply Error]:', err.message);
    return { success: false, error: err.message };
  }
}

// WhatsApp Appointment Completion Handler (Visitor or Teacher sends "DONE" or "YES")
async function handleMeetingCompletion(identifier, rawText = '') {
  try {
    const cleanId = (identifier || '').trim();
    const cleanDigits = cleanId.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : cleanDigits;

    const meetingsList = loadMeetingsDb();
    // Sort strictly by createdAt descending so absolute newest appointments are evaluated first!
    const sorted = meetingsList.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const todayStr = new Date().toISOString().slice(0, 10);

    let meeting = null;

    // 1. Look for today's accepted appointment matching sender's phone
    if (last10) {
      meeting = sorted.find(m => {
        if (m.date !== todayStr || m.status !== 'accepted') return false;
        const visPhone = (m.visitorPhone || '').replace(/[^0-9]/g, '');
        const visLast10 = visPhone.length >= 10 ? visPhone.slice(-10) : visPhone;
        const teachPhone = (m.teacherWhatsapp || m.teacherPhone || '').replace(/[^0-9]/g, '');
        const teachLast10 = teachPhone.length >= 10 ? teachPhone.slice(-10) : teachPhone;
        return (visLast10 && visLast10 === last10) || (teachLast10 && teachLast10 === last10);
      });
    }

    // 2. Look for any accepted appointment matching sender's phone (newest first)
    if (!meeting && last10) {
      meeting = sorted.find(m => {
        if (m.status !== 'accepted') return false;
        const visPhone = (m.visitorPhone || '').replace(/[^0-9]/g, '');
        const visLast10 = visPhone.length >= 10 ? visPhone.slice(-10) : visPhone;
        const teachPhone = (m.teacherWhatsapp || m.teacherPhone || '').replace(/[^0-9]/g, '');
        const teachLast10 = teachPhone.length >= 10 ? teachPhone.slice(-10) : teachPhone;
        return (visLast10 && visLast10 === last10) || (teachLast10 && teachLast10 === last10);
      });
    }

    // 3. Check if sender's phone matches any active appointment (even if still pending)
    if (!meeting && last10) {
      meeting = sorted.find(m => {
        const visPhone = (m.visitorPhone || '').replace(/[^0-9]/g, '');
        const visLast10 = visPhone.length >= 10 ? visPhone.slice(-10) : visPhone;
        return visLast10 && visLast10 === last10;
      });
    }

    // 4. Check if a passCode was mentioned in the text (e.g. "DONE BMS-3836")
    if (!meeting && rawText) {
      const passMatch = rawText.match(/BMS-?\d{4}/i);
      if (passMatch) {
        const pass = passMatch[0].replace('-', '').toUpperCase();
        meeting = sorted.find(m => (m.passCode || '').replace('-', '').toUpperCase() === pass);
      }
    }

    // 5. Fallback: today's most recent accepted appointment
    if (!meeting) {
      meeting = sorted.find(m => m.date === todayStr && m.status === 'accepted');
    }

    // 6. Fallback: Most recent accepted appointment overall
    if (!meeting) {
      meeting = sorted.find(m => m.status === 'accepted');
    }

    // 7. Fallback: Any recent pending appointment
    if (!meeting) {
      meeting = sorted.find(m => m.status === 'pending') || sorted[0];
    }

    if (!meeting) {
      console.warn(`⚠️ [Appointment Completion]: No active appointment found to complete for identifier: "${identifier}"`);
      return { success: false, reason: 'No active appointment session found' };
    }

    // Update the master record in meetingsList
    const targetInDb = meetingsList.find(m => m.id === meeting.id || m.passCode === meeting.passCode);
    if (targetInDb) {
      targetInDb.status = 'completed';
      targetInDb.endedAt = new Date().toISOString();
    } else {
      meeting.status = 'completed';
      meeting.endedAt = new Date().toISOString();
    }
    saveMeetingsDb(meetingsList);

    if (mongoose.connection.readyState === 1) {
      try {
        await Meeting.updateOne(
          { passCode: meeting.passCode }, 
          { $set: { status: 'completed', endedAt: new Date() } }
        );
      } catch (_) {}
    }

    console.log(`\n🏁 [APPOINTMENT SESSION COMPLETED]: Pass ${meeting.passCode} with ${meeting.teacherName} marked COMPLETED!`);
    return { success: true, meeting };
  } catch (err) {
    console.error('❌ [handleMeetingCompletion Error]:', err.message);
    return { success: false, error: err.message };
  }
}

// REST API for ending an appointment
async function completeMeetingApi(req, res) {
  try {
    const { id } = req.params;
    const result = await handleMeetingCompletion(id, 'DONE');
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
}

// 1-Tap Mobile Web Response (from Email button)
async function respondMeetingWeb(req, res) {
  try {
    const { id, status } = req.params;
    const cleanStatus = status.toLowerCase() === 'accepted' ? 'accepted' : 'denied';

    const meetingsList = loadMeetingsDb();
    const meeting = meetingsList.find(m => m.passCode === id || m.id === id || m._id === id);

    if (meeting) {
      meeting.status = cleanStatus;
      meeting.respondedAt = new Date().toISOString();
      saveMeetingsDb(meetingsList);
    }

    if (mongoose.connection.readyState === 1) {
      try {
        await Meeting.updateOne({ passCode: id }, { $set: { status: cleanStatus, respondedAt: new Date() } });
      } catch (_) {}
    }

    const isAccepted = cleanStatus === 'accepted';
    const color = isAccepted ? '#16a34a' : '#dc2626';
    const title = isAccepted ? 'Appointment Accepted' : 'Appointment Declined';
    const icon = isAccepted ? '✅' : '❌';

    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${title} - BMSCCM</title>
        <style>
          body { font-family: -apple-system, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 16px; }
          .card { background: #1e293b; border: 1px solid #334155; border-radius: 20px; padding: 32px 24px; max-width: 420px; width: 100%; text-align: center; }
          .icon { font-size: 54px; margin-bottom: 12px; }
          h2 { color: ${color}; margin: 8px 0; font-size: 24px; font-weight: 800; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; }
          .pass { display: inline-block; background: #0f172a; padding: 6px 14px; border-radius: 8px; color: #38bdf8; font-family: monospace; font-size: 16px; margin: 12px 0; border: 1px solid #38bdf840; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="icon">${icon}</div>
          <h2>${title}</h2>
          <div class="pass">Pass: ${id}</div>
          <p>Your response has been synchronized with the campus entrance kiosk screen. The visitor has been notified.</p>
          <p style="color: #64748b; font-size: 12px; margin-top: 24px;">BMS College of Commerce and Management</p>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    return res.status(500).send('Error recording response');
  }
}

async function hydrateMeetingsFromMongo() {
  if (!fs.existsSync(DB_MEETINGS_FILE) && mongoose.connection.readyState === 1) {
    try {
      const dbList = await Meeting.find().sort({ createdAt: -1 }).lean();
      if (dbList && dbList.length > 0) {
        saveMeetingsDb(dbList);
        console.log(`☁️ [MongoDB Sync]: Restored ${dbList.length} appointment(s) from Atlas.`);
      }
    } catch (_) {}
  }
}

async function listMeetings(req, res) {
  await hydrateMeetingsFromMongo();
  const meetings = loadMeetingsDb();
  return res.json({ success: true, count: meetings.length, meetings });
}

async function updateStatus(req, res) {
  const { id } = req.params;
  const { status, reason } = req.body;
  const meetings = loadMeetingsDb();
  const meeting = meetings.find(m => m.passCode === id || m.id === id);
  if (meeting) {
    meeting.status = status;
    if (reason) meeting.statusReason = reason;
    meeting.respondedAt = new Date().toISOString();
    saveMeetingsDb(meetings);
  }
  if (mongoose.connection.readyState === 1) {
    try {
      await Meeting.updateOne(
        { $or: [{ passCode: id }, { id }] },
        { $set: { status, ...(reason ? { statusReason: reason } : {}), respondedAt: new Date() } }
      );
    } catch (_) {}
  }
  return res.json({ success: true, status });
}

module.exports = {
  loadMeetingsDb,
  saveMeetingsDb,
  hydrateMeetingsFromMongo,
  checkAvailability,
  bookMeeting,
  checkMeetingStatus,
  handleWhatsAppReply,
  handleMeetingCompletion,
  completeMeetingApi,
  respondMeetingWeb,
  listMeetings,
  updateStatus
};
