import 'package:flutter/material.dart';

class CollegeConstants {
  // Institutional Details
  static const String collegeName = 'BMS COLLEGE OF COMMERCE AND MANAGEMENT';
  static const String collegeShortName = 'BMSCCM';
  static const String collegeTagline = 'Affiliated to Bengaluru City University | Accredited by NAAC';
  
  static const String collegeAddress =
      'No-97, Kavi Lakshmisha Rd, Opp to Jain College, '
      'Parvathipuram, Vishweshwarapura, Basavanagudi, Bengaluru, Karnataka 560004';
      
  static const String collegeEmail = 'principal.bmsccm@gmail.com';
  static const String collegeWebsite = 'www.bmsccm.ac.in';
  static const String collegeWebsiteUrl = 'https://www.bmsccm.ac.in/';
  static const String collegePhone = '080-26610174';

  static const String principalName = 'Dr. Pankaj Choudhary';
  static const String principalEmail = 'principal@bmsccm.ac.in';

  // API Configuration
  static const String defaultApiUrl = 'http://localhost:5000/api';
  static const String androidEmulatorApiUrl = 'http://10.0.2.2:5000/api';

  // Theme Colors
  static const Color primaryDark = Color(0xFF07111F);
  static const Color cardDark = Color(0xFF0F1E36);
  static const Color accentBlue = Color(0xFF38BDF8);
  static const Color accentIndigo = Color(0xFF6366F1);
  static const Color accentAmber = Color(0xFFFBBF24);
  static const Color accentEmerald = Color(0xFF10B981);
  static const Color accentRose = Color(0xFFF43F5E);
  static const Color textMuted = Color(0xFF94A3B8);

  // Departments List
  static const List<String> departments = [
    'BCA (Computer Application)',
    'BBA (Business Administration)',
    'B.Com (Commerce)',
    'Kannada',
    'English',
    'Hindi',
    'Sanskrit',
  ];

  // Visitor Categories (strictly Parents, Guest, Student - NO Alumni)
  static const List<String> visitorCategories = [
    'Parents',
    'Guest',
    'Student',
  ];

  // Consultation Time Slots
  static const List<String> standardTimeSlots = [
    '09:00 - 09:30',
    '09:30 - 10:00',
    '10:00 - 10:30',
    '11:00 - 11:30',
    '11:30 - 12:00',
    '12:00 - 12:30',
    '01:30 - 02:00',
    '02:00 - 02:30',
    '03:00 - 03:30',
  ];
}
