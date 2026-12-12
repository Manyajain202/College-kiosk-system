# B.M.S. College of Commerce & Management (BMSCCM)
# 📖 Teacher & College Staff Daily Operation Manual
## Autonomous Digital Entrance Kiosk & WhatsApp/Gmail Two-Way Gateway System

---

## 🌅 1. Daily Morning Routine (Every Day at 09:00 AM)
When the college reception desk or department laptop is turned on:

### Step 1: Start the Central Server
1. Go to the project folder (`bmsccm123_kiosk`).
2. Double-click the launcher file:
   👉 **`START_COLLEGE_KIOSK_SERVER.bat`**
3. **What happens automatically:**
   - The system checks Node.js and clears port 5000.
   - It starts the background server, WhatsApp engine, and Gmail dispatch service.
   - It **automatically opens the Kiosk in your default browser** at:  
     👉 **`http://localhost:5000`**
4. **Important:** Keep the black server terminal window **minimized**. Do not click the [X] close button, as that keeps the server alive for the day.

---

## 📱 2. Daily WhatsApp Gateway Check (2-Minute Verification)
To ensure faculty receive real-time consultation alerts on their WhatsApp:

1. Open this link on the host laptop browser:
   👉 **`http://localhost:5000/api/whatsapp/qr`**
2. If already connected, the screen displays:
   **"✅ WhatsApp Gateway Online (Ready to send & receive messages)"**
3. **If it asks to scan a QR code:**
   - Open WhatsApp on the official college phone (or designated gateway phone).
   - Tap **Settings (or 3 dots in top right)** &rarr; **Linked Devices** &rarr; **Link a Device**.
   - Scan the QR code shown on the laptop screen.
   - Within 5 seconds, it will show "Connected". Done for the day!

---

## 🤝 3. How the Daily Visitor Appointment Flow Works

### When a Visitor arrives at the College Entrance:
1. Visitor uses the Kiosk touch screen (or scans the QR on their phone).
2. Visitor selects the faculty member (e.g., Dr. Pankaj Choudhary, Dr. Kiran Kumar, Mr. Balaram M, etc.) and books a slot.
3. **Instant Faculty WhatsApp Alert:**
   - The selected teacher immediately receives an automated WhatsApp alert on their phone with the visitor's name, purpose, date, and time.
4. **Faculty 1-Touch Reply:**
   - Teacher simply replies to the WhatsApp message with:
     - **`1`** (or **ACCEPT**) to approve the appointment.
     - **`2`** (or **DENY**) to decline if busy.
   - *Alternatively, the teacher can click the instant "Approve / Deny" link provided in the message or email.*
5. **Visitor Pass Issued:**
   - Once approved, the visitor immediately receives their digital Entry Pass with their unique Passcode and Cabin Room details.
6. **Automated Reminders:**
   - The server automatically sends a WhatsApp reminder to the teacher 15 minutes before the scheduled meeting.

---

## 📧 4. Gmail Notification Gateway
- Official branded consultation passes are automatically sent from `bmsccm26@gmail.com` to the faculty member's official email address.
- **Zero configuration required:** Google App Password credentials are permanently embedded in `backend/.env`.

---

## 📲 5. Mobile & Tablet Access for Visitors & Teachers

| Platform | Access Method | Link / Action |
| :--- | :--- | :--- |
| **Host Laptop (Reception Kiosk)** | Local Web Browser | `http://localhost:5000` |
| **WhatsApp QR Linking Page** | Laptop Web Browser | `http://localhost:5000/api/whatsapp/qr` |
| **Any Phone / Tablet (Campus Wi-Fi)** | Mobile Web Browser | `http://<Laptop-IP>:5000` |
| **Public Cloud Web Kiosk (Anywhere)** | Mobile Browser (Jio/Airtel) | [https://manya.tail616ef0.ts.net](https://manya.tail616ef0.ts.net) |
| **Android Mobile App (BMS Desk)** | Direct APK Download | [https://manya.tail616ef0.ts.net/BMS-Desk.apk](https://manya.tail616ef0.ts.net/BMS-Desk.apk) |

---

## 💾 6. College Data & Customization Permanence
All 28 verified teachers, contact numbers (+91...), designated cabin rooms, 6 campus facilities (Staff Rooms & Computer Labs), and official college notices are **permanently saved** in:
- `backend/data/faculty_db.json`
- `backend/data/facilities_db.json`
- `backend/data/college_db.json`

**No data will ever reset or be lost across restarts or device reboots.**

---

## 🌇 7. Evening Shutdown Routine (05:00 PM)
1. Close the browser tabs.
2. In the black server terminal window, press **Ctrl + C** (or close the window).
3. The server shuts down cleanly, and all appointment records remain securely stored for the next morning.
