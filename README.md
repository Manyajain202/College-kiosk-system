# B.M.S. College of Commerce & Management (BMSCCM) — Smart Entrance Kiosk (`BMS Desk`)

An autonomous digital entrance kiosk and campus directory platform built for **B.M.S. College of Commerce & Management (BMSCCM)** to digitize visitor registration, faculty appointment scheduling, consultation passes, and real-time **Two-Way WhatsApp** and **Gmail** notifications.

---

## Key Features

- **Digital Reception Kiosk:** Touch-friendly visitor registration, quick meeting lookup, and instant digital consultation pass generation.
- **Faculty & Campus Directory:** Searchable directory of faculty members (departments, designations, cabins, schedules) and campus facilities (staff rooms, computer labs, library).
- **Two-Way WhatsApp Gateway (`whatsapp-web.js`):**
  - Sends instant booking requests to the faculty member's WhatsApp.
  - Faculty can reply directly with `ACCEPT` / `DENY` (or `1` / `2`).
  - Dispatches confirmation passes, automated reminders, and completion follow-ups to visitors.
- **Gmail Notification Gateway (`nodemailer`):** Sends formatted appointment pass emails with quick action links.
- **Admin Dashboard:** Manage faculty profiles, timetables, campus facilities, college announcements, and server configuration.
- **Multi-Platform Support:** Runs as a web app served by Express (`http://localhost:5000`), a compiled Android APK via Capacitor (`BMS-Desk.apk`), and includes a Flutter client module.
- **Offline-Resilient Storage:** Synchronizes with MongoDB while persisting local JSON backups in `backend/data/`.

---

## Tech Stack

- **Frontend:** JavaScript (React 18), Vite 6, Tailwind CSS, Lucide React
- **Backend:** Node.js, Express 4, Mongoose 8 (MongoDB)
- **Messaging & Alerts:** `whatsapp-web.js`, Nodemailer (Gmail SMTP / OAuth2)
- **Mobile / Cross-Platform:** Dart (Flutter — `flutter_app/`), Capacitor Android (`android/`, `BMS-Desk.apk`)

---

## Project Structure

```text
bmsccm123_kiosk/
├── src/                               # React frontend source code & views
├── public/                            # Static branding assets (logos & icons)
├── backend/
│   ├── server.js                      # Express entry point & static dist server
│   ├── config/                        # Database connection setup
│   ├── controllers/                   # Request handlers
│   ├── routes/                        # REST API endpoints
│   ├── models/                        # Mongoose schemas
│   ├── services/                      # WhatsApp, Email, Reminder & Seed services
│   ├── data/                          # Persisted JSON database files
│   └── .env.example                   # Sample environment configuration
├── android/                           # Capacitor Android native project
├── flutter_app/                       # Flutter (Dart) client application
├── BMS-Desk.apk                       # Pre-built Android APK
├── START_COLLEGE_KIOSK_SERVER.bat     # 1-Click Windows launcher & auto-restart script
├── COLLEGE_HANDOVER_GUIDE.md          # Complete deployment & handover guide
└── TEACHER_DAILY_OPERATION_GUIDE.md   # Daily staff startup & WhatsApp guide
```

---

## Getting Started (Local Setup for Team Members)

### 1. Prerequisites
- [Node.js (LTS)](https://nodejs.org/) installed on your machine
- Git

### 2. Clone the Repository
```bash
git clone https://github.com/Manyajain202/College-kiosk-system.git
cd College-kiosk-system
```

### 3. Install Dependencies
Install both frontend and backend packages:
```bash
npm install
cd backend
npm install
cd ..
```

### 4. Configure Environment Variables
Secrets are excluded via `.gitignore`. Copy the example environment file inside `backend/`:
```bash
cp backend/.env.example backend/.env
```
Update `backend/.env` with your actual `MONGO_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET`, and Gmail SMTP credentials (`EMAIL_USER` / `EMAIL_PASS`).  
*(If using Gmail OAuth2, place your `credentials.json` inside `backend/`.)*

### 5. Build & Run the Application

**Option A — 1-Click Launcher (Windows):**
1. Build the frontend once:
   ```bash
   npm run build
   ```
2. Double-click **`START_COLLEGE_KIOSK_SERVER.bat`** to start the backend and open `http://localhost:5000`.

**Option B — Development Mode (Frontend + Backend separately):**
- Terminal 1 (Backend on port 5000):
  ```bash
  cd backend
  npm run dev
  ```
- Terminal 2 (Frontend Vite dev server):
  ```bash
  npm run dev
  ```

---

## Useful Endpoints

| Purpose | URL |
| :--- | :--- |
| Kiosk Web App | `http://localhost:5000` |
| API Status Index | `http://localhost:5000/api` |
| WhatsApp QR Link Page | `http://localhost:5000/api/whatsapp/qr` |
| WhatsApp Gateway Status | `http://localhost:5000/api/whatsapp/status` |
| Gmail OAuth Setup | `http://localhost:5000/api/gmail/auth` |

---

## Team Collaboration Workflow

1. Always pull the latest changes before starting work:
   ```bash
   git pull origin main
   ```
2. Make your edits, then stage, commit, and push:
   ```bash
   git add .
   git commit -m "Describe your update"
   git push origin main
   ```
3. Never commit `backend/.env`, `backend/credentials.json`, `node_modules/`, or `backend/.kiosk_auth/`.
