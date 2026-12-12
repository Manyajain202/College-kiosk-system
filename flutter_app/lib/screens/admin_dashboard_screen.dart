import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../widgets/kiosk_text_field.dart';
import '../models/faculty_model.dart';
import '../models/facility_model.dart';
import '../models/meeting_model.dart';
import '../services/api_service.dart';
import 'home_screen.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  List<FacultyMember> _facultyList = [];
  List<CampusFacility> _facilities = [];
  List<MeetingAppointment> _meetings = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadDashboardData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadDashboardData() async {
    setState(() => _isLoading = true);
    final results = await Future.wait([
      ApiService.getFacultyList(),
      ApiService.getCampusFacilities(),
      ApiService.getMeetings(),
    ]);

    if (!mounted) return;
    setState(() {
      _facultyList = results[0] as List<FacultyMember>;
      _facilities = results[1] as List<CampusFacility>;
      _meetings = results[2] as List<MeetingAppointment>;
      _isLoading = false;
    });
  }

  // --- EDIT FACULTY DIALOG ---
  Future<void> _editFacultyDialog(FacultyMember f) async {
    final nameCtrl = TextEditingController(text: f.name);
    final emailCtrl = TextEditingController(text: f.email);
    final phoneCtrl = TextEditingController(text: f.phone);
    final cabinCtrl = TextEditingController(text: f.cabin);
    final floorCtrl = TextEditingController(text: f.floor);
    final roomCtrl = TextEditingController(text: f.room);
    String dept = f.department;
    String designation = f.designation;

    final updated = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          backgroundColor: const Color(0xFF0F1E36),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          title: Text('Alter Faculty Details: ${f.name}', style: const TextStyle(color: Colors.white, fontSize: 16)),
          content: SizedBox(
            width: 500,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  KioskTextField(controller: nameCtrl, label: 'Full Name'),
                  const SizedBox(height: 12),
                  KioskTextField(controller: phoneCtrl, label: 'Phone / WhatsApp Number'),
                  const SizedBox(height: 12),
                  KioskTextField(controller: emailCtrl, label: 'Email ID'),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(child: KioskTextField(controller: floorCtrl, label: 'Floor (e.g. 3rd Floor)')),
                      const SizedBox(width: 10),
                      Expanded(child: KioskTextField(controller: roomCtrl, label: 'Room (e.g. Room 303)')),
                    ],
                  ),
                  const SizedBox(height: 12),
                  KioskTextField(controller: cabinCtrl, label: 'Full Cabin Description'),
                  const SizedBox(height: 16),

                  // Designation selector (strictly HOD or Assistant Professor or Principal)
                  Row(
                    children: ['Principal', 'HOD', 'Assistant Professor'].map((d) {
                      final isSel = designation == d;
                      return Expanded(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 4),
                          child: InkWell(
                            onTap: () => setDialogState(() => designation = d),
                            child: Container(
                              padding: const EdgeInsets.symmetric(vertical: 8),
                              decoration: BoxDecoration(
                                color: isSel ? CollegeConstants.accentBlue : Colors.white10,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Text(
                                d,
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  color: isSel ? Colors.black : Colors.white70,
                                  fontSize: 11,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx, false),
              child: const Text('Cancel', style: TextStyle(color: Colors.white70)),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: CollegeConstants.accentBlue),
              onPressed: () => Navigator.pop(ctx, true),
              child: const Text('Save Changes', style: TextStyle(color: Colors.black, fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );

    if (updated == true) {
      final updatedData = {
        'name': nameCtrl.text.trim(),
        'email': emailCtrl.text.trim(),
        'phone': phoneCtrl.text.trim(),
        'whatsapp': phoneCtrl.text.trim(),
        'cabin': cabinCtrl.text.trim(),
        'floor': floorCtrl.text.trim(),
        'room': roomCtrl.text.trim(),
        'department': dept,
        'designation': designation,
      };

      await ApiService.updateFaculty(f.id, updatedData);
      setState(() {
        final index = _facultyList.indexWhere((item) => item.id == f.id);
        if (index != -1) {
          _facultyList[index] = f.copyWith(
            name: nameCtrl.text.trim(),
            email: emailCtrl.text.trim(),
            phone: phoneCtrl.text.trim(),
            whatsapp: phoneCtrl.text.trim(),
            cabin: cabinCtrl.text.trim(),
            floor: floorCtrl.text.trim(),
            room: roomCtrl.text.trim(),
            department: dept,
            designation: designation,
          );
        }
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Updated details for ${nameCtrl.text.trim()} successfully!')),
        );
      }
    }
  }

  // --- EDIT FACILITY (STAFF ROOM OR LAB) DIALOG ---
  Future<void> _editFacilityDialog(CampusFacility fac) async {
    final nameCtrl = TextEditingController(text: fac.name);
    final roomCtrl = TextEditingController(text: fac.room);
    final floorCtrl = TextEditingController(text: fac.floor);
    final wingCtrl = TextEditingController(text: fac.wing);
    final inChargeCtrl = TextEditingController(text: fac.inCharge);
    final phoneCtrl = TextEditingController(text: fac.contactPhone);

    final updated = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F1E36),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: Text('Alter Facility: ${fac.name}', style: const TextStyle(color: Colors.white, fontSize: 16)),
        content: SizedBox(
          width: 500,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                KioskTextField(controller: nameCtrl, label: 'Facility Name'),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(child: KioskTextField(controller: roomCtrl, label: 'Room / Lab No')),
                    const SizedBox(width: 10),
                    Expanded(child: KioskTextField(controller: floorCtrl, label: 'Floor (e.g. 3rd Floor)')),
                  ],
                ),
                const SizedBox(height: 12),
                KioskTextField(controller: wingCtrl, label: 'Campus Wing / Block'),
                const SizedBox(height: 12),
                KioskTextField(controller: inChargeCtrl, label: 'Faculty / Staff In-Charge'),
                const SizedBox(height: 12),
                KioskTextField(controller: phoneCtrl, label: 'Direct Extension / Phone'),
              ],
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel', style: TextStyle(color: Colors.white70)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: CollegeConstants.accentEmerald),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Save Facility', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );

    if (updated == true) {
      final updatedData = {
        'name': nameCtrl.text.trim(),
        'room': roomCtrl.text.trim(),
        'floor': floorCtrl.text.trim(),
        'wing': wingCtrl.text.trim(),
        'inCharge': inChargeCtrl.text.trim(),
        'contactPhone': phoneCtrl.text.trim(),
      };

      await ApiService.updateCampusFacility(fac.id, updatedData);
      setState(() {
        final index = _facilities.indexWhere((item) => item.id == fac.id);
        if (index != -1) {
          _facilities[index] = fac.copyWith(
            name: nameCtrl.text.trim(),
            room: roomCtrl.text.trim(),
            floor: floorCtrl.text.trim(),
            wing: wingCtrl.text.trim(),
            inCharge: inChargeCtrl.text.trim(),
            contactPhone: phoneCtrl.text.trim(),
          );
        }
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Updated facility location for ${nameCtrl.text.trim()}!')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return KioskScaffold(
      title: 'Administrator Control Dashboard',
      subtitle: 'Dynamic faculty updates, staff rooms, labs & timetable controls',
      actions: [
        IconButton(
          tooltip: 'Logout',
          onPressed: () {
            ApiService.adminLogout();
            Navigator.pushAndRemoveUntil(
              context,
              MaterialPageRoute(builder: (_) => const HomeScreen()),
              (route) => false,
            );
          },
          icon: const Icon(Icons.logout_rounded, color: CollegeConstants.accentRose),
        ),
      ],
      child: Column(
        children: [
          // Tab Header Bar
          Container(
            color: Colors.black.withOpacity(0.25),
            child: TabBar(
              controller: _tabController,
              indicatorColor: CollegeConstants.accentBlue,
              labelColor: CollegeConstants.accentBlue,
              unselectedLabelColor: Colors.white70,
              tabs: const [
                Tab(icon: Icon(Icons.people_outline), text: 'Faculty Manager'),
                Tab(icon: Icon(Icons.meeting_room_outlined), text: 'Staff Rooms & Labs'),
                Tab(icon: Icon(Icons.calendar_today_outlined), text: 'Timetables'),
                Tab(icon: Icon(Icons.book_online_outlined), text: 'Appointments'),
              ],
            ),
          ),

          // Tab Views
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : TabBarView(
                    controller: _tabController,
                    children: [
                      // TAB 1: FACULTY MANAGER
                      _buildFacultyManagerTab(),

                      // TAB 2: STAFF ROOMS & COMPUTER LABS
                      _buildFacilitiesManagerTab(),

                      // TAB 3: TIMETABLES
                      _buildTimetableTab(),

                      // TAB 4: APPOINTMENTS & MEETINGS
                      _buildAppointmentsTab(),
                    ],
                  ),
          ),
        ],
      ),
    );
  }

  // --- TAB 1 BUILDER: FACULTY ---
  Widget _buildFacultyManagerTab() {
    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: _facultyList.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final f = _facultyList[index];
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF0F1E36),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.white.withOpacity(0.08)),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          f.name,
                          style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.blue.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            f.designation,
                            style: const TextStyle(color: CollegeConstants.accentBlue, fontSize: 10, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${f.department} • Cabin: ${f.cabin}',
                      style: const TextStyle(color: Colors.white70, fontSize: 12),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Phone: ${f.phone} | Email: ${f.email}',
                      style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 11),
                    ),
                  ],
                ),
              ),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF2563EB),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                onPressed: () => _editFacultyDialog(f),
                icon: const Icon(Icons.edit, color: Colors.white, size: 16),
                label: const Text('Alter Info', style: TextStyle(color: Colors.white, fontSize: 12)),
              ),
            ],
          ),
        );
      },
    );
  }

  // --- TAB 2 BUILDER: STAFF ROOMS & LABS ---
  Widget _buildFacilitiesManagerTab() {
    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: _facilities.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final fac = _facilities[index];
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF0F1E36),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.white.withOpacity(0.08)),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      fac.name,
                      style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Room: ${fac.room} • ${fac.floor} (${fac.wing})',
                      style: const TextStyle(color: CollegeConstants.accentAmber, fontSize: 12),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'In-Charge: ${fac.inCharge} • Direct: ${fac.contactPhone}',
                      style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 11),
                    ),
                  ],
                ),
              ),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF059669),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                onPressed: () => _editFacilityDialog(fac),
                icon: const Icon(Icons.edit_location_alt, color: Colors.white, size: 16),
                label: const Text('Alter Location', style: TextStyle(color: Colors.white, fontSize: 12)),
              ),
            ],
          ),
        );
      },
    );
  }

  // --- TAB 3 BUILDER: TIMETABLES ---
  Widget _buildTimetableTab() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.event_note, color: CollegeConstants.accentBlue, size: 54),
            const SizedBox(height: 16),
            const Text(
              'Dynamic Timetable Slot Scheduling Active',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            const Text(
              'Faculty timetable periods synchronize automatically with the MongoDB database.\nSelect a faculty member from Tab 1 to alter period slots.',
              textAlign: TextAlign.center,
              style: TextStyle(color: CollegeConstants.textMuted, fontSize: 13),
            ),
          ],
        ),
      ),
    );
  }

  // --- TAB 4 BUILDER: APPOINTMENTS ---
  Widget _buildAppointmentsTab() {
    if (_meetings.isEmpty) {
      return const Center(
        child: Text(
          'No visitor meeting appointments booked yet.',
          style: TextStyle(color: CollegeConstants.textMuted),
        ),
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.all(20),
      itemCount: _meetings.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final m = _meetings[index];
        final isAccepted = m.status == 'accepted';

        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF0F1E36),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.white.withOpacity(0.08)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '${m.visitorName} ➜ ${m.teacherName}',
                    style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: isAccepted ? CollegeConstants.accentEmerald.withOpacity(0.2) : Colors.amber.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      m.status.toUpperCase(),
                      style: TextStyle(
                        color: isAccepted ? CollegeConstants.accentEmerald : Colors.amberAccent,
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                'Slot: ${m.timeSlot} on ${m.date} • Pass: ${m.passCode}',
                style: const TextStyle(color: CollegeConstants.accentBlue, fontSize: 12),
              ),
              Text(
                'Purpose: ${m.purpose}',
                style: const TextStyle(color: Colors.white70, fontSize: 11),
              ),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(side: const BorderSide(color: CollegeConstants.accentEmerald)),
                    onPressed: () async {
                      final uri = Uri.parse(m.teacherWhatsAppUrl);
                      if (await canLaunchUrl(uri)) {
                        await launchUrl(uri, mode: LaunchMode.externalApplication);
                      }
                    },
                    icon: const Icon(Icons.chat, color: CollegeConstants.accentEmerald, size: 14),
                    label: const Text('Direct WhatsApp', style: TextStyle(color: CollegeConstants.accentEmerald, fontSize: 11)),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}
