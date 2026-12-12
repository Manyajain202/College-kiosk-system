// BMS College of Commerce and Management (BMSCCM) Official Kiosk Data

export const initialCollegeInfo = {
  name: "BMS COLLEGE OF COMMERCE AND MANAGEMENT",
  shortName: "BMSCCM",
  tagline: "Empowering Future Leaders through Excellence",
  established: "1950s",
  accreditation: "Affiliated to Bengaluru City University • Managed by BMS Educational Trust (BMSET)",
  campusAddress: "No-97, Kavi Lakshmisha Rd, Opp to Jain College, Parvathipuram, Vishweshwarapura, Basavanagudi, Bengaluru 560004",
  receptionDesk: "Main Administrative Atrium, Ground Floor",
  emergencyPhone: "080-26610174",
  generalPhone: "080-26610174",
  email: "principal.bmsccm@gmail.com",
  principalEmail: "principal@bmsccm.ac.in",
  website: "www.bmsccm.ac.in",
  websiteUrl: "https://www.bmsccm.ac.in/",
  logoUrl: "/bms_logo.png",
  announcements: [
    "🎓 Welcome to BMS College of Commerce and Management (BMSCCM) Entrance Kiosk!",
    "📋 Admissions active for B.Com, BBA, and BCA programs (Affiliated to Bengaluru City University).",
    "⏰ Faculty Consultation & Visiting Hours: 10:00 AM – 04:00 PM (Mon to Fri).",
    "📢 All parents, students, and guests must obtain a digital kiosk pass at this entrance."
  ],
  adminCredentials: {
    username: "admin",
    password: "password123"
  }
};

// Hierarchy levels definition
export const hierarchyLevels = [
  { level: 1, title: "Executive Leadership & Principal" },
  { level: 2, title: "Heads of Department (HODs)" },
  { level: 3, title: "Department Teaching Faculty" },
  { level: 4, title: "Language Departments" }
];

export const initialDepartments = [
  "Principal",
  "BCA (Computer Application)",
  "BBA (Business Administration)",
  "B.Com (Commerce)",
  "Kannada",
  "English",
  "Sanskrit",
  "Hindi"
];

// Helper to generate realistic academic timetable (08:00 AM to 04:00 PM)
export const generateTimetable = (spec = {}) => {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const timetable = {};

  days.forEach(day => {
    if (day === "Saturday") {
      timetable[day] = [
        { time: "08:00 - 09:00", status: "free", title: "Open Consultation" },
        { time: "09:00 - 10:00", status: "office_hours", title: "Student Guidance & Mentoring" },
        { time: "10:00 - 10:30", status: "break", title: "Morning Tea Break" },
        { time: "10:30 - 11:30", status: "lecture", title: "Tutorial / Remedial Class" },
        { time: "11:30 - 12:30", status: "free", title: "Departmental Meeting" },
        { time: "12:30 - 13:30", status: "free", title: "Student Club Activity" },
        { time: "13:30 - 14:00", status: "lunch", title: "Lunch Break" },
        { time: "14:00 - 15:00", status: "free", title: "Available for Visitors" },
        { time: "15:00 - 16:00", status: "free", title: "Academic Wrap-up" },
      ];
    } else {
      timetable[day] = [
        { time: "08:00 - 09:00", status: spec.slot1 || "lecture", title: spec.title1 || "Period 1: Core Subject Class" },
        { time: "09:00 - 10:00", status: spec.slot2 || "lecture", title: spec.title2 || "Period 2: Classroom Lecture" },
        { time: "10:00 - 10:30", status: "break", title: "Morning Tea Break (30 mins)" },
        { time: "10:30 - 11:30", status: spec.slot3 || "office_hours", title: spec.title3 || "Period 3: Student Consultation" },
        { time: "11:30 - 12:30", status: spec.slot4 || "lecture", title: spec.title4 || "Period 4: Subject Lecture" },
        { time: "12:30 - 13:30", status: spec.slot5 || "lab", title: spec.title5 || "Period 5: Lab / Practical Session" },
        { time: "13:30 - 14:00", status: "lunch", title: "College Lunch Break (30 mins)" },
        { time: "14:00 - 15:00", status: spec.slot6 || "office_hours", title: spec.title6 || "Period 6: Visitor & Parent Consultation" },
        { time: "15:00 - 16:00", status: spec.slot7 || "free", title: spec.title7 || "Period 7: Academic Work / Available" },
      ];
    }
  });

  return timetable;
};

// Full BMSCCM Faculty Roster extracted directly from project
export const initialFaculty = [
  {
    id: "BMS-BCA-05",
    name: "ifraa",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BCA (Computer Application)",
    email: "manya58439a@gmail.com",
    phone: "9538035359",
    whatsapp: "9538035359",
    cabin: "Block A - Room 201",
    status: "Available in Cabin",
    specialization: "Computer Applications & Programming",
    timetable: generateTimetable({
      slot1: "lecture", title1: "BCA-101 Programming Concepts",
      slot2: "office_hours",
      slot3: "lab", title5: "Computer Applications Lab",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  // Principal
  {
    id: "BMS-001",
    name: "Dr. Pankaj Choudhary",
    hierarchyLevel: 1,
    hierarchyTitle: "Principal",
    designation: "Principal",
    department: "Principal",
    email: "principal@bmsccm.ac.in",
    altEmail: "principal.bmsccm@gmail.com",
    phone: "9972444422",
    whatsapp: "9972444422",
    cabin: "Principal's Secretariat - Heritage Wing, 1st Floor",
    status: "Available in Cabin",
    specialization: "Institutional Leadership, Commerce & Management Education",
    timetable: generateTimetable({
      slot1: "busy", title1: "Academic Council Briefing",
      slot2: "office_hours", title2: "Principal Open Consultations",
      slot3: "free",
      slot4: "busy", title4: "Governing Council Meet",
      slot5: "office_hours", title5: "Visitor & Parent Meetings",
      slot6: "free",
      slot7: "free"
    })
  },

  // BCA Department
  {
    id: "BMS-BCA-01",
    name: "Dr. Kiran Kumar M N",
    hierarchyLevel: 2,
    hierarchyTitle: "HOD",
    designation: "HOD",
    department: "BCA (Computer Application)",
    email: "kiran@bmsccm.ac.in",
    phone: "+91  9611988200",
    whatsapp: "+91  9611988200",
    cabin: "BCA Department - Room 301, 3rd Floor",
    status: "Available in Cabin",
    specialization: "Computer Science, Data Structures & Cloud Systems",
    timetable: generateTimetable({
      slot1: "lecture", title1: "BCA-301 Data Structures (LH-301)",
      slot2: "free",
      slot3: "office_hours",
      slot4: "lecture", title4: "BCA-501 Software Engineering",
      slot5: "lab", title5: "Advanced Computing Lab",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCA-02",
    name: "Mr. Balaram M",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BCA (Computer Application)",
    email: "balaram@bmsccm.ac.in",
    phone: "+91 9738289133",
    whatsapp: "+91 9738289133",
    cabin: "Computer Lab 1, 3rd Floor",
    status: "Available in Cabin",
    specialization: "Programming in Java & Web Technologies",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Java Programming (LH-302)",
      slot3: "lab", title5: "Java & Python Programming Lab",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCA-03",
    name: "Ms. Shrinkhala Kumari",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BCA (Computer Application)",
    email: "shrinkhala@bmsccm.ac.in",
    phone: "+91 7544936818",
    whatsapp: "+91 7544936818",
    cabin: "BCA Faculty Room, 3rd Floor",
    status: "In Lecture",
    specialization: "Database Management Systems (DBMS) & SQL",
    timetable: generateTimetable({
      slot1: "lecture", title1: "BCA-201 DBMS Concepts (LH-303)",
      slot2: "lecture", title1: "Database Administration (LH-303)",
      slot3: "free",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCA-04",
    name: "Mrs. Shivani Shikha",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BCA (Computer Application)",
    email: "shivani@bmsccm.ac.in",
    phone: "+91 7795139682",
    whatsapp: "+91 7795139682",
    cabin: "BCA Faculty Room, 3rd Floor",
    status: "Available in Cabin",
    specialization: "Computer Networks & Operating Systems",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "office_hours",
      slot3: "lecture", title1: "Operating Systems (LH-304)",
      slot4: "free",
      slot5: "lab", title5: "Networking & OS Lab",
      slot6: "office_hours",
      slot7: "free"
    })
  },

  // BBA Department
  {
    id: "BMS-BBA-01",
    name: "Dr. Preethi Stanley",
    hierarchyLevel: 2,
    hierarchyTitle: "HOD",
    designation: "HOD",
    department: "BBA (Business Administration)",
    email: "preethi@bmsccm.ac.in",
    phone: "+91 9845148974",
    whatsapp: "+91 9845148974",
    cabin: "BBA Department - Room 201, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Human Resource Management & Organizational Behavior",
    timetable: generateTimetable({
      slot1: "office_hours",
      slot2: "lecture", title1: "BBA-301 Organizational Behavior (LH-201)",
      slot3: "free",
      slot4: "busy", title4: "BBA Departmental Review",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-BBA-02",
    name: "Dr. Priya Srinivasa",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BBA (Business Administration)",
    email: "priya@bmsccm.ac.in",
    phone: "+91 9880915500",
    whatsapp: "+91 9880915500",
    cabin: "BBA Faculty Room, 2nd Floor",
    status: "In Lecture",
    specialization: "Marketing Management & Consumer Insights",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "BBA-202 Marketing Principles (LH-202)",
      slot3: "office_hours",
      slot4: "lecture", title4: "Strategic Marketing (LH-202)",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BBA-03",
    name: "Mrs. Lekha R",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BBA (Business Administration)",
    email: "lekha@bmsccm.ac.in",
    phone: "+91 9206371988",
    whatsapp: "+91 9206371988",
    cabin: "BBA Faculty Room, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Business Analytics & Quantitative Techniques",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Quantitative Methods in Business",
      slot2: "free",
      slot3: "office_hours",
      slot4: "free",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BBA-04",
    name: "Mr. Sharath Kumar V",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BBA (Business Administration)",
    email: "sharath@bmsccm.ac.in",
    phone: "+91 7899343740",
    whatsapp: "+91 7899343740",
    cabin: "BBA Faculty Room, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Financial Management & Capital Markets",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "free",
      slot3: "lecture", title1: "Financial Management (LH-203)",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BBA-05",
    name: "Mr. Dhanush R C",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BBA (Business Administration)",
    email: "dhanush@bmsccm.ac.in",
    phone: "+91 98455 44556",
    whatsapp: "+91 98455 44556",
    cabin: "BBA Faculty Room, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Operations Management & Supply Chain",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Operations Research (LH-204)",
      slot3: "free",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BBA-06",
    name: "Dr. Akshay Mahajan",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BBA (Business Administration)",
    email: "akshaymahajan@bmsccm.ac.in",
    phone: "+91 9986803253",
    whatsapp: "+91 9986803253",
    cabin: "BBA Faculty Room, 2nd Floor",
    status: "In Faculty Meeting",
    specialization: "Entrepreneurship Development & Business Law",
    timetable: generateTimetable({
      slot1: "office_hours",
      slot2: "free",
      slot3: "busy", title1: "Placement & Internship Review",
      slot4: "lecture", title4: "Business Law (LH-201)",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BBA-07",
    name: "Anvitha Mallaya K",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "BBA (Business Administration)",
    email: "anvitha@bmsccm.ac.in",
    phone: "+91 98455 66778",
    whatsapp: "+91 98455 66778",
    cabin: "BBA Faculty Room, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Business Communication & Ethics",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "office_hours",
      slot3: "lecture", title1: "Executive Business Communication",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },

  // B.Com Department
  {
    id: "BMS-BCOM-01",
    name: "Dr. Manu H Natesh",
    hierarchyLevel: 2,
    hierarchyTitle: "HOD",
    designation: "HOD",
    department: "B.Com (Commerce)",
    email: "manu@bmsccm.ac.in",
    phone: "+91 9886353699",
    whatsapp: "+91 9886353699",
    cabin: "Commerce Wing - Room 101, 1st Floor",
    status: "Available in Cabin",
    specialization: "Advanced Financial Accounting & Corporate Governance",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Corporate Accounting (LH-101)",
      slot2: "office_hours",
      slot3: "free",
      slot4: "lecture", title4: "Advanced Auditing (LH-101)",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-02",
    name: "TEJASHWINI T.S",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "tejashwini@bmsccm.ac.in",
    phone: "+91 8105612411",
    whatsapp: "+91 8105612411",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Cost Accounting & Management Accounting",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Cost Accounting (LH-102)",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-03",
    name: "Mr. Vivek S",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "vivek@bmsccm.ac.in",
    phone: "+91 7019210345",
    whatsapp: "+91 7019210345",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Direct & Indirect Taxes, GST Regulations",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Goods & Services Tax (GST)",
      slot2: "free",
      slot3: "office_hours",
      slot4: "lecture", title4: "Income Tax Law (LH-103)",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-04",
    name: "Ms. Aaminah Firdos",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "aaminah@bmsccm.ac.in",
    phone: "+91 8431987983",
    whatsapp: "+91 8431987983",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "In Lecture",
    specialization: "Banking Operations & Financial Services",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Banking Law & Practice (LH-104)",
      slot3: "free",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-05",
    name: "Dr. Komalatha B C",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "komalatha@bmsccm.ac.in",
    phone: "+91 9901712570",
    whatsapp: "+91 9901712570",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Financial Analysis & Portfolio Management",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "free",
      slot3: "lecture", title1: "Security Analysis (LH-105)",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-06",
    name: "Nikhil P. Kattatt",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "nikhil@bmsccm.ac.in",
    phone: "+91 8281870763",
    whatsapp: "+91 8281870763",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Business Mathematics & Statistics",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Business Statistics (LH-106)",
      slot2: "free",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-07",
    name: "Shreesha R Huddar",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "shreesha@bmsccm.ac.in",
    phone: "+91 8884370577",
    whatsapp: "+91 8884370577",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Auditing Standards & Corporate Law",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Company Law (LH-107)",
      slot3: "free",
      slot4: "office_hours",
      slot5: "free",
      slot6: "office_hours",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-08",
    name: "Rashmi K R",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "rashmi.kr@bmsccm.ac.in",
    phone: "+91 9980974745",
    whatsapp: "+91 9980974745",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Marketing Principles & E-Commerce",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "office_hours",
      slot3: "lecture", title1: "E-Commerce Accounting",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-BCOM-09",
    name: "Sathyashree S",
    hierarchyLevel: 3,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "B.Com (Commerce)",
    email: "sathyashree@bmsccm.ac.in",
    phone: "+91 8310720581",
    whatsapp: "+91 8310720581",
    cabin: "B.Com Faculty Room, 1st Floor",
    status: "Available in Cabin",
    specialization: "Financial Markets & Services",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Financial Markets (LH-108)",
      slot2: "free",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },

  // Language Departments
  {
    id: "BMS-KAN-01",
    name: "Soumya V",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "Kannada",
    email: "soumyav@bmsccm.ac.in",
    phone: "+91 8747976876",
    whatsapp: "+91 8747976876",
    cabin: "Kannada Dept - Room 208, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Kannada Sahitya & Cultural Studies",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Kannada Bhasha Sahitya",
      slot2: "free",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-KAN-02",
    name: "Rachana R",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "Kannada",
    email: "rachana@bmsccm.ac.in",
    phone: "+91 9964523609",
    whatsapp: "+91 9964523609",
    cabin: "Kannada Dept - Room 208, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Modern Kannada Literature & Poetry",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Kannada Kavya (LH-208)",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-ENG-01",
    name: "Dr. Pratibha Singh",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "English",
    email: "pratibha@bmsccm.ac.in",
    phone: "+91 9620222643",
    whatsapp: "+91 9620222643",
    cabin: "English Dept - Room 209, 2nd Floor",
    status: "Available in Cabin",
    specialization: "English Literature & Professional Communication",
    timetable: generateTimetable({
      slot1: "office_hours",
      slot2: "lecture", title1: "General English (LH-209)",
      slot3: "free",
      slot4: "office_hours",
      slot5: "free",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-ENG-02",
    name: "Mr. Ramkishore",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "English",
    email: "ramkishore@bmsccm.ac.in",
    phone: "+91 8861155403",
    whatsapp: "+91 8861155403",
    cabin: "English Dept - Room 209, 2nd Floor",
    status: "In Lecture",
    specialization: "Technical English & Verbal Aptitude",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Communicative English",
      slot2: "free",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-ENG-03",
    name: "Supriya J",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "English",
    email: "supriya@bmsccm.ac.in",
    phone: "+91 9611242033",
    whatsapp: "+91 9611242033",
    cabin: "English Dept - Room 209, 2nd Floor",
    status: "Available in Cabin",
    specialization: "English Phonetics & Business Writing",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "office_hours",
      slot3: "lecture", title1: "Business English Lab",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-SAN-01",
    name: "Dr. Geetha R.",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "Sanskrit",
    email: "geetha@bmsccm.ac.in",
    phone: "+91 9886540824",
    whatsapp: "+91 9886540824",
    cabin: "Sanskrit Dept - Room 210, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Classical Sanskrit Grammar & Subhashitas",
    timetable: generateTimetable({
      slot1: "lecture", title1: "Sanskrit Sahitya (LH-210)",
      slot2: "free",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  },
  {
    id: "BMS-HIN-01",
    name: "Acharya Anuj Barmola",
    hierarchyLevel: 4,
    hierarchyTitle: "Faculty Member",
    designation: "Assistant Professor",
    department: "Hindi",
    email: "anujbarmola001@gmail.com",
    phone: "+91 9536958026",
    whatsapp: "+91 9536958026",
    cabin: "Hindi Dept - Room 211, 2nd Floor",
    status: "Available in Cabin",
    specialization: "Hindi Literature & Functional Hindi",
    timetable: generateTimetable({
      slot1: "free",
      slot2: "lecture", title1: "Hindi Gadya & Kavya (LH-211)",
      slot3: "office_hours",
      slot4: "free",
      slot5: "office_hours",
      slot6: "free",
      slot7: "free"
    })
  }
];

export const initialMeetings = [];

// Official BMSCCM Campus Facilities, Staff Rooms & Labs (Dynamically managed in Admin Dashboard)
export const initialCampusFacilities = [
  {
    id: "FACIL-01",
    name: "Third floor Staff room",
    category: "Staff Room",
    floor: "3rd Floor",
    room: "3 floor",
    wing: "BCA & Academic Block",
    inCharge: "BCA  department",
    phone: "080-26610174",
    contactPhone: "080-26610174",
    email: "bmsccm26@gmail.com",
    description: ""
  },
  {
    id: "FACIL-02",
    name: "Computer Lab 1",
    category: "Computer Lab",
    floor: "1st Floor",
    room: "Lab 101",
    wing: "BCA Block",
    inCharge: "Lab Administrator (BCA Dept)",
    phone: "080-26610174",
    contactPhone: "080-26610174",
    email: "bmsccm26@gmail.com",
    description: ""
  },
  {
    id: "FACIL-03",
    name: "Computer Lab",
    category: "Computer Lab",
    floor: "Ground Floor",
    room: "Ground  Floor",
    wing: "BCA Block",
    inCharge: "BCA",
    phone: "080-26610174",
    contactPhone: "080-26610174",
    email: "bmsccm26@gmail.com",
    description: ""
  },
  {
    id: "FACIL-04",
    name: "Second Floor Staff room",
    category: "Academic Wing",
    floor: "2nd Floor",
    room: "2nd Floor",
    wing: "Bcom",
    inCharge: "Bcom",
    phone: "080-26610174",
    contactPhone: "080-26610174",
    email: "bmsccm26@gmail.com",
    description: ""
  },
  {
    id: "FACIL-741614",
    name: "Library",
    category: "Library",
    floor: "4th Floor",
    room: "Floor",
    wing: "Academic Block",
    inCharge: "Library admin",
    phone: "080-26610174",
    contactPhone: "080-26610174",
    email: "bmsccm26@gmail.com",
    description: ""
  },
  {
    id: "FACIL-956776",
    name: "Ground Floor Staff Room",
    category: "Academic Wing",
    floor: "Ground Floor",
    room: "Ground Floor",
    wing: "BBA",
    inCharge: "BBA",
    phone: "080-26610174",
    contactPhone: "080-26610174",
    email: "bmsccm26@gmail.com",
    description: ""
  }
];

// Official BMSCCM Campus Offices & Contact Directory
export const campusOffices = [
  {
    name: "Principal's Secretariat & Administration",
    head: "Dr. Pankaj Choudhary (Principal)",
    location: "Heritage Wing, 1st Floor",
    phone: "080-26610174",
    email: "principal.bmsccm@gmail.com",
    timing: "09:30 AM - 05:00 PM",
    services: "College Administration, University Liaison, Official Approvals & Appointments"
  },
  {
    name: "Admissions & Counseling Desk",
    head: "Admissions Office",
    location: "Ground Floor, Main Reception Atrium",
    phone: "080-26610174",
    email: "principal.bmsccm@gmail.com",
    timing: "09:00 AM - 05:30 PM",
    services: "B.Com, BBA, BCA Course Inquiries, Eligibility Checks, Merit Lists, Prospectus"
  },
  {
    name: "Accounts & Fee Payment Counter",
    head: "Accounts Section",
    location: "Ground Floor, Counter 1 & 2",
    phone: "080-26610174",
    email: "principal.bmsccm@gmail.com",
    timing: "10:00 AM - 04:00 PM",
    services: "Demand Draft (DD) Collection, NEFT/RTGS Verification, Fee Receipts, ERP Login Help"
  },
  {
    name: "Registrar & Student Records (Transcripts)",
    head: "Student Records Cell",
    location: "Administrative Block, 1st Floor",
    phone: "080-26610174",
    email: "principal.bmsccm@gmail.com",
    timing: "10:00 AM - 04:30 PM",
    services: "Marks Cards, Migration Certificates, Transfer Certificates (TC), Bonafide Letters"
  },
  {
    name: "Examination Branch & University Cell",
    head: "Controller of Examinations",
    location: "Examination Wing, 2nd Floor",
    phone: "080-26610174",
    email: "principal.bmsccm@gmail.com",
    timing: "10:00 AM - 04:30 PM",
    services: "Bengaluru City University Exam Hall Tickets, Timetables, Revaluation Applications"
  },
  {
    name: "Campus Security & Main Gate Control",
    head: "Chief Security Officer",
    location: "Main Entrance Gate, Parvathipuram",
    phone: "080-26610174",
    email: "security@bmsccm.ac.in",
    timing: "24x7 Operations",
    services: "Visitor Gate Passes, Parking Guidance, Campus Safety & Lost and Found"
  }
];

// Official BMSCCM Admissions, Eligibility, Document & Fee Structure
export const bmsccmAdmissionInfo = {
  eligibility: [
    "Candidates who have completed two years Pre University course of Karnataka State or 10+2 or its equivalent are eligible for admission into this course.",
    "A Student seeking admission to the college should apply in the prescribed application form on or before the specified date. Incomplete applications will not be entertained.",
    "Selection of candidates will be done based on merit and entrance test. The list of selected candidates will be notified on the college notice board / Website.",
    "The Principal, BMSCCM reserves the right of admission.",
    "All admissions are provisional and subject to the Approval of Bengaluru City University.",
    "SC/ST students will get reservation of seats as prescribed by GOK / University."
  ],
  documents: [
    "SSLC / 10th Certificate photocopy.",
    "PUC / 10+2 marks sheet in original.",
    "Transfer Certificate (TC) from last attended School / College in original.",
    "Three recent passport size and two stamp size photos.",
    "Aadhaar card copy and Parents PAN Card copy.",
    "Migration Certificate in original for students coming from universities other than Karnataka State or CBSE / ICSE students.",
    "Any other relevant certificates w.r.t. income, SC / ST, etc.",
    "Demand Draft (DD) towards the prescribed admission fees."
  ],
  scheduleOfFees: "The schedule of fees for the courses offered at the college and the charges for the service rendered at the institution will be notified at the appropriate time on the College Notice Board. The prescribed fees in full shall be paid on or before the date specified in the fees structure issued along with selection letter. If not, permission will not be granted to appear for the examination.",
  paymentRules: [
    "All fees are to be paid by Bank Draft (DD) in favour of 'BMS College of Commerce and Management', payable at Bangalore. Cash will not be accepted.",
    "Students can also make NEFT / RTGS / Online Payment transfers after collecting official Bank details from the college accounts office.",
    "The fees for the subsequent terms are to be paid only through Parents Login on the College ERP portal."
  ],
  paymentRegulations: [
    "Students admitted to the college for the first time (freshers) have to pay, in addition to tuition fees, admission fees and fees prescribed by Bengaluru City University.",
    "If a student, after paying the prescribed fees, is subsequently awarded a scholarship, the fees paid will be refunded to the extent permissible under the relevant rules.",
    "Students who fail to remit the prescribed fees shall not be permitted to attend classes or appear for university examinations.",
    "Late fee fine will be applicable in case of delay in fee payment.",
    "The college reserves the right to retain certificates and recover arrears of fees.",
    "Fees once paid will not be refunded."
  ]
};

// FAQ Knowledge Base tailored for BMSCCM
export const faqList = [
  {
    q: "What undergraduate courses are offered at BMSCCM?",
    a: "BMSCCM offers B.Com (Commerce), BBA (Business Administration), and BCA (Computer Applications), all affiliated with Bengaluru City University and managed under the prestigious BMS Educational Trust.",
    category: "Admissions"
  },
  {
    q: "What is the eligibility criteria for B.Com, BBA, and BCA?",
    a: "Candidates who have completed the 2-year Pre-University Course (PUC) of Karnataka State or 10+2 / equivalent are eligible. Selection is merit and entrance-test based.",
    category: "Admissions"
  },
  {
    q: "How can I pay the college and admission fees?",
    a: "All fees must be paid via Demand Draft (DD) in favour of 'BMS College of Commerce and Management' payable at Bangalore, or via official NEFT/RTGS after obtaining bank details from the accounts desk. Cash is strictly not accepted.",
    category: "Fees"
  },
  {
    q: "What documents must be submitted at the time of admission?",
    a: "Original PUC/10+2 Marks Sheet, 10th/SSLC photocopy, Transfer Certificate, Migration Certificate (for non-Karnataka/CBSE/ICSE), Aadhaar Card, Parent's PAN copy, and recent passport-size photos.",
    category: "Admissions"
  },
  {
    q: "How do I book an in-person meeting with HODs or teachers?",
    a: "Tap 'How Can We Help You?' on this kiosk, check in with your name and phone number, and select 'Book a Meeting'. Select the department (BCA, BBA, B.Com, Languages), pick your teacher, and choose an available 15 or 30-minute slot.",
    category: "Meetings"
  },
  {
    q: "Where is the Principal's Office located?",
    a: "Dr. Pankaj Choudhary's (Principal) office is located on the 1st Floor of the Heritage Wing. Appointments can be scheduled through this kiosk or at the reception desk.",
    category: "Campus"
  }
];
