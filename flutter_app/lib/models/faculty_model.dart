class FacultyMember {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String whatsapp;
  final String department;
  final String designation; // 'Principal', 'HOD', or 'Assistant Professor'
  final String cabin;
  final String floor;
  final String room;
  final String status; // 'available', 'busy', 'in_meeting', 'on_leave'
  final bool active;

  FacultyMember({
    required this.id,
    required this.name,
    required this.email,
    this.phone = '+91 80 2661 0174',
    this.whatsapp = '+91 80 2661 0174',
    required this.department,
    this.designation = 'Assistant Professor',
    this.cabin = 'Staff Room',
    this.floor = '3rd Floor',
    this.room = 'Room 303',
    this.status = 'available',
    this.active = true,
  });

  factory FacultyMember.fromJson(Map<String, dynamic> json) {
    return FacultyMember(
      id: (json['_id'] ?? json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      phone: (json['phone'] ?? '+91 80 2661 0174').toString(),
      whatsapp: (json['whatsapp'] ?? json['phone'] ?? '+91 80 2661 0174').toString(),
      department: (json['department'] ?? 'General').toString(),
      designation: (json['designation'] ?? 'Assistant Professor').toString(),
      cabin: (json['cabin'] ?? '${json['room'] ?? "Room 303"}, ${json['floor'] ?? "3rd Floor"}').toString(),
      floor: (json['floor'] ?? '3rd Floor').toString(),
      room: (json['room'] ?? 'Room 303').toString(),
      status: (json['status'] ?? 'available').toString(),
      active: json['active'] != false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phone': phone,
      'whatsapp': whatsapp,
      'department': department,
      'designation': designation,
      'cabin': cabin,
      'floor': floor,
      'room': room,
      'status': status,
      'active': active,
    };
  }

  FacultyMember copyWith({
    String? name,
    String? email,
    String? phone,
    String? whatsapp,
    String? department,
    String? designation,
    String? cabin,
    String? floor,
    String? room,
    String? status,
    bool? active,
  }) {
    return FacultyMember(
      id: id,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      whatsapp: whatsapp ?? this.whatsapp,
      department: department ?? this.department,
      designation: designation ?? this.designation,
      cabin: cabin ?? this.cabin,
      floor: floor ?? this.floor,
      room: room ?? this.room,
      status: status ?? this.status,
      active: active ?? this.active,
    );
  }
}
