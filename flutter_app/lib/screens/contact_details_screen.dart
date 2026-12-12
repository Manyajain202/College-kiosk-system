import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../models/facility_model.dart';
import '../services/api_service.dart';

class ContactDetailsScreen extends StatefulWidget {
  const ContactDetailsScreen({super.key});

  @override
  State<ContactDetailsScreen> createState() => _ContactDetailsScreenState();
}

class _ContactDetailsScreenState extends State<ContactDetailsScreen> {
  List<CampusFacility> _facilities = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadFacilities();
  }

  Future<void> _loadFacilities() async {
    setState(() => _isLoading = true);
    final list = await ApiService.getCampusFacilities();
    if (!mounted) return;
    setState(() {
      _facilities = list;
      _isLoading = false;
    });
  }

  Future<void> _launchWebsite() async {
    final uri = Uri.parse(CollegeConstants.collegeWebsiteUrl);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    return KioskScaffold(
      title: 'Contact Details & Campus Facilities',
      subtitle: 'Official college phone, emails, staff rooms & computer labs',
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Top College Central Contact Card
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF0F1E36), Color(0xFF1E293B)],
                ),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: Colors.white.withOpacity(0.12)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    CollegeConstants.collegeName,
                    style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),
                  _contactLine(Icons.location_on_outlined, CollegeConstants.collegeAddress),
                  const SizedBox(height: 8),
                  _contactLine(Icons.phone_outlined, 'Reception / Main Office: ${CollegeConstants.collegePhone}'),
                  const SizedBox(height: 8),
                  _contactLine(Icons.email_outlined, 'Official Email: ${CollegeConstants.collegeEmail}'),
                  const SizedBox(height: 8),
                  InkWell(
                    onTap: _launchWebsite,
                    child: _contactLine(
                      Icons.language_outlined,
                      'Website: ${CollegeConstants.collegeWebsite} (Tap to visit)',
                      isLink: true,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 28),

            // Dynamic Staff Rooms & Computer Labs Section
            const Text(
              'Dynamic Campus Facilities (Staff Rooms & Computer Labs)',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 4),
            const Text(
              'Direct locations and extensions (Dynamically configurable in Admin Dashboard)',
              style: TextStyle(color: CollegeConstants.textMuted, fontSize: 12),
            ),
            const SizedBox(height: 16),

            if (_isLoading)
              const Center(child: CircularProgressIndicator())
            else
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 16,
                  mainAxisSpacing: 16,
                  childAspectRatio: 1.9,
                ),
                itemCount: _facilities.length,
                itemBuilder: (context, index) {
                  final fac = _facilities[index];
                  final isLab = fac.category.toLowerCase().contains('lab');

                  return Container(
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0B192E),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: isLab ? Colors.blue.withOpacity(0.3) : CollegeConstants.accentEmerald.withOpacity(0.3),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                fac.name,
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 14,
                                  fontWeight: FontWeight.bold,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(
                                color: isLab ? Colors.blue.withOpacity(0.2) : CollegeConstants.accentEmerald.withOpacity(0.2),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                fac.room,
                                style: TextStyle(
                                  color: isLab ? Colors.blueAccent : CollegeConstants.accentEmerald,
                                  fontSize: 11,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ],
                        ),
                        Text(
                          '${fac.floor} • ${fac.wing}',
                          style: const TextStyle(color: CollegeConstants.accentAmber, fontSize: 12),
                        ),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'In-Charge: ${fac.inCharge}',
                              style: const TextStyle(color: Colors.white70, fontSize: 11),
                            ),
                            Text(
                              fac.contactPhone,
                              style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 11),
                            ),
                          ],
                        ),
                      ],
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _contactLine(IconData icon, String text, {bool isLink = false}) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: isLink ? CollegeConstants.accentBlue : Colors.white70, size: 16),
        const SizedBox(width: 10),
        Expanded(
          child: Text(
            text,
            style: TextStyle(
              color: isLink ? CollegeConstants.accentBlue : Colors.white70,
              fontSize: 13,
              decoration: isLink ? TextDecoration.underline : TextDecoration.none,
            ),
          ),
        ),
      ],
    );
  }
}
