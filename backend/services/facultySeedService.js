const Faculty = require('../models/Faculty');

const facultySeed = [
  // Administration
  {
    name: 'Dr. Pankaj Choudhary',
    email: 'principal@bmsccm.ac.in',
    phone: '080-26610174',
    whatsapp: '+91 80 2661 0174',
    department: 'Principal',
    designation: 'Principal',
    cabin: 'Principal Secretariat, Ground Floor',
    floor: 'Ground Floor',
    room: 'Room 101'
  },
  // BCA (Computer Application)
  {
    name: 'Dr. Kiran Kumar M N',
    email: 'kiran@bmsccm.ac.in',
    phone: '+91 98451 23456',
    whatsapp: '+91 98451 23456',
    department: 'BCA (Computer Application)',
    designation: 'HOD',
    cabin: 'BCA Department - Room 301, 3rd Floor',
    floor: '3rd Floor',
    room: 'Room 301'
  },
  {
    name: 'Mr. Balaram M',
    email: 'balaram@bmsccm.ac.in',
    phone: '+91 98452 34567',
    whatsapp: '+91 98452 34567',
    department: 'BCA (Computer Application)',
    designation: 'Assistant Professor',
    cabin: '3rd Floor Staff Room - Room 303',
    floor: '3rd Floor',
    room: 'Room 303'
  },
  {
    name: 'Ms. Shrinkhala Kumari',
    email: 'shrinkhala@bmsccm.ac.in',
    phone: '+91 98453 45678',
    whatsapp: '+91 98453 45678',
    department: 'BCA (Computer Application)',
    designation: 'Assistant Professor',
    cabin: '3rd Floor Staff Room - Room 303',
    floor: '3rd Floor',
    room: 'Room 303'
  },
  {
    name: 'Mrs. Shivani Shikha',
    email: 'shivani@bmsccm.ac.in',
    phone: '+91 98454 56789',
    whatsapp: '+91 98454 56789',
    department: 'BCA (Computer Application)',
    designation: 'Assistant Professor',
    cabin: '3rd Floor Staff Room - Room 303',
    floor: '3rd Floor',
    room: 'Room 303'
  },
  // BBA (Business Administration)
  {
    name: 'Dr. Preethi Stanley',
    email: 'preethi@bmsccm.ac.in',
    phone: '+91 98455 67890',
    whatsapp: '+91 98455 67890',
    department: 'BBA (Business Administration)',
    designation: 'HOD',
    cabin: 'BBA Department - Room 201, 2nd Floor',
    floor: '2nd Floor',
    room: 'Room 201'
  },
  {
    name: 'Dr. Priya Srinivasa',
    email: 'priya@bmsccm.ac.in',
    phone: '+91 98455 11223',
    whatsapp: '+91 98455 11223',
    department: 'BBA (Business Administration)',
    designation: 'Assistant Professor',
    cabin: '2nd Floor Staff Room - Room 203',
    floor: '2nd Floor',
    room: 'Room 203'
  },
  {
    name: 'Mrs. Lekha R',
    email: 'lekha@bmsccm.ac.in',
    phone: '+91 98455 22334',
    whatsapp: '+91 98455 22334',
    department: 'BBA (Business Administration)',
    designation: 'Assistant Professor',
    cabin: '2nd Floor Staff Room - Room 203',
    floor: '2nd Floor',
    room: 'Room 203'
  },
  {
    name: 'Mr. Sharath Kumar V',
    email: 'sharath@bmsccm.ac.in',
    phone: '+91 98455 33445',
    whatsapp: '+91 98455 33445',
    department: 'BBA (Business Administration)',
    designation: 'Assistant Professor',
    cabin: '2nd Floor Staff Room - Room 203',
    floor: '2nd Floor',
    room: 'Room 203'
  },
  {
    name: 'Mr. Dhanush R C',
    email: 'dhanush@bmsccm.ac.in',
    phone: '+91 98455 44556',
    whatsapp: '+91 98455 44556',
    department: 'BBA (Business Administration)',
    designation: 'Assistant Professor',
    cabin: '2nd Floor Staff Room - Room 203',
    floor: '2nd Floor',
    room: 'Room 203'
  },
  {
    name: 'Dr. Akshay Mahajan',
    email: 'akshaymahajan@bmsccm.ac.in',
    phone: '+91 98455 55667',
    whatsapp: '+91 98455 55667',
    department: 'BBA (Business Administration)',
    designation: 'Assistant Professor',
    cabin: '2nd Floor Staff Room - Room 203',
    floor: '2nd Floor',
    room: 'Room 203'
  },
  {
    name: 'Anvitha Mallaya K',
    email: 'anvitha@bmsccm.ac.in',
    phone: '+91 98455 66778',
    whatsapp: '+91 98455 66778',
    department: 'BBA (Business Administration)',
    designation: 'Assistant Professor',
    cabin: '2nd Floor Staff Room - Room 203',
    floor: '2nd Floor',
    room: 'Room 203'
  },
  // B.Com (Commerce)
  {
    name: 'Dr. Manu H Natesh',
    email: 'manu@bmsccm.ac.in',
    phone: '+91 98456 78901',
    whatsapp: '+91 98456 78901',
    department: 'B.Com (Commerce)',
    designation: 'HOD',
    cabin: 'B.Com Department - Room 102, 1st Floor',
    floor: '1st Floor',
    room: 'Room 102'
  },
  {
    name: 'TEJASHWINI T.S',
    email: 'tejashwini@bmsccm.ac.in',
    phone: '+91 98456 11223',
    whatsapp: '+91 98456 11223',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Mr. Vivek S',
    email: 'vivek@bmsccm.ac.in',
    phone: '+91 98456 22334',
    whatsapp: '+91 98456 22334',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Ms. Aaminah Firdos',
    email: 'aaminah@bmsccm.ac.in',
    phone: '+91 98456 33445',
    whatsapp: '+91 98456 33445',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Dr. Komalatha B C',
    email: 'komalatha@bmsccm.ac.in',
    phone: '+91 98456 44556',
    whatsapp: '+91 98456 44556',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Nikhil P. Kattatt',
    email: 'nikhil@bmsccm.ac.in',
    phone: '+91 98456 55667',
    whatsapp: '+91 98456 55667',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Shreesha R Huddar',
    email: 'shreesha@bmsccm.ac.in',
    phone: '+91 98456 66778',
    whatsapp: '+91 98456 66778',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Rashmi K R',
    email: 'rashmi.kr@bmsccm.ac.in',
    phone: '+91 98456 77889',
    whatsapp: '+91 98456 77889',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  {
    name: 'Sathyashree S',
    email: 'sathyashree@bmsccm.ac.in',
    phone: '+91 98456 88990',
    whatsapp: '+91 98456 88990',
    department: 'B.Com (Commerce)',
    designation: 'Assistant Professor',
    cabin: '1st Floor Staff Room - Room 103',
    floor: '1st Floor',
    room: 'Room 103'
  },
  // Languages
  {
    name: 'Soumya V',
    email: 'soumya@bmsccm.ac.in',
    phone: '+91 98457 89012',
    whatsapp: '+91 98457 89012',
    department: 'Kannada',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  },
  {
    name: 'Rachana R',
    email: 'rachana@bmsccm.ac.in',
    phone: '+91 98457 11223',
    whatsapp: '+91 98457 11223',
    department: 'Kannada',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  },
  {
    name: 'Dr. Pratibha Singh',
    email: 'pratibha@bmsccm.ac.in',
    phone: '+91 98458 90123',
    whatsapp: '+91 98458 90123',
    department: 'English',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  },
  {
    name: 'Mr. Ramkishore',
    email: 'ramkishore@bmsccm.ac.in',
    phone: '+91 98458 11223',
    whatsapp: '+91 98458 11223',
    department: 'English',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  },
  {
    name: 'Supriya J',
    email: 'supriya@bmsccm.ac.in',
    phone: '+91 98458 22334',
    whatsapp: '+91 98458 22334',
    department: 'English',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  },
  {
    name: 'Dr. Geetha R.',
    email: 'geetha@bmsccm.ac.in',
    phone: '+91 98450 12345',
    whatsapp: '+91 98450 12345',
    department: 'Sanskrit',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  },
  {
    name: 'Acharya Anuj Barmola',
    email: 'anujbarmola001@gmail.com',
    phone: '+91 98459 01234',
    whatsapp: '+91 98459 01234',
    department: 'Hindi',
    designation: 'Assistant Professor',
    cabin: 'Languages Staff Room - Room 204',
    floor: '2nd Floor',
    room: 'Room 204'
  }
];

async function seedFaculty() {
  const count = await Faculty.countDocuments();
  if (count > 0) {
    console.log(`[Seed Service] Preserving ${count} existing faculty records in MongoDB.`);
    return;
  }
  for (let i = 0; i < facultySeed.length; i++) {
    const item = { id: `BMS-FAC-${i + 1}`, ...facultySeed[i] };
    await Faculty.updateOne(
      { email: item.email.toLowerCase() },
      { $setOnInsert: item },
      { upsert: true }
    );
  }
  console.log(`[Seed Service] Initialized ${facultySeed.length} official BMSCCM faculty members.`);
}

module.exports = { seedFaculty, facultySeed };
