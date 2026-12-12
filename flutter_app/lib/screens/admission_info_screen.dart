import 'package:flutter/material.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';

class AdmissionInfoScreen extends StatelessWidget {
  const AdmissionInfoScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return KioskScaffold(
      title: 'Programs & Admission Inquiries',
      subtitle: 'Official courses, eligibility criteria and admission process',
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Banner
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF831843), Color(0xFFBE185D)],
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Admissions Open for Academic Year 2026 - 2027',
                    style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  SizedBox(height: 6),
                  Text(
                    'Affiliated to Bengaluru City University • Recognized by Govt. of Karnataka',
                    style: TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Programs Offered
            _programCard(
              title: 'Bachelor of Computer Applications (BCA)',
              duration: '3 Years (6 Semesters)',
              eligibility: 'Pass in 10+2 / Pre-University (PUC) with Mathematics / Computer Science / Statistics.',
              highlights: 'AI & Data Science Labs, Cloud Computing, Full Stack Web Development, Placement Support.',
              color: Colors.blueAccent,
            ),
            const SizedBox(height: 16),

            _programCard(
              title: 'Bachelor of Business Administration (BBA)',
              duration: '3 Years (6 Semesters)',
              eligibility: 'Pass in 10+2 / Pre-University (PUC) in any discipline with minimum 50% aggregate.',
              highlights: 'Corporate Internships, Entrepreneurship Cell, Finance & Digital Marketing Specializations.',
              color: Colors.indigoAccent,
            ),
            const SizedBox(height: 16),

            _programCard(
              title: 'Bachelor of Commerce (B.Com)',
              duration: '3 Years (6 Semesters)',
              eligibility: 'Pass in 10+2 / Pre-University (PUC) in Commerce or Science.',
              highlights: 'Advanced Accounting, Taxation, Tally ERP, CA/CS Foundation Coaching Support.',
              color: Colors.tealAccent,
            ),
          ],
        ),
      ),
    );
  }

  Widget _programCard({
    required String title,
    required String duration,
    required String eligibility,
    required String highlights,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0F1E36),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  duration,
                  style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            'Eligibility: $eligibility',
            style: const TextStyle(color: Colors.white70, fontSize: 12),
          ),
          const SizedBox(height: 6),
          Text(
            'Key Focus: $highlights',
            style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 12),
          ),
        ],
      ),
    );
  }
}
