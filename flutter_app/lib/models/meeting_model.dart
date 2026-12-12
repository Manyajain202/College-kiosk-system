class MeetingAppointment {
  final String id;
  final String passCode;
  final String visitorName;
  final String visitorPhone;
  final String visitorCategory;
  final String purpose;
  final String department;
  final String teacherId;
  final String teacherName;
  final String teacherPhone;
  final String teacherWhatsapp;
  final String cabin;
  final String date;
  final String timeSlot;
  final int duration;
  final String status; // 'pending', 'accepted', 'denied'
  final String statusReason;
  final List<String> remindersSent;
  final DateTime createdAt;

  MeetingAppointment({
    required this.id,
    required this.passCode,
    required this.visitorName,
    required this.visitorPhone,
    this.visitorCategory = 'Parents',
    required this.purpose,
    required this.department,
    required this.teacherId,
    required this.teacherName,
    this.teacherPhone = '+91 80 2661 0174',
    this.teacherWhatsapp = '+91 80 2661 0174',
    this.cabin = 'Faculty Block',
    required this.date,
    required this.timeSlot,
    this.duration = 30,
    this.status = 'pending',
    this.statusReason = '',
    this.remindersSent = const ['initial_booking'],
    DateTime? createdAt,
  }) : createdAt = createdAt ?? DateTime.now();

  factory MeetingAppointment.fromJson(Map<String, dynamic> json) {
    return MeetingAppointment(
      id: (json['_id'] ?? json['id'] ?? '').toString(),
      passCode: (json['passCode'] ?? 'BMS-${json['_id'] ?? "0000"}').toString(),
      visitorName: (json['visitorName'] ?? json['name'] ?? '').toString(),
      visitorPhone: (json['visitorPhone'] ?? json['mobile'] ?? '').toString(),
      visitorCategory: (json['visitorCategory'] ?? 'Parents').toString(),
      purpose: (json['purpose'] ?? '').toString(),
      department: (json['department'] ?? '').toString(),
      teacherId: (json['teacherId'] ?? json['facultyId'] ?? '').toString(),
      teacherName: (json['teacherName'] ?? json['facultyName'] ?? '').toString(),
      teacherPhone: (json['teacherPhone'] ?? json['phone'] ?? '+91 80 2661 0174').toString(),
      teacherWhatsapp: (json['teacherWhatsapp'] ?? json['whatsapp'] ?? '+91 80 2661 0174').toString(),
      cabin: (json['cabin'] ?? 'Faculty Block').toString(),
      date: (json['date'] ?? json['meetingDate'] ?? '').toString(),
      timeSlot: (json['timeSlot'] ?? json['meetingTime'] ?? '').toString(),
      duration: int.tryParse(json['durationMinutes']?.toString() ?? json['duration']?.toString() ?? '30') ?? 30,
      status: (json['status'] ?? 'pending').toString(),
      statusReason: (json['statusReason'] ?? '').toString(),
      remindersSent: (json['remindersSent'] as List? ?? ['initial_booking']).map((e) => e.toString()).toList(),
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt'].toString()) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'passCode': passCode,
      'visitorName': visitorName,
      'visitorPhone': visitorPhone,
      'visitorCategory': visitorCategory,
      'purpose': purpose,
      'department': department,
      'teacherId': teacherId,
      'teacherName': teacherName,
      'teacherPhone': teacherPhone,
      'teacherWhatsapp': teacherWhatsapp,
      'cabin': cabin,
      'date': date,
      'timeSlot': timeSlot,
      'duration': duration,
      'status': status,
      'statusReason': statusReason,
      'remindersSent': remindersSent,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  String get teacherWhatsAppUrl {
    final cleanPhone = teacherWhatsapp.replaceAll(RegExp(r'[^0-9]'), '');
    final msg = Uri.encodeComponent(
      '🎓 *BMS College of Commerce & Management (BMSCCM) Kiosk Meeting Request*\n\n'
      'Dear $teacherName,\n'
      'A visitor/student has booked an in-person meeting with you at BMSCCM:\n\n'
      '👤 *Visitor:* $visitorName ($visitorPhone)\n'
      '🎯 *Purpose:* $purpose\n'
      '📅 *Date:* $date\n'
      '⏰ *Time:* $timeSlot ($duration mins)\n'
      '📍 *Cabin:* $cabin\n\n'
      '👉 *Status:* ${status.toUpperCase()}',
    );
    return 'https://wa.me/$cleanPhone?text=$msg';
  }
}
