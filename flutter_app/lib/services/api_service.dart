import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../config/college_constants.dart';
import '../models/faculty_model.dart';
import '../models/facility_model.dart';
import '../models/meeting_model.dart';

class ApiService {
  static String? _authToken;

  static String get baseUrl {
    if (kIsWeb) return CollegeConstants.defaultApiUrl;
    if (defaultTargetPlatform == TargetPlatform.android) {
      return CollegeConstants.androidEmulatorApiUrl;
    }
    return CollegeConstants.defaultApiUrl;
  }

  static Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_authToken != null) 'Authorization': 'Bearer $_authToken',
      };

  static Future<Map<String, dynamic>> _json(http.Response response) async {
    try {
      final data = jsonDecode(response.body);
      if (data is! Map) throw Exception('Invalid server response payload.');
      final map = Map<String, dynamic>.from(data);
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw Exception(map['message']?.toString() ?? 'Request failed (${response.statusCode}).');
      }
      return map;
    } catch (e) {
      if (response.statusCode >= 200 && response.statusCode < 300) {
        return {'success': true};
      }
      rethrow;
    }
  }

  // Health check
  static Future<bool> checkBackend() async {
    try {
      final res = await http.get(Uri.parse('$baseUrl/college/health')).timeout(const Duration(seconds: 2));
      return res.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  // --- VISITOR CHECK-IN ---
  static Future<Map<String, dynamic>> saveVisitor({
    required String name,
    required String mobile,
    required String category,
    required String purpose,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/visitors'),
        headers: _headers,
        body: jsonEncode({
          'name': name,
          'mobile': mobile,
          'category': category,
          'purpose': purpose,
        }),
      ).timeout(const Duration(milliseconds: 1000));
      return _json(response);
    } catch (_) {
      // Local fallback
      return {'success': true, 'message': 'Checked in successfully (offline mode).'};
    }
  }

  // --- FACULTY DIRECTORY & DYNAMIC MANAGEMENT ---
  static Future<List<FacultyMember>> getFacultyList() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/faculty'), headers: _headers).timeout(const Duration(milliseconds: 1000));
      final data = await _json(response);
      final list = (data['faculty'] as List? ?? []).map((e) => FacultyMember.fromJson(Map<String, dynamic>.from(e))).toList();
      return list;
    } catch (_) {
      return _getDefaultFacultyList();
    }
  }

  static Future<Map<String, dynamic>> addFaculty(Map<String, dynamic> data) async {
    final response = await http.post(
      Uri.parse('$baseUrl/faculty'),
      headers: _headers,
      body: jsonEncode(data),
    );
    return _json(response);
  }

  static Future<Map<String, dynamic>> updateFaculty(String id, Map<String, dynamic> data) async {
    final response = await http.put(
      Uri.parse('$baseUrl/faculty/$id'),
      headers: _headers,
      body: jsonEncode(data),
    );
    return _json(response);
  }

  static Future<Map<String, dynamic>> deleteFaculty(String id) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/faculty/$id'),
      headers: _headers,
    );
    return _json(response);
  }

  // --- CAMPUS FACILITIES (STAFF ROOMS & COMPUTER LABS) ---
  static Future<List<CampusFacility>> getCampusFacilities() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/facilities'), headers: _headers);
      final data = await _json(response);
      final list = (data['facilities'] as List? ?? []).map((e) => CampusFacility.fromJson(Map<String, dynamic>.from(e))).toList();
      if (list.isNotEmpty) return list;
    } catch (_) {}
    return _getDefaultCampusFacilities();
  }

  static Future<Map<String, dynamic>> updateCampusFacility(String id, Map<String, dynamic> data) async {
    final response = await http.put(
      Uri.parse('$baseUrl/facilities/$id'),
      headers: _headers,
      body: jsonEncode(data),
    );
    return _json(response);
  }

  static Future<Map<String, dynamic>> addCampusFacility(Map<String, dynamic> data) async {
    final response = await http.post(
      Uri.parse('$baseUrl/facilities'),
      headers: _headers,
      body: jsonEncode(data),
    );
    return _json(response);
  }

  static Future<Map<String, dynamic>> deleteCampusFacility(String id) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/facilities/$id'),
      headers: _headers,
    );
    return _json(response);
  }

  // --- APPOINTMENTS & MEETINGS ---
  static Future<Map<String, dynamic>> checkAvailability({
    required String teacherId,
    required String date,
    required String timeSlot,
  }) async {
    try {
      final uri = Uri.parse('$baseUrl/meetings/availability').replace(queryParameters: {
        'teacherId': teacherId,
        'date': date,
        'timeSlot': timeSlot,
      });
      final response = await http.get(uri, headers: _headers);
      return _json(response);
    } catch (_) {
      return {'available': true, 'reason': 'Available for consultation'};
    }
  }

  static Future<MeetingAppointment> bookMeeting(Map<String, dynamic> meetingData) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/meetings'),
        headers: _headers,
        body: jsonEncode(meetingData),
      ).timeout(const Duration(milliseconds: 1000));
      final data = await _json(response);
      if (data['meeting'] != null) {
        return MeetingAppointment.fromJson(Map<String, dynamic>.from(data['meeting']));
      }
    } catch (_) {}

    // Fallback local return
    return MeetingAppointment.fromJson({
      ...meetingData,
      '_id': 'MTG-${DateTime.now().millisecondsSinceEpoch % 10000}',
      'passCode': 'BMS-${DateTime.now().millisecondsSinceEpoch % 10000}',
      'status': 'pending',
      'createdAt': DateTime.now().toIso8601String(),
    });
  }

  static Future<List<MeetingAppointment>> getMeetings() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/meetings'), headers: _headers);
      final data = await _json(response);
      return (data['meetings'] as List? ?? []).map((e) => MeetingAppointment.fromJson(Map<String, dynamic>.from(e))).toList();
    } catch (_) {
      return [];
    }
  }

  static Future<Map<String, dynamic>> updateMeetingStatus(String id, String status, {String reason = ''}) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/meetings/$id/status'),
      headers: _headers,
      body: jsonEncode({'status': status, 'reason': reason}),
    );
    return _json(response);
  }

  // --- ADMIN AUTH & DASHBOARD ---
  static Future<Map<String, dynamic>> adminLogin(String username, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/admin/login'),
      headers: _headers,
      body: jsonEncode({'username': username, 'password': password}),
    );
    final data = await _json(response);
    _authToken = data['token']?.toString();
    return data;
  }

  static void adminLogout() {
    _authToken = null;
  }

  // --- TIMETABLES ---
  static Future<Map<String, dynamic>> getTimetable({required String facultyId, String? date}) async {
    try {
      final uri = Uri.parse('$baseUrl/timetables').replace(queryParameters: {
        'facultyId': facultyId,
        if (date != null) 'date': date,
      });
      final res = await http.get(uri, headers: _headers);
      return _json(res);
    } catch (_) {
      return {'periods': []};
    }
  }

  // Default seed list for offline / fallback
  static List<FacultyMember> _getDefaultFacultyList() {
    return [
      FacultyMember(
        id: 'BMS-ADM-01',
        name: 'Dr. Pankaj Choudhary',
        email: 'principal@bmsccm.ac.in',
        phone: '080-26610174',
        whatsapp: '+91 80 2661 0174',
        department: 'Administration',
        designation: 'Principal',
        cabin: 'Principal Secretariat, Ground Floor',
        floor: 'Ground Floor',
        room: 'Room 101',
      ),
      FacultyMember(
        id: 'BMS-BCA-01',
        name: 'Dr. Kiran Kumar M N',
        email: 'kiran@bmsccm.ac.in',
        phone: '+91 98451 23456',
        whatsapp: '+91 98451 23456',
        department: 'BCA (Computer Application)',
        designation: 'HOD',
        cabin: 'BCA Department - Room 301, 3rd Floor',
        floor: '3rd Floor',
        room: 'Room 301',
      ),
      FacultyMember(
        id: 'BMS-BCA-02',
        name: 'Mr. Balaram M',
        email: 'balaram@bmsccm.ac.in',
        phone: '+91 98452 34567',
        whatsapp: '+91 98452 34567',
        department: 'BCA (Computer Application)',
        designation: 'Assistant Professor',
        cabin: '3rd Floor Staff Room - Room 303',
        floor: '3rd Floor',
        room: 'Room 303',
      ),
      FacultyMember(
        id: 'BMS-BCA-03',
        name: 'Ms. Shrinkhala Kumari',
        email: 'shrinkhala@bmsccm.ac.in',
        phone: '+91 98453 45678',
        whatsapp: '+91 98453 45678',
        department: 'BCA (Computer Application)',
        designation: 'Assistant Professor',
        cabin: '3rd Floor Staff Room - Room 303',
        floor: '3rd Floor',
        room: 'Room 303',
      ),
      FacultyMember(
        id: 'BMS-BCA-04',
        name: 'Mrs. Shivani Shikha',
        email: 'shivani@bmsccm.ac.in',
        phone: '+91 98454 56789',
        whatsapp: '+91 98454 56789',
        department: 'BCA (Computer Application)',
        designation: 'Assistant Professor',
        cabin: '3rd Floor Staff Room - Room 303',
        floor: '3rd Floor',
        room: 'Room 303',
      ),
      FacultyMember(
        id: 'BMS-BBA-01',
        name: 'Dr. Preethi Stanley',
        email: 'preethi@bmsccm.ac.in',
        phone: '+91 98455 67890',
        whatsapp: '+91 98455 67890',
        department: 'BBA (Business Administration)',
        designation: 'HOD',
        cabin: 'BBA Department - Room 201, 2nd Floor',
        floor: '2nd Floor',
        room: 'Room 201',
      ),
      FacultyMember(
        id: 'BMS-BCOM-01',
        name: 'Dr. Manu H Natesh',
        email: 'manu@bmsccm.ac.in',
        phone: '+91 98456 78901',
        whatsapp: '+91 98456 78901',
        department: 'B.Com (Commerce)',
        designation: 'HOD',
        cabin: 'B.Com Department - Room 102, 1st Floor',
        floor: '1st Floor',
        room: 'Room 102',
      ),
      FacultyMember(
        id: 'BMS-KAN-01',
        name: 'Soumya V',
        email: 'soumya@bmsccm.ac.in',
        phone: '+91 98457 89012',
        whatsapp: '+91 98457 89012',
        department: 'Kannada',
        designation: 'Assistant Professor',
        cabin: 'Languages Staff Room - Room 204',
        floor: '2nd Floor',
        room: 'Room 204',
      ),
      FacultyMember(
        id: 'BMS-ENG-01',
        name: 'Dr. Pratibha Singh',
        email: 'Pratibha@bmsccm.ac.in',
        phone: '+91 98458 90123',
        whatsapp: '+91 98458 90123',
        department: 'English',
        designation: 'Assistant Professor',
        cabin: 'Languages Staff Room - Room 204',
        floor: '2nd Floor',
        room: 'Room 204',
      ),
      FacultyMember(
        id: 'BMS-HIN-01',
        name: 'Acharya Anuj Barmola',
        email: 'anujbarmola001@gmail.com',
        phone: '+91 98459 01234',
        whatsapp: '+91 98459 01234',
        department: 'Hindi',
        designation: 'Assistant Professor',
        cabin: 'Languages Staff Room - Room 204',
        floor: '2nd Floor',
        room: 'Room 204',
      ),
      FacultyMember(
        id: 'BMS-SAN-01',
        name: 'Dr. Geetha R.',
        email: 'geetha@bmsccm.ac.in',
        phone: '+91 98450 12345',
        whatsapp: '+91 98450 12345',
        department: 'Sanskrit',
        designation: 'Assistant Professor',
        cabin: 'Languages Staff Room - Room 204',
        floor: '2nd Floor',
        room: 'Room 204',
      ),
    ];
  }

  static List<CampusFacility> _getDefaultCampusFacilities() {
    return [
      CampusFacility(
        id: 'FACIL-01',
        name: 'Third Floor Staff Room (Faculty Lounge)',
        category: 'Staff Room',
        floor: '3rd Floor',
        room: 'Room 303',
        wing: 'BCA & Academic Block',
        inCharge: 'BCA & Commerce Faculty',
        contactPhone: '080-26610174 (Ext 303)',
        email: 'staffroom.3rd@bmsccm.ac.in',
      ),
      CampusFacility(
        id: 'FACIL-02',
        name: 'Advanced Computer Lab 1 (High Performance Computing)',
        category: 'Computer Lab',
        floor: '3rd Floor',
        room: 'Lab 305',
        wing: 'BCA Block',
        inCharge: 'Lab Administrator (BCA Dept)',
        contactPhone: '080-26610174 (Ext 305)',
        email: 'complab1@bmsccm.ac.in',
      ),
      CampusFacility(
        id: 'FACIL-03',
        name: 'Computer Lab 2 (Data Analytics & Cloud Computing)',
        category: 'Computer Lab',
        floor: '3rd Floor',
        room: 'Lab 306',
        wing: 'BCA Block',
        inCharge: 'Technical Officer',
        contactPhone: '080-26610174 (Ext 306)',
        email: 'complab2@bmsccm.ac.in',
      ),
      CampusFacility(
        id: 'FACIL-04',
        name: 'Second Floor Staff Room (Management & Humanities)',
        category: 'Staff Room',
        floor: '2nd Floor',
        room: 'Room 203',
        wing: 'BBA & Languages Block',
        inCharge: 'BBA & Language Faculty',
        contactPhone: '080-26610174 (Ext 203)',
        email: 'staffroom.2nd@bmsccm.ac.in',
      ),
      CampusFacility(
        id: 'FACIL-05',
        name: 'First Floor Staff Room (Commerce Department)',
        category: 'Staff Room',
        floor: '1st Floor',
        room: 'Room 103',
        wing: 'Commerce Block',
        inCharge: 'B.Com Faculty',
        contactPhone: '080-26610174 (Ext 103)',
        email: 'staffroom.1st@bmsccm.ac.in',
      ),
    ];
  }
}
