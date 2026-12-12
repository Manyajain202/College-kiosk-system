class VisitorCheckIn {
  final String name;
  final String mobile;
  final String category; // 'Parents', 'Guest', 'Student'
  final String purpose;
  final DateTime checkInTime;

  VisitorCheckIn({
    required this.name,
    required this.mobile,
    this.category = 'Parents',
    required this.purpose,
    DateTime? checkInTime,
  }) : checkInTime = checkInTime ?? DateTime.now();

  factory VisitorCheckIn.fromJson(Map<String, dynamic> json) {
    return VisitorCheckIn(
      name: (json['name'] ?? '').toString(),
      mobile: (json['mobile'] ?? '').toString(),
      category: (json['category'] ?? 'Parents').toString(),
      purpose: (json['purpose'] ?? '').toString(),
      checkInTime: json['checkInTime'] != null
          ? DateTime.tryParse(json['checkInTime'].toString())
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'mobile': mobile,
      'category': category,
      'purpose': purpose,
      'checkInTime': checkInTime.toIso8601String(),
    };
  }
}
