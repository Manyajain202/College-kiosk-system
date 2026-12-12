import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../widgets/kiosk_button.dart';
import '../widgets/kiosk_text_field.dart';
import '../models/faculty_model.dart';
import '../models/meeting_model.dart';
import '../services/api_service.dart';
import 'gate_pass_screen.dart';

class BookMeetingScreen extends StatefulWidget {
  final String visitorName;
  final String visitorPhone;
  final String visitorCategory;
  final String initialPurpose;

  const BookMeetingScreen({
    super.key,
    required this.visitorName,
    required this.visitorPhone,
    required this.visitorCategory,
    required this.initialPurpose,
  });

  @override
  State<BookMeetingScreen> createState() => _BookMeetingScreenState();
}

class _BookMeetingScreenState extends State<BookMeetingScreen> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _nameCtrl;
  late TextEditingController _phoneCtrl;
  late TextEditingController _purposeCtrl;

  List<FacultyMember> _allFaculty = [];
  bool _loadingFaculty = true;

  String _selectedDepartment = CollegeConstants.departments.first;
  FacultyMember? _selectedTeacher;
  final String _selectedDate = DateFormat('yyyy-MM-dd').format(DateTime.now());
  String _selectedSlot = CollegeConstants.standardTimeSlots[3]; // '11:00 - 11:30'
  int _duration = 30; // 15 or 30 mins

  bool _isCheckingAvailability = false;
  bool _isAvailable = true;
  String _availabilityMessage = 'Checking timetable...';
  bool _isBooking = false;

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.visitorName);
    _phoneCtrl = TextEditingController(text: widget.visitorPhone);
    _purposeCtrl = TextEditingController(text: widget.initialPurpose);
    _loadFaculty();
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _purposeCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadFaculty() async {
    setState(() => _loadingFaculty = true);
    final list = await ApiService.getFacultyList();
    if (!mounted) return;
    setState(() {
      _allFaculty = list;
      _updateTeacherSelection();
      _loadingFaculty = false;
    });
    _checkAvailability();
  }

  void _updateTeacherSelection() {
    final filtered = _allFaculty.where((f) => f.department == _selectedDepartment).toList();
    if (filtered.isNotEmpty) {
      _selectedTeacher = filtered.first;
    } else {
      _selectedTeacher = null;
    }
  }

  Future<void> _checkAvailability() async {
    if (_selectedTeacher == null) return;
    setState(() {
      _isCheckingAvailability = true;
    });

    final res = await ApiService.checkAvailability(
      teacherId: _selectedTeacher!.id,
      date: _selectedDate,
      timeSlot: _selectedSlot,
    );

    if (!mounted) return;
    setState(() {
      _isAvailable = res['available'] != false;
      _availabilityMessage = res['reason']?.toString() ??
          (_isAvailable ? 'Faculty is available for consultation' : 'Faculty has class / meeting during this slot');
      _isCheckingAvailability = false;
    });
  }

  Future<void> _handleBookMeeting() async {
    if (!_formKey.currentState!.validate() || _selectedTeacher == null) return;

    if (!_isAvailable) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Cannot book: $_availabilityMessage. Please select another slot or teacher.'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }

    setState(() => _isBooking = true);

    final meeting = await ApiService.bookMeeting({
      'visitorName': _nameCtrl.text.trim(),
      'visitorPhone': _phoneCtrl.text.trim(),
      'visitorCategory': widget.visitorCategory,
      'purpose': _purposeCtrl.text.trim(),
      'department': _selectedDepartment,
      'teacherId': _selectedTeacher!.id,
      'teacherName': _selectedTeacher!.name,
      'teacherPhone': _selectedTeacher!.phone,
      'teacherWhatsapp': _selectedTeacher!.whatsapp,
      'cabin': _selectedTeacher!.cabin,
      'date': _selectedDate,
      'timeSlot': _selectedSlot,
      'duration': _duration,
    });

    if (!mounted) return;
    setState(() => _isBooking = false);

    // Optional: trigger real WhatsApp URL
    try {
      final waUri = Uri.parse(meeting.teacherWhatsAppUrl);
      if (await canLaunchUrl(waUri)) {
        await launchUrl(waUri, mode: LaunchMode.externalApplication);
      }
    } catch (_) {}

    // Navigate to Gate Pass screen
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => GatePassScreen(meeting: meeting),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filteredFaculty = _allFaculty.where((f) => f.department == _selectedDepartment).toList();

    return KioskScaffold(
      title: 'Book a Faculty Consultation',
      subtitle: 'Timetable check & automated WhatsApp notification',
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 720),
            child: Container(
              padding: const EdgeInsets.all(28),
              decoration: BoxDecoration(
                color: const Color(0xFF0D1B2E),
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: Colors.white.withOpacity(0.1)),
              ),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Step 1: Department & Faculty Selection
                    const Text(
                      '1. Select Department & Faculty',
                      style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 14),

                    // Department Dropdown
                    DropdownButtonFormField<String>(
                      value: _selectedDepartment,
                      dropdownColor: const Color(0xFF1E293B),
                      style: const TextStyle(color: Colors.white, fontSize: 14),
                      decoration: InputDecoration(
                        labelText: 'Department',
                        labelStyle: const TextStyle(color: CollegeConstants.textMuted),
                        filled: true,
                        fillColor: Colors.black.withOpacity(0.35),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                      ),
                      items: CollegeConstants.departments.map((dept) {
                        return DropdownMenuItem(value: dept, child: Text(dept));
                      }).toList(),
                      onChanged: (val) {
                        if (val != null) {
                          setState(() {
                            _selectedDepartment = val;
                            _updateTeacherSelection();
                          });
                          _checkAvailability();
                        }
                      },
                    ),
                    const SizedBox(height: 14),

                    // Faculty Member Dropdown
                    if (_loadingFaculty)
                      const Center(child: CircularProgressIndicator())
                    else
                      DropdownButtonFormField<FacultyMember>(
                        value: _selectedTeacher,
                        dropdownColor: const Color(0xFF1E293B),
                        style: const TextStyle(color: Colors.white, fontSize: 14),
                        decoration: InputDecoration(
                          labelText: 'Faculty Member',
                          labelStyle: const TextStyle(color: CollegeConstants.textMuted),
                          filled: true,
                          fillColor: Colors.black.withOpacity(0.35),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                        ),
                        items: filteredFaculty.map((f) {
                          return DropdownMenuItem(
                            value: f,
                            child: Text('${f.name} (${f.designation})'),
                          );
                        }).toList(),
                        onChanged: (f) {
                          if (f != null) {
                            setState(() => _selectedTeacher = f);
                            _checkAvailability();
                          }
                        },
                      ),
                    const SizedBox(height: 24),

                    // Step 2: Date & Slot Selection
                    const Text(
                      '2. Select Consultation Date & Time Slot',
                      style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 14),

                    Row(
                      children: [
                        // Duration Toggle (15m vs 30m)
                        Expanded(
                          child: Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: Colors.black.withOpacity(0.35),
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: Colors.white.withOpacity(0.1)),
                            ),
                            child: Row(
                              children: [15, 30].map((dur) {
                                final isSel = _duration == dur;
                                return Expanded(
                                  child: InkWell(
                                    onTap: () {
                                      setState(() => _duration = dur);
                                      _checkAvailability();
                                    },
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(vertical: 12),
                                      decoration: BoxDecoration(
                                        color: isSel ? CollegeConstants.accentBlue : Colors.transparent,
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                      child: Text(
                                        '$dur Mins',
                                        textAlign: TextAlign.center,
                                        style: TextStyle(
                                          color: isSel ? Colors.black : Colors.white70,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                  ),
                                );
                              }).toList(),
                            ),
                          ),
                        ),
                        const SizedBox(width: 14),

                        // Time Slot Selector
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: _selectedSlot,
                            dropdownColor: const Color(0xFF1E293B),
                            style: const TextStyle(color: Colors.white, fontSize: 14),
                            decoration: InputDecoration(
                              labelText: 'Time Slot',
                              labelStyle: const TextStyle(color: CollegeConstants.textMuted),
                              filled: true,
                              fillColor: Colors.black.withOpacity(0.35),
                              border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                            ),
                            items: CollegeConstants.standardTimeSlots.map((slot) {
                              return DropdownMenuItem(value: slot, child: Text(slot));
                            }).toList(),
                            onChanged: (s) {
                              if (s != null) {
                                setState(() => _selectedSlot = s);
                                _checkAvailability();
                              }
                            },
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    // Live Availability Status Badge
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: _isAvailable
                            ? CollegeConstants.accentEmerald.withOpacity(0.15)
                            : CollegeConstants.accentRose.withOpacity(0.15),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: _isAvailable ? CollegeConstants.accentEmerald : CollegeConstants.accentRose,
                          width: 1.2,
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            _isAvailable ? Icons.check_circle_outline : Icons.cancel_outlined,
                            color: _isAvailable ? CollegeConstants.accentEmerald : CollegeConstants.accentRose,
                            size: 20,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              _isCheckingAvailability ? 'Checking live timetable availability...' : _availabilityMessage,
                              style: TextStyle(
                                color: _isAvailable ? CollegeConstants.accentEmerald : CollegeConstants.accentRose,
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Step 3: Visitor Details
                    const Text(
                      '3. Confirm Visitor Details',
                      style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 14),

                    Row(
                      children: [
                        Expanded(
                          child: KioskTextField(
                            controller: _nameCtrl,
                            label: 'Visitor Name',
                            validator: (v) => (v == null || v.trim().isEmpty) ? 'Name required' : null,
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: KioskTextField(
                            controller: _phoneCtrl,
                            label: 'Mobile / WhatsApp',
                            keyboardType: TextInputType.phone,
                            validator: (v) => (v == null || v.trim().isEmpty) ? 'Phone required' : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    KioskTextField(
                      controller: _purposeCtrl,
                      label: 'Meeting Purpose / Agenda',
                      maxLines: 2,
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Purpose required' : null,
                    ),
                    const SizedBox(height: 28),

                    // Submit Button
                    KioskButton(
                      text: _isBooking ? 'Dispatching...' : 'Confirm Booking & Generate Gate Pass',
                      icon: Icons.check_circle_rounded,
                      color: const Color(0xFF10B981),
                      onPressed: _isBooking ? () {} : _handleBookMeeting,
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
