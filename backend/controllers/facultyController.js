const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Faculty = require('../models/Faculty');
const { facultySeed } = require('../services/facultySeedService');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'faculty_db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (_) {}
  }
}

function loadFacultyList() {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      console.warn('⚠️ [Faculty DB Read Warning]:', e.message);
    }
  }

  // Initial seed from facultySeed if DB file does not exist yet
  const seeded = facultySeed.map((f, i) => ({
    id: f.id || `BMS-FAC-${i + 1}`,
    name: f.name,
    email: f.email,
    phone: f.phone || '+91 80 2661 0174',
    whatsapp: f.whatsapp || f.phone || '+91 80 2661 0174',
    department: f.department || 'General',
    designation: f.designation || 'Assistant Professor',
    hierarchyLevel: f.hierarchyLevel || 3,
    hierarchyTitle: f.designation || 'Assistant Professor',
    cabin: f.cabin || 'Staff Room',
    floor: f.floor || '3rd Floor',
    room: f.room || 'Room 303',
    status: 'Available in Cabin',
    active: true
  }));

  saveFacultyList(seeded);
  return seeded;
}

function saveFacultyList(list) {
  ensureDataDir();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(list, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('❌ [Faculty DB Write Error]:', e.message);
    return false;
  }
}

// GET /api/faculty - Returns all active faculty members
async function list(req, res) {
  if (!fs.existsSync(DB_FILE)) {
    try {
      if (mongoose.connection.readyState === 1) {
        const dbFaculty = await Faculty.find({ active: true }).lean();
        if (dbFaculty && dbFaculty.length > 0) {
          const mapped = dbFaculty.map((f, i) => ({
            ...f,
            id: f.id || f._id?.toString() || `BMS-FAC-${i + 1}`
          }));
          saveFacultyList(mapped);
          return res.json({ success: true, count: mapped.length, faculty: mapped });
        }
      }
    } catch (_) {}
  }

  const faculty = loadFacultyList().filter(f => f.active !== false).map((f, i) => ({
    ...f,
    id: f.id || f._id?.toString() || `BMS-FAC-${i + 1}`
  }));
  return res.json({ success: true, count: faculty.length, faculty });
}

// POST /api/faculty - Permanently adds a new teacher from Admin Dashboard
async function create(req, res) {
  const body = req.body;
  const list = loadFacultyList();

  const id = body.id || `FAC-${Date.now().toString().slice(-4)}`;
  const newFaculty = {
    id,
    name: String(body.name || '').trim(),
    email: String(body.email || '').trim().toLowerCase(),
    phone: String(body.phone || body.whatsapp || '').trim(),
    whatsapp: String(body.whatsapp || body.phone || '').trim(),
    department: String(body.department || 'General').trim(),
    designation: String(body.designation || 'Assistant Professor').trim(),
    hierarchyLevel: Number(body.hierarchyLevel) || 3,
    hierarchyTitle: body.hierarchyTitle || body.designation || 'Assistant Professor',
    cabin: String(body.cabin || 'Staff Room').trim(),
    status: body.status || 'Available in Cabin',
    specialization: body.specialization || '',
    timetable: body.timetable || null,
    active: true,
    createdAt: new Date().toISOString()
  };

  if (!newFaculty.name || !newFaculty.email) {
    return res.status(400).json({ success: false, message: 'Name and email are required.' });
  }

  // Update if already exists, else append
  const existingIdx = list.findIndex(f => f.id === id || (f.email && f.email === newFaculty.email));
  if (existingIdx !== -1) {
    list[existingIdx] = { ...list[existingIdx], ...newFaculty };
  } else {
    list.push(newFaculty);
  }

  saveFacultyList(list);

  if (mongoose.connection.readyState === 1) {
    try {
      await Faculty.findOneAndUpdate({ email: newFaculty.email }, newFaculty, { upsert: true, new: true });
    } catch (_) {}
  }

  console.log(`\n👨‍🏫 [FACULTY PERMANENTLY SAVED]: Added "${newFaculty.name}" (${newFaculty.department}) - Email: ${newFaculty.email} | Phone: ${newFaculty.phone}`);
  return res.status(201).json({ success: true, faculty: newFaculty });
}

// PUT /api/faculty/:id - Permanently alters teacher details
async function update(req, res) {
  const { id } = req.params;
  const list = loadFacultyList();

  const idx = list.findIndex(f => f.id === id || f._id === id || f.email === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    saveFacultyList(list);

    if (mongoose.connection.readyState === 1) {
      try {
        await Faculty.updateOne({ $or: [{ id }, { email: list[idx].email }] }, { $set: req.body });
      } catch (_) {}
    }

    console.log(`✏️ [FACULTY PERMANENTLY ALTERED]: Updated "${list[idx].name}"`);
    return res.json({ success: true, faculty: list[idx] });
  }

  return res.status(404).json({ success: false, message: 'Faculty not found' });
}

// DELETE /api/faculty/:id - Permanently removes a teacher
async function remove(req, res) {
  const { id } = req.params;
  let list = loadFacultyList();

  const toRemove = list.find(f => f.id === id || f._id === id || f.email === id);
  list = list.filter(f => f.id !== id && f._id !== id && f.email !== id);
  saveFacultyList(list);

  if (mongoose.connection.readyState === 1) {
    try {
      await Faculty.deleteOne({ $or: [{ id }, { email: id }] });
    } catch (_) {}
  }

  console.log(`🗑️ [FACULTY PERMANENTLY REMOVED]: Deleted "${toRemove?.name || id}"`);
  return res.json({ success: true, message: `Faculty ${toRemove?.name || id} permanently removed.` });
}

// POST /api/faculty/bulk-replace - Permanently updates the entire faculty database from client/tablet
async function bulkReplace(req, res) {
  try {
    const incomingFaculty = req.body.faculty || req.body;
    if (!Array.isArray(incomingFaculty) || incomingFaculty.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or empty faculty array.' });
    }

    ensureDataDir();
    // 1. Create a safe timestamped backup of current DB file before replacement
    if (fs.existsSync(DB_FILE)) {
      const backupPath = path.join(DATA_DIR, `faculty_db_backup_${Date.now()}.json`);
      try {
        fs.copyFileSync(DB_FILE, backupPath);
      } catch (_) {}
    }

    // 2. Map and clean each faculty member
    const mapped = incomingFaculty.map((f, i) => ({
      id: f.id || `BMS-FAC-${i + 1}`,
      name: String(f.name || '').trim(),
      email: String(f.email || '').trim().toLowerCase(),
      phone: String(f.phone || f.whatsapp || '').trim(),
      whatsapp: String(f.whatsapp || f.phone || '').trim(),
      department: String(f.department || 'General').trim(),
      designation: String(f.designation || 'Assistant Professor').trim(),
      hierarchyLevel: Number(f.hierarchyLevel) || 3,
      hierarchyTitle: f.hierarchyTitle || f.designation || 'Assistant Professor',
      cabin: String(f.cabin || 'Staff Room').trim(),
      floor: f.floor || '',
      room: f.room || '',
      status: f.status || 'Available in Cabin',
      specialization: f.specialization || '',
      timetable: f.timetable || null,
      active: f.active !== false,
      updatedAt: new Date().toISOString()
    }));

    saveFacultyList(mapped);

    // 3. Upsert into MongoDB Atlas if connected
    if (mongoose.connection.readyState === 1) {
      try {
        for (const item of mapped) {
          if (item.email) {
            await Faculty.findOneAndUpdate(
              { email: item.email },
              item,
              { upsert: true, new: true }
            );
          }
        }
      } catch (e) {
        console.warn('⚠️ [MongoDB Bulk Upsert Warning]:', e.message);
      }
    }

    console.log(`\n🎉 [TABLET DATA SYNCED TO LAPTOP]: Received & saved ${mapped.length} customized faculty members from Tablet!`);
    return res.json({
      success: true,
      count: mapped.length,
      faculty: mapped,
      message: `Successfully synchronized ${mapped.length} faculty members and schedules to laptop database!`
    });
  } catch (err) {
    console.error('❌ [Bulk Replace Error]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { list, create, update, remove, bulkReplace };