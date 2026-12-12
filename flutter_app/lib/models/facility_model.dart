class CampusFacility {
  final String id;
  final String name;
  final String category; // 'Staff Room', 'Computer Lab', 'Library', 'Administration'
  final String floor;
  final String room;
  final String wing;
  final String inCharge;
  final String contactPhone;
  final String email;

  CampusFacility({
    required this.id,
    required this.name,
    required this.category,
    required this.floor,
    required this.room,
    this.wing = 'Academic Block',
    this.inCharge = 'HOD / Lab Administrator',
    this.contactPhone = '080-26610174',
    this.email = 'principal.bmsccm@gmail.com',
  });

  factory CampusFacility.fromJson(Map<String, dynamic> json) {
    return CampusFacility(
      id: (json['_id'] ?? json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      category: (json['category'] ?? 'Staff Room').toString(),
      floor: (json['floor'] ?? '').toString(),
      room: (json['room'] ?? '').toString(),
      wing: (json['wing'] ?? 'Academic Block').toString(),
      inCharge: (json['inCharge'] ?? 'Staff In-Charge').toString(),
      contactPhone: (json['contactPhone'] ?? '080-26610174').toString(),
      email: (json['email'] ?? 'principal.bmsccm@gmail.com').toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'category': category,
      'floor': floor,
      'room': room,
      'wing': wing,
      'inCharge': inCharge,
      'contactPhone': contactPhone,
      'email': email,
    };
  }

  CampusFacility copyWith({
    String? name,
    String? category,
    String? floor,
    String? room,
    String? wing,
    String? inCharge,
    String? contactPhone,
    String? email,
  }) {
    return CampusFacility(
      id: id,
      name: name ?? this.name,
      category: category ?? this.category,
      floor: floor ?? this.floor,
      room: room ?? this.room,
      wing: wing ?? this.wing,
      inCharge: inCharge ?? this.inCharge,
      contactPhone: contactPhone ?? this.contactPhone,
      email: email ?? this.email,
    );
  }
}
