# BMS College of Commerce & Management (BMSCCM) Smart Kiosk

Welcome to the BMSCCM Entrance Kiosk and Intelligent Campus Directory system.

## How to Run in VS Code

### Option 1: Run the Web Kiosk (The Main Amazing UI)
1. Open this \msccm_kiosk\ folder in **VS Code** (**File -> Open Folder...**).
2. Open the integrated terminal (\Ctrl + \\\).
3. Run:
   \\\ash
   npm install
   npm run dev
   \\\
4. Open the displayed local URL in your browser (e.g., \http://localhost:5173\ or \http://localhost:3000\).
   *(Or simply double-click \START_KIOSK_VS_CODE.bat\)*

### Option 2: Run the Backend Node.js API Server
1. In terminal:
   \\\ash
   cd backend
   npm install
   npm start
   \\\
   *(Or double-click \START_BACKEND.bat\)*
   The API will start at \http://localhost:5000/api\

### Option 3: Run the Flutter App
1. In terminal:
   \\\ash
   cd flutter_app
   flutter pub get
   flutter run -d chrome
   \\\
   *(Or double-click \START_FLUTTER.bat\)*

---
## Project Structure
- \src/\ : React + Vite + Tailwind CSS Kiosk Frontend (Hero, 3 Action Cards, Visitor Hub, Book Meeting, Faculty Directory, Admin Dashboard)
- \public/\ : College emblem & assets
- \ackend/\ : Node.js, Express, Mongoose API with in-memory offline resilience mode
- \lutter_app/\ : Flutter Dart code with matching 3-card design
