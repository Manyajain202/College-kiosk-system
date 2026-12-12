const Facility = require('../models/Facility');

const facilitiesSeed = [
  {
    name: 'Third Floor Staff Room (Faculty Lounge)',
    category: 'Staff Room',
    floor: '3rd Floor',
    room: 'Room 303',
    wing: 'BCA & Academic Block',
    inCharge: 'BCA & Commerce Faculty',
    contactPhone: '080-26610174 (Ext 303)',
    email: 'staffroom.3rd@bmsccm.ac.in'
  },
  {
    name: 'Advanced Computer Lab 1 (High Performance Computing)',
    category: 'Computer Lab',
    floor: '3rd Floor',
    room: 'Lab 305',
    wing: 'BCA Block',
    inCharge: 'Lab Administrator (BCA Dept)',
    contactPhone: '080-26610174 (Ext 305)',
    email: 'complab1@bmsccm.ac.in'
  },
  {
    name: 'Computer Lab 2 (Data Analytics & Cloud Computing)',
    category: 'Computer Lab',
    floor: '3rd Floor',
    room: 'Lab 306',
    wing: 'BCA Block',
    inCharge: 'Technical Officer',
    contactPhone: '080-26610174 (Ext 306)',
    email: 'complab2@bmsccm.ac.in'
  },
  {
    name: 'Second Floor Staff Room (Management & Humanities)',
    category: 'Staff Room',
    floor: '2nd Floor',
    room: 'Room 203',
    wing: 'BBA & Languages Block',
    inCharge: 'BBA & Language Faculty',
    contactPhone: '080-26610174 (Ext 203)',
    email: 'staffroom.2nd@bmsccm.ac.in'
  },
  {
    name: 'First Floor Staff Room (Commerce Department)',
    category: 'Staff Room',
    floor: '1st Floor',
    room: 'Room 103',
    wing: 'Commerce Block',
    inCharge: 'B.Com Faculty',
    contactPhone: '080-26610174 (Ext 103)',
    email: 'staffroom.1st@bmsccm.ac.in'
  }
];

async function seedFacilities() {
  const count = await Facility.countDocuments();
  if (count > 0) {
    console.log(`[Seed Service] Preserving ${count} existing campus facilities in MongoDB.`);
    return;
  }
  for (let i = 0; i < facilitiesSeed.length; i++) {
    const item = { id: `FACIL-${String(i + 1).padStart(2, '0')}`, ...facilitiesSeed[i] };
    await Facility.updateOne(
      { room: item.room },
      { $setOnInsert: item },
      { upsert: true }
    );
  }
  console.log(`[Seed Service] Initialized ${facilitiesSeed.length} campus facilities.`);
}

module.exports = { seedFacilities, facilitiesSeed };
