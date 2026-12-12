const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  id: { type: String, trim: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, default: 'Staff Room', trim: true },
  floor: { type: String, required: true, trim: true },
  room: { type: String, required: true, trim: true },
  wing: { type: String, default: 'Academic Block', trim: true },
  inCharge: { type: String, default: 'Staff In-Charge', trim: true },
  phone: { type: String, default: '080-26610174', trim: true },
  contactPhone: { type: String, default: '080-26610174', trim: true },
  email: { type: String, default: 'principal.bmsccm@gmail.com', trim: true },
  description: { type: String, default: '', trim: true }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.models.Facility || mongoose.model('Facility', facilitySchema);
