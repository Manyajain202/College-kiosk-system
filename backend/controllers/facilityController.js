const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Facility = require('../models/Facility');
const { facilitiesSeed } = require('../services/facilitySeedService');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FACILITIES_FILE = path.join(DATA_DIR, 'facilities_db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (_) {}
  }
}

function normalizeFacility(f, index = 0) {
  const phoneVal = String(f.phone || f.contactPhone || '080-26610174').trim();
  const idVal = f.id || (f._id ? f._id.toString() : `FACIL-${String(index + 1).padStart(2, '0')}`);
  return {
    ...f,
    id: idVal,
    name: String(f.name || '').trim(),
    category: String(f.category || 'Staff Room').trim(),
    floor: String(f.floor || '3rd Floor').trim(),
    room: String(f.room || 'Room 303').trim(),
    wing: String(f.wing || 'Academic Block').trim(),
    inCharge: String(f.inCharge || 'Staff In-Charge').trim(),
    phone: phoneVal,
    contactPhone: phoneVal,
    email: String(f.email || 'principal.bmsccm@gmail.com').trim(),
    description: String(f.description || '').trim()
  };
}

function loadFacilitiesDb() {
  ensureDataDir();
  if (fs.existsSync(DB_FACILITIES_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FACILITIES_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((f, i) => normalizeFacility(f, i));
      }
    } catch (e) {
      console.warn('⚠️ [Facilities DB Read Warning]:', e.message);
    }
  }

  const seeded = facilitiesSeed.map((f, i) => normalizeFacility(f, i));
  saveFacilitiesDb(seeded);
  return seeded;
}

function saveFacilitiesDb(list) {
  ensureDataDir();
  try {
    fs.writeFileSync(DB_FACILITIES_FILE, JSON.stringify(list, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('❌ [Facilities DB Write Error]:', e.message);
    return false;
  }
}

function sanitize(body) {
  const phoneVal = String(body.phone || body.contactPhone || '080-26610174').trim();
  return {
    name: String(body.name || '').trim(),
    category: String(body.category || 'Staff Room').trim(),
    floor: String(body.floor || '3rd Floor').trim(),
    room: String(body.room || 'Room 303').trim(),
    wing: String(body.wing || 'Academic Block').trim(),
    inCharge: String(body.inCharge || 'Staff In-Charge').trim(),
    phone: phoneVal,
    contactPhone: phoneVal,
    email: String(body.email || 'principal.bmsccm@gmail.com').trim(),
    description: String(body.description || '').trim()
  };
}

async function list(req, res) {
  if (!fs.existsSync(DB_FACILITIES_FILE) && mongoose.connection.readyState === 1) {
    try {
      const dbFacs = await Facility.find().lean();
      if (dbFacs && dbFacs.length > 0) {
        const normalized = dbFacs.map((f, i) => normalizeFacility(f, i));
        saveFacilitiesDb(normalized);
        return res.json({ success: true, count: normalized.length, facilities: normalized });
      }
    } catch (_) {}
  }
  const listData = loadFacilitiesDb();
  return res.json({ success: true, count: listData.length, facilities: listData });
}

async function create(req, res) {
  const data = sanitize(req.body);
  if (!data.name || !data.room) {
    return res.status(400).json({ success: false, message: 'Facility name and room number are required.' });
  }

  const listData = loadFacilitiesDb();
  const id = req.body.id || `FACIL-${Date.now().toString().slice(-4)}`;
  const newFac = { id, ...data, createdAt: new Date().toISOString() };

  const existingIdx = listData.findIndex(f => f.id === id);
  if (existingIdx !== -1) {
    listData[existingIdx] = { ...listData[existingIdx], ...newFac };
  } else {
    listData.push(newFac);
  }
  saveFacilitiesDb(listData);

  if (mongoose.connection.readyState === 1) {
    try {
      await Facility.findOneAndUpdate({ id }, newFac, { upsert: true, new: true });
    } catch (_) {}
  }

  console.log(`🏢 [FACILITY PERMANENTLY SAVED]: Added "${newFac.name}" (${newFac.room})`);
  return res.status(201).json({ success: true, facility: newFac });
}

async function update(req, res) {
  const { id } = req.params;
  const data = sanitize(req.body);
  const listData = loadFacilitiesDb();

  const idx = listData.findIndex(f => f.id === id || f._id === id);
  if (idx !== -1) {
    listData[idx] = { ...listData[idx], ...data, id: listData[idx].id };
    saveFacilitiesDb(listData);

    if (mongoose.connection.readyState === 1) {
      try {
        await Facility.updateOne({ $or: [{ id }, { room: listData[idx].room }] }, { $set: listData[idx] });
      } catch (_) {}
    }

    console.log(`✏️ [FACILITY PERMANENTLY UPDATED]: Updated "${listData[idx].name}"`);
    return res.json({ success: true, facility: listData[idx] });
  }

  // Upsert if edited from frontend default list
  const created = { id, ...data };
  listData.push(created);
  saveFacilitiesDb(listData);
  return res.json({ success: true, facility: created });
}

async function remove(req, res) {
  const { id } = req.params;
  let listData = loadFacilitiesDb();
  const target = listData.find(f => f.id === id || f._id === id);
  listData = listData.filter(f => f.id !== id && f._id !== id);
  saveFacilitiesDb(listData);

  if (mongoose.connection.readyState === 1) {
    try {
      await Facility.deleteOne({ $or: [{ id }, ...(target?.room ? [{ room: target.room }] : [])] });
    } catch (_) {}
  }

  console.log(`🗑️ [FACILITY PERMANENTLY DELETED]: Removed "${target?.name || id}"`);
  return res.json({ success: true, message: 'Facility permanently deleted.' });
}

async function bulkReplace(req, res) {
  try {
    const list = req.body.facilities || req.body.facility || req.body;
    if (!Array.isArray(list) || list.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid facilities array.' });
    }

    const normalized = list.map((f, i) => normalizeFacility(f, i));
    saveFacilitiesDb(normalized);

    if (mongoose.connection.readyState === 1) {
      try {
        await Facility.deleteMany({});
        await Facility.insertMany(normalized);
      } catch (_) {}
    }

    console.log(`🏢 [FACILITIES BULK REPLACED]: Saved ${normalized.length} facilities permanently to disk!`);
    return res.json({ success: true, count: normalized.length, facilities: normalized });
  } catch (err) {
    console.error('❌ [Facilities Bulk Replace Error]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { list, create, update, remove, loadFacilitiesDb, bulkReplace };
