const mongoose = require('mongoose');
const Visitor = require('../models/Visitor');

let memoryVisitors = [];

async function checkIn(req, res, next) {
  try {
    const { name, mobile, category, purpose } = req.body;
    if (!name || !mobile) {
      return res.status(400).json({ success: false, message: 'Name and mobile number are required.' });
    }

    const data = {
      name: String(name).trim(),
      mobile: String(mobile).trim(),
      category: ['Parents', 'Guest', 'Student'].includes(category) ? category : 'Parents',
      purpose: String(purpose || 'Campus Visit').trim(),
      createdAt: new Date()
    };

    let visitor;
    if (mongoose.connection.readyState === 1) {
      try {
        visitor = await Visitor.create(data);
      } catch (_) {
        visitor = { _id: 'MEM-VIS-' + Date.now(), ...data };
        memoryVisitors.unshift(visitor);
      }
    } else {
      visitor = { _id: 'MEM-VIS-' + Date.now(), ...data };
      memoryVisitors.unshift(visitor);
    }

    res.status(201).json({
      success: true,
      message: 'Visitor registered successfully.',
      visitor
    });
  } catch (e) {
    next(e);
  }
}

async function listVisitors(req, res, next) {
  try {
    if (mongoose.connection.readyState === 1) {
      const visitors = await Visitor.find().sort({ createdAt: -1 }).limit(100);
      if (visitors && visitors.length > 0) return res.json({ success: true, visitors });
    }
  } catch (_) {}

  res.json({ success: true, visitors: memoryVisitors });
}

module.exports = { checkIn, listVisitors };
