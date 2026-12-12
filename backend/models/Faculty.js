const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  id: { type: String, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  phone: { type: String, default: '+91 80 2661 0174', trim: true },
  whatsapp: { type: String, default: '+91 80 2661 0174', trim: true },
  department: { type: String, required: true, trim: true },
  designation: { type: String, default: 'Assistant Professor', trim: true }, // 'Principal', 'HOD', 'Assistant Professor'
  hierarchyLevel: { type: Number, default: 3 },
  hierarchyTitle: { type: String, default: 'Assistant Professor' },
  cabin: { type: String, default: 'Staff Room', trim: true },
  floor: { type: String, default: '3rd Floor', trim: true },
  room: { type: String, default: 'Room 303', trim: true },
  status: { type: String, default: 'Available in Cabin' },
  specialization: { type: String, default: '' },
  timetable: { type: Object, default: null },
  active: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.models.Faculty || mongoose.model('Faculty', facultySchema);
