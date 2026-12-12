const Meeting = require('../models/Meeting');
const { sendMeetingWhatsAppAlert, sendReminderWhatsApp } = require('../services/whatsappService');

async function triggerWhatsApp(req, res, next) {
  try {
    const { meetingId, reminderType } = req.body;
    const meeting = await Meeting.findById(meetingId);
    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found.' });
    }

    const result = await sendReminderWhatsApp(meeting, reminderType || '15m_before');
    res.json({
      success: true,
      message: `WhatsApp reminder dispatched to ${meeting.teacherName}.`,
      result
    });
  } catch (e) {
    next(e);
  }
}

module.exports = { triggerWhatsApp };
