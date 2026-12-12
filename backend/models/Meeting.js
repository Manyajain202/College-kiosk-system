const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  passCode: { type: String, required: true, unique: true },
  visitorName: { type: String, required: true, trim: true },
  visitorPhone: { type: String, required: true, trim: true },
  visitorCategory: { type: String, default: 'Parents', enum: ['Parents', 'Guest', 'Student'] },
  purpose: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  teacherId: { type: String, required: true },
  teacherName: { type: String, required: true, trim: true },
  teacherPhone: { type: String, default: '+91 80 2661 0174' },
  teacherWhatsapp: { type: String, default: '+91 80 2661 0174' },
  cabin: { type: String, default: 'Faculty Block' },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  duration: { type: Number, default: 30 },
  status: { type: String, default: 'pending', enum: ['pending', 'accepted', 'denied', 'completed'] },
  statusReason: { type: String, default: '' },
  remindersSent: [{ type: String }],
  endedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.Meeting || mongoose.model('Meeting', meetingSchema);
