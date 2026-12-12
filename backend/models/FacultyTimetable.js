const mongoose = require('mongoose');

const periodSchema = new mongoose.Schema({
  slot: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  title: { type: String, default: 'Class' },
  status: { type: String, default: 'free', enum: ['free', 'lecture', 'office_hours', 'busy'] },
  room: { type: String, default: '' }
}, { _id: false });

const timetableSchema = new mongoose.Schema({
  facultyId: { type: String, required: true, index: true },
  day: { type: String, required: true }, // 'Monday', 'Tuesday', etc.
  date: { type: String }, // 'YYYY-MM-DD'
  periods: [periodSchema]
}, { timestamps: true });

module.exports = mongoose.models.FacultyTimetable || mongoose.model('FacultyTimetable', timetableSchema);
