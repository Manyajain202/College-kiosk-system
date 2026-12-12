import 'package:flutter/material.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../widgets/kiosk_text_field.dart';
import '../widgets/kiosk_button.dart';
import '../services/api_service.dart';
import 'main_services_screen.dart';

class VisitorCheckInScreen extends StatefulWidget {
  const VisitorCheckInScreen({super.key});

  @override
  State<VisitorCheckInScreen> createState() => _VisitorCheckInScreenState();
}

class _VisitorCheckInScreenState extends State<VisitorCheckInScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _purposeController = TextEditingController();
  String _selectedCategory = 'Parents'; // Strictly 'Parents', 'Guest', 'Student'
  final bool _isSubmitting = false;

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _purposeController.dispose();
    super.dispose();
  }

  Future<void> _handleSubmit() async {
    if (!_formKey.currentState!.validate()) return;

    final name = _nameController.text.trim();
    final mobile = _phoneController.text.trim();
    final purpose = _purposeController.text.trim();
    final category = _selectedCategory;

    // Fire API call asynchronously to database so UI transitions instantly
    ApiService.saveVisitor(
      name: name,
      mobile: mobile,
      category: category,
      purpose: purpose,
    );

    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => MainServicesScreen(
          visitorName: name,
          visitorPhone: mobile,
          visitorCategory: category,
          initialPurpose: purpose,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return KioskScaffold(
      title: 'Visitor Check-In',
      subtitle: 'Please register your details to access college kiosk modules',
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 28),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 580),
            child: Container(
              padding: const EdgeInsets.all(28),
              decoration: BoxDecoration(
                color: const Color(0xFF0D1B2E),
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: Colors.white.withOpacity(0.1)),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.4),
                    blurRadius: 24,
                    offset: const Offset(0, 10),
                  ),
                ],
              ),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Welcome to BMSCCM Campus',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Select your category and enter contact details to proceed.',
                      style: TextStyle(color: CollegeConstants.textMuted, fontSize: 13),
                    ),
                    const SizedBox(height: 24),

                    // Visitor Category Selector (strictly Parents, Guest, Student)
                    const Text(
                      'I am visiting as:',
                      style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 13, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: CollegeConstants.visitorCategories.map((cat) {
                        final isSelected = _selectedCategory == cat;
                        return Expanded(
                          child: Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                            child: InkWell(
                              borderRadius: BorderRadius.circular(14),
                              onTap: () => setState(() => _selectedCategory = cat),
                              child: Container(
                                padding: const EdgeInsets.symmetric(vertical: 12),
                                decoration: BoxDecoration(
                                  color: isSelected
                                      ? CollegeConstants.accentBlue.withOpacity(0.2)
                                      : Colors.white.withOpacity(0.05),
                                  borderRadius: BorderRadius.circular(14),
                                  border: Border.all(
                                    color: isSelected ? CollegeConstants.accentBlue : Colors.white.withOpacity(0.1),
                                    width: isSelected ? 1.5 : 1,
                                  ),
                                ),
                                child: Text(
                                  cat,
                                  textAlign: TextAlign.center,
                                  style: TextStyle(
                                    color: isSelected ? Colors.white : Colors.white70,
                                    fontSize: 13,
                                    fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 20),

                    // Full Name
                    KioskTextField(
                      controller: _nameController,
                      label: 'Full Name',
                      hint: 'e.g. Ramesh Kumar',
                      icon: Icons.person_outline,
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Please enter your name' : null,
                    ),
                    const SizedBox(height: 16),

                    // Mobile Number
                    KioskTextField(
                      controller: _phoneController,
                      label: 'Mobile / WhatsApp Number',
                      hint: 'e.g. +91 98765 43210',
                      icon: Icons.phone_android_outlined,
                      keyboardType: TextInputType.phone,
                      validator: (v) => (v == null || v.trim().length < 8) ? 'Please enter a valid mobile number' : null,
                    ),
                    const SizedBox(height: 16),

                    // Purpose of Visit
                    KioskTextField(
                      controller: _purposeController,
                      label: 'Purpose of Meeting / Inquiry',
                      hint: 'e.g. Consultation regarding BCA performance & attendance',
                      icon: Icons.edit_note_outlined,
                      maxLines: 2,
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Please enter the purpose of visit' : null,
                    ),
                    const SizedBox(height: 26),

                    // Continue Button
                    KioskButton(
                      text: _isSubmitting ? 'Registering...' : 'Continue to Campus Modules',
                      icon: Icons.arrow_forward_rounded,
                      onPressed: _isSubmitting ? () {} : _handleSubmit,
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
