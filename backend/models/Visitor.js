const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  category: { type: String, default: 'Parents', enum: ['Parents', 'Guest', 'Student'] },
  purpose: { type: String, required: true, trim: true },
}, { timestamps: true });

module.exports = mongoose.models.Visitor || mongoose.model('Visitor', visitorSchema);
