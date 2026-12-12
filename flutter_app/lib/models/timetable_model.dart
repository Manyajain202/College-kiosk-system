class TimetablePeriod {
  final String slot; // e.g. '09:00 - 10:00'
  final String startTime;
  final String endTime;
  final String title;
  final String status; // 'free', 'lecture', 'office_hours', 'busy'
  final String room;

  TimetablePeriod({
    required this.slot,
    required this.startTime,
    required this.endTime,
    required this.title,
    this.status = 'free',
    this.room = '',
  });

  factory TimetablePeriod.fromJson(Map<String, dynamic> json) {
    return TimetablePeriod(
      slot: (json['slot'] ?? '${json['startTime'] ?? "09:00"} - ${json['endTime'] ?? "10:00"}').toString(),
      startTime: (json['startTime'] ?? '09:00').toString(),
      endTime: (json['endTime'] ?? '10:00').toString(),
      title: (json['title'] ?? json['subject'] ?? 'Consultation Slot').toString(),
      status: (json['status'] ?? 'free').toString(),
      room: (json['room'] ?? json['classroom'] ?? '').toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'slot': slot,
      'startTime': startTime,
      'endTime': endTime,
      'title': title,
      'status': status,
      'room': room,
    };
  }
}
