# B.M.S. College of Commerce & Management (BMSCCM)
## Autonomous Digital Entrance Kiosk & WhatsApp/Gmail Gateway System
### Complete Project Handover & Independent Deployment Guide

---

## 📌 Executive Summary
This project is an **Autonomous Smart Entrance Kiosk** built specifically for **B.M.S. College of Commerce and Management (BMSCCM)**. It digitizes visitor registration, consultation passes, and faculty appointments with real-time **Two-Way WhatsApp automation** and **Instant Gmail alerts**.

When handing over this project folder via **Pen Drive** or **Google Drive**, the recipient (college staff, external evaluators, or IT admins) can run the entire system independently on any Windows laptop with **just 1 click**.

---

## 📂 What Is Inside the Project Folder
```
bmsccm123_kiosk/
├── START_COLLEGE_KIOSK_SERVER.bat   <-- [PRIMARY] 1-Click Server & Kiosk Launcher
├── COLLEGE_HANDOVER_GUIDE.md        <-- This Complete Handover Document
├── BMS-Desk.apk                     <-- Pre-compiled Android Tablet/Phone App (6.2 MB)
│
├── backend/                         <-- Node.js + Express Central Server
│   ├── server.js                    <-- Main backend engine & static app server
│   ├── .env                         <-- Pre-configured credentials & ports
│   ├── .wwebjs_auth/                <-- Persisted WhatsApp login session
│   ├── data/                        <-- [CRITICAL] 100% Permanent JSON Database
│   │   ├── faculty_db.json          <-- All 27 verified teachers, real phones & cabins
│   │   ├── facilities_db.json       <-- All 6 campus staff rooms & computer labs
│   │   ├── college_db.json          <-- Official BMSCCM details & announcements
│   │   └── meetings_db.json         <-- Consultation records & appointment audit
│   ├── services/
│   │   ├── whatsappService.js       <-- 2-way WhatsApp engine (Accept/Deny bot)
│   │   ├── emailService.js          <-- SMTP email dispatcher via Google App Password
│   │   └── reminderService.js       <-- Automated 15m reminders & follow-up scheduler
│   └── routes/ & controllers/       <-- API endpoints for appointments, passes & sync
│
├── dist/                            <-- Pre-compiled production React/Vite Kiosk Web App
└── src/                             <-- Full React source code, components & styles
```

---

## 🚀 How to Run the Server on the College Laptop (Step-by-Step)

### Step 1: Copy the Folder
Copy the `bmsccm123_kiosk` folder from your Pen Drive or Google Drive to any location on the target laptop (e.g., `C:\bmsccm_kiosk` or Desktop).

### Step 2: Ensure Node.js is Installed
* The host laptop needs **Node.js (LTS version)** installed.
* If Node.js is not installed, download the official installer (takes 1 minute):
  👉 **[https://nodejs.org](https://nodejs.org)** (Choose "LTS Version").
* Follow the default installer steps and click **Finish**.

### Step 3: Double-Click the Launcher
In the project folder, simply **double-click**:
👉 **`START_COLLEGE_KIOSK_SERVER.bat`**

#### What happens automatically:
1. It verifies Node.js and installs dependencies if needed.
2. It clears and binds port **5000**.
3. It launches the server, loads all 27 teacher records, staff rooms, and database.
4. **It automatically opens the Kiosk in the default browser (`http://localhost:5000`).**
5. A minimized background Chrome window launches to manage WhatsApp Web.

---

## 📱 How Visitors, Tablets & Phones Access the Kiosk

### Mode 1: On the Host Laptop Itself (Entrance Kiosk Display)
* **URL:** `http://localhost:5000`
* Works 100% offline or online. Ideal for a dedicated touchscreen kiosk or reception PC.

### Mode 2: Over Campus Wi-Fi (Any Phone / Tablet in the College)
1. Ensure the laptop and the phones/tablets are connected to the same college Wi-Fi network.
2. Find the laptop's IP address:
   * Open Command Prompt (`cmd`) and type `ipconfig`.
   * Note the **IPv4 Address** (e.g., `192.168.1.45`).
3. On any mobile phone, iPhone, iPad, or Android tablet, open Chrome or Safari and enter:
   👉 **`http://<laptop-ip>:5000`** (e.g., `http://192.168.1.45:5000`)
* The entire kiosk loads instantly with full touch controls and live booking.

### Mode 3: Over the Internet / Public Cloud (Anywhere in the World)
* If **Tailscale Funnel** is running on the host laptop:
  👉 **`https://manya.tail616ef0.ts.net`**
* Any mobile phone anywhere in the world on mobile data (Jio, Airtel) can access this URL.
* To download the Android App on any phone:
  👉 **`https://manya.tail616ef0.ts.net/BMS-Desk.apk`**

---

## 💬 WhatsApp Gateway Setup (How It Works)

### Does WhatsApp Work Automatically?
* **Yes!** The WhatsApp session is saved in `backend/.wwebjs_auth/`.
* When the server starts on the host laptop, it automatically connects to the logged-in college WhatsApp account without requiring a re-scan.

### How to Link a Different WhatsApp Number (If the College Wants to Change It)
1. With the server running, open this URL on the laptop browser:
   👉 **`http://localhost:5000/api/whatsapp/qr`**
2. A large QR code will appear on screen.
3. Open WhatsApp on the sender phone/tablet:
   * Go to **Settings** (or 3 dots) &rarr; **Linked Devices** &rarr; **Link a Device**.
   * Scan the QR code on the laptop screen.
4. In 5 seconds, the page displays: **"✅ WhatsApp Gateway Online"**.
5. Done! Now, all visitor consultation cards, passes, reminders, and "ACCEPT / DENY" replies will flow through that WhatsApp number.

---

## 📧 Gmail Notification Gateway (How It Works)

### Does Gmail Work Automatically?
* **Yes! 100% permanent.**
* The backend is configured in `backend/.env` with an official **Google App Password**:
  ```env
  EMAIL_USER=bmsccm26@gmail.com
  EMAIL_PASS=<your_16_char_gmail_app_password>
  ```
* Google App Passwords **NEVER expire** and do not require OAuth browser popups or 7-day token refreshes.
* Every time a visitor books an appointment, an official branded consultation pass email is automatically dispatched from `bmsccm26@gmail.com` to the teacher's official email address.

---

## 💾 Where Is the Data Stored? (100% Permanence Guarantee)

All modifications, teacher phone numbers, cabins, and staff rooms you configured are **baked directly into physical JSON databases** in `backend/data/`:

| Database File | Contents | Permanent Safety |
| :--- | :--- | :--- |
| `backend/data/faculty_db.json` | All 27 verified faculty members, verified mobile numbers, emails & cabins | ✅ Physical disk file, survives restarts & moves |
| `backend/data/facilities_db.json` | All 6 campus facilities, BBA/B.Com/BCA staff rooms & computer labs | ✅ Physical disk file |
| `backend/data/college_db.json` | BMSCCM branding, principal info, live announcements & ticker | ✅ Physical disk file |
| `backend/data/meetings_db.json` | Consultation pass records, timestamps, and pass statuses | ✅ Physical disk file |
| `src/data/initialData.js` | Built-in fallback copy of all 27 teachers and campus facilities | ✅ Hardcoded in application bundle |

**No data will ever be lost or reset to defaults**, even if the folder is transferred across 100 different computers.

---

## 🛠️ Summary of Handover Instructions to Give the Evaluators

Give them this simple 3-line instruction:

> 1. *"Copy this folder to your laptop and make sure Node.js is installed."*
> 2. *"Double-click `START_COLLEGE_KIOSK_SERVER.bat`."*
> 3. *"The Kiosk automatically opens in your browser at `http://localhost:5000`. All 27 teachers, real numbers, staff rooms, WhatsApp & Gmail automation will run live immediately."*
