import 'package:flutter/material.dart';
import 'visitor_checkin_screen.dart';
import 'admission_info_screen.dart';
import 'admin_login_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF030712),
      body: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              Color(0xFF030712),
              Color(0xFF0B132B),
              Color(0xFF030712),
            ],
          ),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1000),
                child: Column(
                  children: [
                    // Top College Emblem
                    Container(
                      width: 130,
                      height: 130,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: const Color(0xFF030712),
                        border: Border.all(color: const Color(0xFF3B82F6), width: 3),
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFF3B82F6).withOpacity(0.35),
                            blurRadius: 32,
                            spreadRadius: 2,
                          ),
                        ],
                      ),
                      child: ClipOval(
                        child: Image.asset(
                          'assets/images/bms_logo.png',
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => const Icon(
                            Icons.school_rounded,
                            size: 64,
                            color: Colors.blueAccent,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),

                    // College Name Title
                    const Text(
                      'Welcome to BMS COLLEGE OF COMMERCE AND MANAGEMENT',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 26,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 0.5,
                      ),
                    ),
                    const SizedBox(height: 10),

                    // Consultation Hours Ribbon
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(
                        color: const Color(0xFF0F172A).withOpacity(0.8),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFF1E293B)),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.schedule, color: Color(0xFF60A5FA), size: 16),
                          SizedBox(width: 8),
                          Text(
                            'Campus Visiting & Consultation Hours: 10:00 AM – 04:30 PM',
                            style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 13),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 32),

                    // The 3 Core Creative Action Cards
                    LayoutBuilder(
                      builder: (context, constraints) {
                        final isWide = constraints.maxWidth > 700;
                        final cards = [
                          _buildCard(
                            context: context,
                            title: 'How Can We Help You?',
                            badge: 'PRIMARY VISITOR FLOW',
                            badgeColor: const Color(0xFFFBBF24),
                            badgeBg: const Color(0xFF78350F).withOpacity(0.5),
                            description:
                                'Tap here to enter your details and access meeting booking, faculty directory, contact desk & campus inquiries.',
                            icon: Icons.help_outline_rounded,
                            iconColor: const Color(0xFFFBBF24),
                            isPrimary: true,
                            actionText: 'Tap to Begin Check-in',
                            onTap: () => Navigator.push(
                              context,
                              MaterialPageRoute(builder: (_) => const VisitorCheckInScreen()),
                            ),
                          ),
                          _buildCard(
                            context: context,
                            title: 'Information',
                            badge: 'CAMPUS OVERVIEW',
                            badgeColor: const Color(0xFF60A5FA),
                            badgeBg: const Color(0xFF1E3A8A).withOpacity(0.5),
                            description:
                                'Explore college accreditations, digital campus map, academic calendar, library timings, and history.',
                            icon: Icons.info_outline_rounded,
                            iconColor: const Color(0xFF60A5FA),
                            isPrimary: false,
                            actionText: 'View Campus Guide',
                            onTap: () => Navigator.push(
                              context,
                              MaterialPageRoute(builder: (_) => const AdmissionInfoScreen()),
                            ),
                          ),
                          _buildCard(
                            context: context,
                            title: 'Admin Login',
                            badge: 'STAFF & MANAGEMENT',
                            badgeColor: const Color(0xFF818CF8),
                            badgeBg: const Color(0xFF312E81).withOpacity(0.5),
                            description:
                                'Secure entrance for administrators to alter timetables, add/remove faculty, manage availability, and review appointments.',
                            icon: Icons.shield_outlined,
                            iconColor: const Color(0xFF818CF8),
                            isPrimary: false,
                            actionText: 'Staff Portal Access',
                            onTap: () => Navigator.push(
                              context,
                              MaterialPageRoute(builder: (_) => const AdminLoginScreen()),
                            ),
                          ),
                        ];

                        if (isWide) {
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: cards.map((c) => Expanded(child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 8),
                              child: c,
                            ))).toList(),
                          );
                        } else {
                          return Column(
                            children: cards.map((c) => Padding(
                              padding: const EdgeInsets.only(bottom: 16),
                              child: c,
                            )).toList(),
                          );
                        }
                      },
                    ),

                    const SizedBox(height: 36),

                    // Bottom Campus Quick Metrics Banner
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 20),
                      decoration: BoxDecoration(
                        color: const Color(0xFF030712).withOpacity(0.7),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: const Color(0xFF1E293B)),
                      ),
                      child: const Row(
                        children: [
                          Expanded(child: _MetricTile(value: '180+', label: 'Distinguished Faculty', color: Color(0xFF60A5FA))),
                          Expanded(child: _MetricTile(value: '7', label: 'Academic Departments', color: Color(0xFF818CF8))),
                          Expanded(child: _MetricTile(value: '15 / 30m', label: 'Touch Slot Interval', color: Color(0xFFFBBF24))),
                          Expanded(child: _MetricTile(value: 'Instant', label: 'WhatsApp & Gmail Alert', color: Color(0xFF34D399))),
                        ],
                      ),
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

  Widget _buildCard({
    required BuildContext context,
    required String title,
    required String badge,
    required Color badgeColor,
    required Color badgeBg,
    required String description,
    required IconData icon,
    required Color iconColor,
    required bool isPrimary,
    required String actionText,
    required VoidCallback onTap,
  }) {
    return Container(
      decoration: BoxDecoration(
        gradient: isPrimary
            ? const LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [Color(0xFF2563EB), Color(0xFF4F46E5), Color(0xFF1E40AF)],
              )
            : null,
        color: isPrimary ? null : const Color(0xFF0F172A).withOpacity(0.9),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(
          color: isPrimary ? const Color(0xFF60A5FA).withOpacity(0.5) : const Color(0xFF334155),
          width: 1.5,
        ),
        boxShadow: [
          BoxShadow(
            color: isPrimary ? const Color(0xFF2563EB).withOpacity(0.35) : Colors.black.withOpacity(0.4),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(24),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 50,
                      height: 50,
                      decoration: BoxDecoration(
                        color: isPrimary ? Colors.white.withOpacity(0.2) : iconColor.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: isPrimary ? Colors.white.withOpacity(0.3) : iconColor.withOpacity(0.3),
                        ),
                      ),
                      child: Icon(icon, color: isPrimary ? const Color(0xFFFBBF24) : iconColor, size: 28),
                    ),
                    const SizedBox(height: 14),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: badgeBg,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        badge,
                        style: TextStyle(
                          color: badgeColor,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 0.8,
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      title,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 0.3,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      description,
                      style: TextStyle(
                        color: isPrimary ? const Color(0xFFE0E7FF) : const Color(0xFF94A3B8),
                        fontSize: 12,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      actionText,
                      style: TextStyle(
                        color: isPrimary ? const Color(0xFFFBBF24) : iconColor,
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    Icon(
                      Icons.arrow_forward_rounded,
                      size: 16,
                      color: isPrimary ? Colors.white : iconColor,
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

class _MetricTile extends StatelessWidget {
  final String value;
  final String label;
  final Color color;

  const _MetricTile({required this.value, required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          value,
          style: TextStyle(
            color: color,
            fontSize: 20,
            fontWeight: FontWeight.bold,
            fontFamily: 'monospace',
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          textAlign: TextAlign.center,
          style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 11),
        ),
      ],
    );
  }
}
