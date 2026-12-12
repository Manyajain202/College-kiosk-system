const express = require('express');
const router = express.Router();
const FacultyTimetable = require('../models/FacultyTimetable');

// Fetch timetable for faculty
router.get('/', async (req, res, next) => {
  try {
    const { facultyId, date } = req.query;
    if (!facultyId) {
      return res.status(400).json({ success: false, message: 'facultyId required' });
    }

    const filter = { facultyId };
    if (date) {
      filter.$or = [{ date }, { day: new Date(date).toLocaleDateString('en-US', { weekday: 'long' }) }];
    }

    const timetable = await FacultyTimetable.findOne(filter);
    res.json({ success: true, periods: timetable ? timetable.periods : [] });
  } catch (e) {
    next(e);
  }
});

// Update or set timetable period slot
router.put('/slot', async (req, res, next) => {
  try {
    const { facultyId, day, slot, status, title, room } = req.body;
    let timetable = await FacultyTimetable.findOne({ facultyId, day });
    if (!timetable) {
      timetable = new FacultyTimetable({ facultyId, day, periods: [] });
    }

    const periodIdx = timetable.periods.findIndex(p => p.slot === slot);
    if (periodIdx !== -1) {
      timetable.periods[periodIdx].status = status;
      timetable.periods[periodIdx].title = title || timetable.periods[periodIdx].title;
      timetable.periods[periodIdx].room = room || timetable.periods[periodIdx].room;
    } else {
      timetable.periods.push({
        slot,
        startTime: slot.split('-')[0].trim(),
        endTime: slot.split('-')[1]?.trim() || '',
        title: title || 'Class Period',
        status: status || 'lecture',
        room: room || 'Room 303'
      });
    }

    await timetable.save();
    res.json({ success: true, timetable });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
