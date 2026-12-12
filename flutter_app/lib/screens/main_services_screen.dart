import 'package:flutter/material.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../widgets/service_card.dart';
import 'book_meeting_screen.dart';
import 'faculty_directory_screen.dart';
import 'contact_details_screen.dart';
import 'admission_info_screen.dart';

class MainServicesScreen extends StatelessWidget {
  final String visitorName;
  final String visitorPhone;
  final String visitorCategory;
  final String initialPurpose;

  const MainServicesScreen({
    super.key,
    required this.visitorName,
    required this.visitorPhone,
    required this.visitorCategory,
    required this.initialPurpose,
  });

  @override
  Widget build(BuildContext context) {
    return KioskScaffold(
      title: 'BMSCCM Services Hub',
      subtitle: 'Welcome, $visitorName ($visitorCategory)',
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 28),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 820),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top greeting card
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.05),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: Colors.white.withOpacity(0.08)),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: CollegeConstants.accentBlue.withOpacity(0.15),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.person, color: CollegeConstants.accentBlue, size: 24),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Checked in as $visitorName',
                              style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              'Category: $visitorCategory • Mobile: $visitorPhone',
                              style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 12),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 24),

                const Text(
                  'Select a Module to Proceed',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 16),

                // 2x2 Grid of the 4 Core Modules
                GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisCount: 2,
                  crossAxisSpacing: 16,
                  mainAxisSpacing: 16,
                  childAspectRatio: 1.35,
                  children: [
                    // Module 1: Book a Meeting
                    ServiceCard(
                      title: 'Book a Meeting',
                      subtitle: 'Schedule an appointment with Faculty & HODs with timetable availability check',
                      icon: Icons.calendar_month_rounded,
                      gradient: const LinearGradient(
                        colors: [Color(0xFF1E3A8A), Color(0xFF2563EB)],
                      ),
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => BookMeetingScreen(
                            visitorName: visitorName,
                            visitorPhone: visitorPhone,
                            visitorCategory: visitorCategory,
                            initialPurpose: initialPurpose,
                          ),
                        ),
                      ),
                    ),

                    // Module 2: Administration and Faculty
                    ServiceCard(
                      title: 'Administration & Faculty',
                      subtitle: 'Directory of Principal, HODs, Assistant Professors & Staff Room locations',
                      icon: Icons.school_rounded,
                      gradient: const LinearGradient(
                        colors: [Color(0xFF4C1D95), Color(0xFF7C3AED)],
                      ),
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(builder: (_) => const FacultyDirectoryScreen()),
                      ),
                    ),

                    // Module 3: Contact Details
                    ServiceCard(
                      title: 'Contact Details',
                      subtitle: 'Campus address, phone lines, 3rd floor staff room & computer labs 305 & 306',
                      icon: Icons.contact_phone_rounded,
                      gradient: const LinearGradient(
                        colors: [Color(0xFF065F46), Color(0xFF059669)],
                      ),
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(builder: (_) => const ContactDetailsScreen()),
                      ),
                    ),

                    // Module 4: Inquiries
                    ServiceCard(
                      title: 'Inquiries & Admissions',
                      subtitle: 'BMSCCM academic programs, eligibility, fee structure & admission desk',
                      icon: Icons.help_outline_rounded,
                      gradient: const LinearGradient(
                        colors: [Color(0xFF831843), Color(0xFFDB2777)],
                      ),
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(builder: (_) => const AdmissionInfoScreen()),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
