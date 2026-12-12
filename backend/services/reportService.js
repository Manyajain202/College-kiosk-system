/**
 * Daily Faculty Visitor Report Service for BMSCCM Kiosk
 * Delivers an end-of-day summary report (at 16:00 / 16:30 or on demand)
 * to each faculty member detailing all visitors who booked appointments that day.
 */
const { loadMeetingsDb } = require('../controllers/meetingController');
const { sendRawWhatsApp } = require('./whatsappService');
const { sendDailyReportEmail } = require('./emailService');

function getTodayDateStr() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReportDate(dateStr) {
  try {
    const [y, m, d] = dateStr.split('-');
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return dt.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (_) {
    return dateStr;
  }
}

/**
 * Generate and dispatch end-of-day visitor reports to faculty members
 * @param {string} [targetDate] - Date string YYYY-MM-DD (defaults to today)
 * @param {string} [specificTeacherId] - Optional filter for a specific teacher
 */
async function generateAndSendDailyReports(targetDate = null, specificTeacherId = null) {
  const reportDate = targetDate || getTodayDateStr();
  const formattedDate = formatReportDate(reportDate);
  const meetingsList = loadMeetingsDb();

  console.log('\n======================================================');
  console.log(`📋 [DAILY VISITOR REPORT]: Generating reports for date: ${reportDate}`);
  console.log('======================================================\n');

  // Filter meetings for target date
  const dayMeetings = meetingsList.filter(m => m.date === reportDate);

  if (!dayMeetings || dayMeetings.length === 0) {
    console.log(`ℹ️ [Daily Report]: No appointments were scheduled for ${reportDate}.`);
    return {
      success: true,
      date: reportDate,
      totalMeetings: 0,
      dispatchedCount: 0,
      teachers: [],
      message: `No appointments found for ${reportDate}.`
    };
  }

  // Group meetings by teacher: Use normalized 10-digit phone number or email so different teacher ID variations for the same teacher are combined!
  const teacherMap = new Map();

  for (const m of dayMeetings) {
    const rawPhone = (m.teacherWhatsapp || m.teacherPhone || '').replace(/[^0-9]/g, '');
    const cleanPhone = rawPhone.length >= 10 ? rawPhone.slice(-10) : '';
    const cleanEmail = (m.teacherEmail || '').trim().toLowerCase();
    
    // Group key prioritizes normalized phone, then email, then teacherId
    const key = cleanPhone || cleanEmail || m.teacherId || m.teacherName;
    if (!teacherMap.has(key)) {
      teacherMap.set(key, {
        teacherId: m.teacherId || '',
        teacherName: m.teacherName || 'Faculty Member',
        teacherPhone: m.teacherWhatsapp || m.teacherPhone || '',
        teacherEmail: m.teacherEmail || '',
        cabin: m.cabin || '',
        meetings: []
      });
    }
    const existing = teacherMap.get(key);
    if (!existing.teacherPhone && (m.teacherWhatsapp || m.teacherPhone)) {
      existing.teacherPhone = m.teacherWhatsapp || m.teacherPhone;
    }
    if (!existing.teacherEmail && m.teacherEmail) {
      existing.teacherEmail = m.teacherEmail;
    }
    existing.meetings.push(m);
  }

  const results = [];

  for (const [key, teacherData] of teacherMap.entries()) {
    if (specificTeacherId && teacherData.teacherId !== specificTeacherId && teacherData.teacherName !== specificTeacherId) {
      continue;
    }

    const { teacherName, teacherPhone, teacherEmail, meetings } = teacherData;

    const totalVisitors = meetings.length;
    const completedCount = meetings.filter(m => m.status === 'completed').length;
    const acceptedCount = meetings.filter(m => m.status === 'accepted').length;
    const pendingCount = meetings.filter(m => m.status === 'pending').length;
    const deniedCount = meetings.filter(m => m.status === 'denied').length;

    // Build visitor breakdown text
    let visitorLines = '';
    meetings.forEach((m, idx) => {
      let statusIcon = '⏳';
      let statusLabel = 'Scheduled';
      if (m.status === 'completed') {
        statusIcon = '✅';
        statusLabel = 'Completed';
      } else if (m.status === 'accepted') {
        statusIcon = '🕒';
        statusLabel = 'Accepted';
      } else if (m.status === 'denied') {
        statusIcon = '❌';
        statusLabel = 'Declined';
      } else if (m.status === 'pending') {
        statusIcon = '⏳';
        statusLabel = 'Pending';
      }

      visitorLines += `\n${idx + 1}. *${m.visitorName}* (${m.visitorCategory || 'Visitor'})\n   Slot: ${m.timeSlot} (${m.duration || 15} mins)\n   Purpose: ${m.purpose || 'General Consultation'}\n   ${statusIcon} Status: ${statusLabel}\n   Contact: ${m.visitorPhone || 'N/A'}\n`;
    });

    const reportMessage = 
`🎓 *BMS College of Commerce & Management (BMSCCM)*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*END-OF-DAY VISITOR APPOINTMENT REPORT*
*Date:* ${formattedDate}
*Faculty:* ${teacherName}
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*Today's Appointment Summary:*
• Total Visitors Today: *${totalVisitors}*
• Completed Sessions: *${completedCount}*
• Active / In Progress: *${acceptedCount}*
• Pending Responses: *${pendingCount}*
${deniedCount > 0 ? `• Declined: *${deniedCount}*\n` : ''}
*Visitor Log Details:*${visitorLines}
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*BMSCCM Campus Entrance Kiosk System*
Basavanagudi, Bengaluru`;

    let waDelivered = false;
    let emailDelivered = false;

    // Send WhatsApp Report
    if (teacherPhone) {
      console.log(`📤 [Dispatching Daily Report]: Sending WhatsApp report to ${teacherName} at ${teacherPhone}...`);
      try {
        waDelivered = await sendRawWhatsApp(teacherPhone, reportMessage);
      } catch (err) {
        console.error(`❌ [Daily Report WhatsApp Error for ${teacherName}]:`, err.message);
      }
    } else {
      console.warn(`⚠️ [Daily Report]: No phone number found for ${teacherName}. WhatsApp report skipped.`);
    }

    // Send Email Report
    if (teacherEmail && typeof sendDailyReportEmail === 'function') {
      try {
        const mailRes = await sendDailyReportEmail(teacherEmail, teacherName, formattedDate, {
          totalVisitors,
          completedCount,
          acceptedCount,
          pendingCount,
          deniedCount,
          meetings
        });
        emailDelivered = mailRes && mailRes.success;
      } catch (err) {
        console.warn(`⚠️ [Daily Report Email Warning for ${teacherName}]:`, err.message);
      }
    }

    results.push({
      teacherName,
      teacherPhone,
      teacherEmail,
      totalVisitors,
      completedCount,
      acceptedCount,
      pendingCount,
      deniedCount,
      waDelivered,
      emailDelivered
    });
  }

  console.log(`\n✅ [Daily Reports Complete]: Dispatched visitor reports to ${results.length} faculty member(s)!\n`);

  return {
    success: true,
    date: reportDate,
    dispatchedCount: results.length,
    teachers: results
  };
}

module.exports = {
  generateAndSendDailyReports
};
