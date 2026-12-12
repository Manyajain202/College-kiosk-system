import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'config/college_constants.dart';
import 'screens/home_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
    DeviceOrientation.portraitUp,
  ]);
  runApp(const BMSCollegeKioskApp());
}

class BMSCollegeKioskApp extends StatelessWidget {
  const BMSCollegeKioskApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'BMS College Entrance Kiosk',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: CollegeConstants.primaryDark,
        primaryColor: CollegeConstants.accentBlue,
        colorScheme: const ColorScheme.dark(
          primary: CollegeConstants.accentBlue,
          secondary: CollegeConstants.accentIndigo,
          surface: CollegeConstants.cardDark,
        ),
        fontFamily: 'Roboto',
      ),
      home: const HomeScreen(),
    );
  }
}
