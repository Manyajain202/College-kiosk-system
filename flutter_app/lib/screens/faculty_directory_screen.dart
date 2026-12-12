import 'package:flutter/material.dart';
import '../config/college_constants.dart';
import '../widgets/kiosk_scaffold.dart';
import '../models/faculty_model.dart';
import '../services/api_service.dart';

class FacultyDirectoryScreen extends StatefulWidget {
  const FacultyDirectoryScreen({super.key});

  @override
  State<FacultyDirectoryScreen> createState() => _FacultyDirectoryScreenState();
}

class _FacultyDirectoryScreenState extends State<FacultyDirectoryScreen> {
  List<FacultyMember> _facultyList = [];
  bool _isLoading = true;
  String _selectedDept = 'All Departments';
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _loadFaculty();
  }

  Future<void> _loadFaculty() async {
    setState(() => _isLoading = true);
    final list = await ApiService.getFacultyList();
    if (!mounted) return;
    setState(() {
      _facultyList = list;
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _facultyList.where((f) {
      final matchesDept = _selectedDept == 'All Departments' || f.department == _selectedDept;
      final matchesSearch = _searchQuery.isEmpty ||
          f.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          f.cabin.toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesDept && matchesSearch;
    }).toList();

    return KioskScaffold(
      title: 'Faculty & Department Directory',
      subtitle: 'Official cabin locations, designations and contact details',
      child: Column(
        children: [
          // Filter Bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            color: Colors.black.withOpacity(0.2),
            child: Row(
              children: [
                // Department filter dropdown
                Expanded(
                  child: DropdownButtonFormField<String>(
                    value: _selectedDept,
                    dropdownColor: const Color(0xFF1E293B),
                    style: const TextStyle(color: Colors.white, fontSize: 13),
                    decoration: InputDecoration(
                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      filled: true,
                      fillColor: Colors.white.withOpacity(0.05),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    items: ['All Departments', ...CollegeConstants.departments].map((dept) {
                      return DropdownMenuItem(value: dept, child: Text(dept));
                    }).toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _selectedDept = v);
                    },
                  ),
                ),
                const SizedBox(width: 14),

                // Search input
                Expanded(
                  child: TextField(
                    onChanged: (v) => setState(() => _searchQuery = v),
                    style: const TextStyle(color: Colors.white, fontSize: 13),
                    decoration: InputDecoration(
                      hintText: 'Search faculty or room...',
                      hintStyle: const TextStyle(color: CollegeConstants.textMuted, fontSize: 12),
                      prefixIcon: const Icon(Icons.search, color: CollegeConstants.accentBlue, size: 18),
                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      filled: true,
                      fillColor: Colors.white.withOpacity(0.05),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Faculty Grid
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : filtered.isEmpty
                    ? const Center(
                        child: Text(
                          'No faculty found matching the criteria.',
                          style: TextStyle(color: CollegeConstants.textMuted),
                        ),
                      )
                    : GridView.builder(
                        padding: const EdgeInsets.all(20),
                        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: 2,
                          crossAxisSpacing: 16,
                          mainAxisSpacing: 16,
                          childAspectRatio: 1.85,
                        ),
                        itemCount: filtered.length,
                        itemBuilder: (context, index) {
                          final f = filtered[index];
                          final isHod = f.designation.toLowerCase().contains('hod');
                          final isPrincipal = f.designation.toLowerCase().contains('principal');

                          return Container(
                            padding: const EdgeInsets.all(18),
                            decoration: BoxDecoration(
                              color: const Color(0xFF0F1E36),
                              borderRadius: BorderRadius.circular(20),
                              border: Border.all(
                                color: isPrincipal
                                    ? Colors.amber.withOpacity(0.4)
                                    : isHod
                                        ? CollegeConstants.accentEmerald.withOpacity(0.4)
                                        : Colors.white.withOpacity(0.1),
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
                                        f.name,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 16,
                                          fontWeight: FontWeight.bold,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                      decoration: BoxDecoration(
                                        color: isPrincipal
                                            ? Colors.amber.withOpacity(0.2)
                                            : isHod
                                                ? CollegeConstants.accentEmerald.withOpacity(0.2)
                                                : Colors.blue.withOpacity(0.2),
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Text(
                                        f.designation,
                                        style: TextStyle(
                                          color: isPrincipal
                                              ? Colors.amberAccent
                                              : isHod
                                                  ? CollegeConstants.accentEmerald
                                                  : CollegeConstants.accentBlue,
                                          fontSize: 11,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                Text(
                                  f.department,
                                  style: const TextStyle(color: CollegeConstants.accentBlue, fontSize: 12),
                                ),
                                const Divider(color: Colors.white10, height: 12),
                                Row(
                                  children: [
                                    const Icon(Icons.location_on_outlined, color: Colors.amberAccent, size: 14),
                                    const SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        f.cabin,
                                        style: const TextStyle(color: Colors.white70, fontSize: 11),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ),
                                  ],
                                ),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Row(
                                      children: [
                                        const Icon(Icons.phone_outlined, color: CollegeConstants.accentEmerald, size: 14),
                                        const SizedBox(width: 6),
                                        Text(
                                          f.phone,
                                          style: const TextStyle(color: Colors.white70, fontSize: 11),
                                        ),
                                      ],
                                    ),
                                    Text(
                                      f.email,
                                      style: const TextStyle(color: CollegeConstants.textMuted, fontSize: 11),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
