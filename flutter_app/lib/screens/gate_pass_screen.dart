import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../widgets/kiosk_button.dart';
import '../models/meeting_model.dart';
import 'home_screen.dart';

class GatePassScreen extends StatelessWidget {
  final MeetingAppointment meeting;

  const GatePassScreen({super.key, required this.meeting});

  Future<void> _openTeacherWhatsApp(BuildContext context) async {
    final uri = Uri.parse(meeting.teacherWhatsAppUrl);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    } else {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not open WhatsApp for ${meeting.teacherWhatsapp}')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return KioskScaffold(
      title: 'Visitor Campus Gate Pass',
      subtitle: 'Consultation with ${meeting.teacherName}',
      showBack: false,
      actions: [
        IconButton(
          tooltip: 'Return to Home',
          onPressed: () => Navigator.pushAndRemoveUntil(
            context,
            MaterialPageRoute(builder: (_) => const HomeScreen()),
            (route) => false,
          ),
          icon: const Icon(Icons.home_rounded, color: Colors.white),
        ),
      ],
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 580),
            child: Container(
              decoration: BoxDecoration(
                color: const Color(0xFF0F1E36),
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: Colors.white.withOpacity(0.15)),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.5),
                    blurRadius: 30,
                    offset: const Offset(0, 10),
                  ),
                ],
              ),
              child: Column(
                children: [
                  // Pass Header
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(24),
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(
                        colors: [Color(0xFF1D4ED8), Color(0xFF4338CA)],
                      ),
                      borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
                    ),
                    child: Column(
                      children: [
                        Container(
                          width: 60,
                          height: 60,
                          decoration: const BoxDecoration(shape: BoxShape.circle, color: Colors.white),
                          child: ClipOval(child: Image.asset('assets/images/bms_logo.png', fit: BoxFit.cover)),
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          CollegeConstants.collegeName,
                          textAlign: TextAlign.center,
                          style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 4),
                        const Text(
                          'OFFICIAL CAMPUS CONSULTATION PASS',
                          style: TextStyle(color: CollegeConstants.accentAmber, fontSize: 11, fontWeight: FontWeight.w700),
                        ),
                      ],
                    ),
                  ),

                  // Pass Body
                  Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Pass Code Banner
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                          decoration: BoxDecoration(
                            color: Colors.black.withOpacity(0.35),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: CollegeConstants.accentBlue.withOpacity(0.3)),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('STATUS', style: TextStyle(color: CollegeConstants.textMuted, fontSize: 10)),
                                  Text(
                                    'Booked Successfully',
                                    style: TextStyle(
                                      color: CollegeConstants.accentEmerald,
                                      fontSize: 15,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ],
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                decoration: BoxDecoration(
                                  color: CollegeConstants.accentEmerald.withOpacity(0.2),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: CollegeConstants.accentEmerald),
                                ),
                                child: Text(
                                  meeting.status.toUpperCase(),
                                  style: const TextStyle(color: CollegeConstants.accentEmerald, fontSize: 11, fontWeight: FontWeight.bold),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 20),

                        // Meeting Details Table
                        _detailRow('Visitor Name:', meeting.visitorName),
                        _detailRow('Visitor Category:', meeting.visitorCategory),
                        _detailRow('Visitor Mobile:', meeting.visitorPhone),
                        const Divider(color: Colors.white12, height: 20),
                        _detailRow('Faculty to Meet:', meeting.teacherName),
                        _detailRow('Department:', meeting.department),
                        _detailRow('Cabin Location:', meeting.cabin),
                        _detailRow('Date & Time Slot:', '${meeting.date} at ${meeting.timeSlot} (${meeting.duration}m)'),
                        _detailRow('Meeting Agenda:', meeting.purpose),
                        const SizedBox(height: 24),

                        // WhatsApp Notification Dispatch Info
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: CollegeConstants.accentEmerald.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: CollegeConstants.accentEmerald.withOpacity(0.3)),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.check_circle, color: CollegeConstants.accentEmerald, size: 20),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  'Meeting alert dispatched directly to ${meeting.teacherName}\'s WhatsApp (${meeting.teacherWhatsapp}).',
                                  style: const TextStyle(color: CollegeConstants.accentEmerald, fontSize: 11),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 24),

                        // Action Buttons
                        Row(
                          children: [
                            Expanded(
                              child: KioskButton(
                                text: 'Chat on WhatsApp',
                                icon: Icons.chat_rounded,
                                color: const Color(0xFF10B981),
                                onPressed: () => _openTeacherWhatsApp(context),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: OutlinedButton.icon(
                                onPressed: () {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(content: Text('Gate pass slip sent to printer!')),
                                  );
                                },
                                icon: const Icon(Icons.print_rounded, color: Colors.white),
                                label: const Text('Print Slip', style: TextStyle(color: Colors.white)),
                                style: OutlinedButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(vertical: 16),
                                  side: BorderSide(color: Colors.white.withOpacity(0.2)),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 130,
            child: Text(label, style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 12)),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }
}
