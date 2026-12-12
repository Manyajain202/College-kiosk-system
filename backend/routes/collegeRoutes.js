const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const CollegeInfo = require('../models/CollegeInfo');

const router = express.Router();

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_COLLEGE_FILE = path.join(DATA_DIR, 'college_db.json');

const defaultCollegeInfo = {
  name: 'BMS COLLEGE OF COMMERCE AND MANAGEMENT',
  shortName: 'BMSCCM',
  tagline: 'Empowering Future Leaders through Excellence',
  established: '1950s',
  accreditation: 'Affiliated to Bengaluru City University • Managed by BMS Educational Trust (BMSET)',
  campusAddress: 'No-97, Kavi Lakshmisha Rd, Opp to Jain College, Parvathipuram, Vishweshwarapura, Basavanagudi, Bengaluru 560004',
  address: 'No-97, Kavi Lakshmisha Rd, Opp to Jain College, Parvathipuram, Vishweshwarapura, Basavanagudi, Bengaluru 560004',
  receptionDesk: 'Main Administrative Atrium, Ground Floor',
  emergencyPhone: '080-26610174',
  generalPhone: '080-26610174',
  phone: '080-26610174',
  email: 'principal.bmsccm@gmail.com',
  principalEmail: 'principal@bmsccm.ac.in',
  website: 'www.bmsccm.ac.in',
  websiteUrl: 'https://www.bmsccm.ac.in/',
  principal: 'Dr. Pankaj Choudhary',
  logoUrl: '/bms_logo.png',
  announcements: [
    '🎓 Welcome to BMS College of Commerce and Management (BMSCCM) Entrance Kiosk!',
    '📋 Admissions active for B.Com, BBA, and BCA programs (Affiliated to Bengaluru City University).',
    '⏰ Faculty Consultation & Visiting Hours: 10:00 AM – 04:00 PM (Mon to Fri).',
    '📢 All parents, students, and guests must obtain a digital kiosk pass at this entrance.'
  ]
};

function loadCollegeInfo() {
  if (!fs.existsSync(DATA_DIR)) {
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (_) {}
  }
  if (fs.existsSync(DB_COLLEGE_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_COLLEGE_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        return { ...defaultCollegeInfo, ...parsed };
      }
    } catch (_) {}
  }
  return defaultCollegeInfo;
}

function saveCollegeInfo(info) {
  if (!fs.existsSync(DATA_DIR)) {
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (_) {}
  }
  fs.writeFileSync(DB_COLLEGE_FILE, JSON.stringify(info, null, 2), 'utf8');
}

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'BMS College of Commerce & Management Kiosk Backend',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

router.get('/info', async (req, res) => {
  if (!fs.existsSync(DB_COLLEGE_FILE) && mongoose.connection.readyState === 1) {
    try {
      const doc = await CollegeInfo.findOne({ key: 'primary' }).lean();
      if (doc) {
        const merged = { ...defaultCollegeInfo, ...doc };
        saveCollegeInfo(merged);
        return res.json({ success: true, ...merged, collegeInfo: merged });
      }
    } catch (_) {}
  }
  const info = loadCollegeInfo();
  res.json({
    success: true,
    ...info,
    collegeInfo: info
  });
});

router.put('/info', async (req, res) => {
  try {
    const current = loadCollegeInfo();
    const updated = { ...current, ...req.body, updatedAt: new Date().toISOString() };
    saveCollegeInfo(updated);

    if (mongoose.connection.readyState === 1) {
      try {
        await CollegeInfo.findOneAndUpdate(
          { key: 'primary' },
          { ...updated, key: 'primary' },
          { upsert: true, new: true }
        );
      } catch (_) {}
    }

    console.log('🏫 [COLLEGE SETTINGS PERMANENTLY UPDATED]:', updated.name);
    res.json({ success: true, collegeInfo: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
