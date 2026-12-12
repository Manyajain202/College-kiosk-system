const mongoose = require('mongoose');

const collegeInfoSchema = new mongoose.Schema({
  key: { type: String, default: 'primary', unique: true },
  name: { type: String, default: 'BMS COLLEGE OF COMMERCE AND MANAGEMENT' },
  shortName: { type: String, default: 'BMSCCM' },
  tagline: { type: String, default: 'Empowering Future Leaders through Excellence' },
  established: { type: String, default: '1950s' },
  accreditation: { type: String, default: '' },
  campusAddress: { type: String, default: '' },
  address: { type: String, default: '' },
  receptionDesk: { type: String, default: '' },
  emergencyPhone: { type: String, default: '080-26610174' },
  generalPhone: { type: String, default: '080-26610174' },
  phone: { type: String, default: '080-26610174' },
  email: { type: String, default: 'principal.bmsccm@gmail.com' },
  principalEmail: { type: String, default: 'principal@bmsccm.ac.in' },
  website: { type: String, default: 'www.bmsccm.ac.in' },
  websiteUrl: { type: String, default: 'https://www.bmsccm.ac.in/' },
  principal: { type: String, default: 'Dr. Pankaj Choudhary' },
  logoUrl: { type: String, default: '/bms_logo.png' },
  announcements: { type: [String], default: [] }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.models.CollegeInfo || mongoose.model('CollegeInfo', collegeInfoSchema);
