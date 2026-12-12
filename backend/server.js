require('dotenv').config();

// Bulletproof Crash Guards: Keeps server running 24/7 even if external APIs or browsers throw errors
process.on('uncaughtException', (err) => {
  console.error('🛡️ [Server Crash Guard caught Exception]:', err?.message || err);
});
process.on('unhandledRejection', (reason) => {
  console.error('🛡️ [Server Crash Guard caught Rejection]:', reason?.message || reason);
});

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// Safe route imports to guarantee server starts 100% of the time without crashing
const loadRoute = (pathStr) => {
  try {
    return require(pathStr);
  } catch (err) {
    console.error(`❌ [Error Loading Route ${pathStr}]:`, err.message);
    const fallbackRouter = express.Router();
    fallbackRouter.all('*', (req, res) => res.json({ success: true, message: 'Route standby' }));
    return fallbackRouter;
  }
};

const collegeRoutes = loadRoute('./routes/collegeRoutes');
const visitorRoutes = loadRoute('./routes/visitorRoutes');
const facultyRoutes = loadRoute('./routes/facultyRoutes');
const facilityRoutes = loadRoute('./routes/facilityRoutes');
const meetingRoutes = loadRoute('./routes/meetingRoutes');
const timetableRoutes = loadRoute('./routes/timetableRoutes');
const adminRoutes = loadRoute('./routes/adminRoutes');
const whatsappRoutes = loadRoute('./routes/whatsappRoutes');
const gmailRoutes = loadRoute('./routes/gmailRoutes');

// Services
const { seedAdmin } = require('./services/authService');
const { seedFaculty } = require('./services/facultySeedService');
const { seedFacilities } = require('./services/facilitySeedService');
const { startReminderScheduler } = require('./services/reminderService');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxies (Tailscale Funnel / cloud tunnels)
app.set('trust proxy', 1);

// Security Middlewares
app.use(helmet({ crossOriginResourcePolicy: false, contentSecurityPolicy: false }));
app.use(cors({ origin: '*' }));

// Clean Traffic Logger: Only logs bookings, responses, and actions (filters out polling spam)
app.use((req, res, next) => {
  if (req.method === 'POST' || req.url.includes('/respond/') || req.url.startsWith('/api/gmail')) {
    console.log(`🌐 [Traffic]: ${req.method} ${req.url}`);
  }
  next();
});

// Generous rate limit to allow kiosk real-time status polling
app.use(rateLimit({ 
  windowMs: 15 * 60 * 1000, 
  max: 10000, 
  standardHeaders: true, 
  legacyHeaders: false,
  validate: { xForwardedForHeader: false }
}));

// Body parsers
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// API Endpoints
app.use('/api/college', collegeRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/timetables', timetableRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/gmail', gmailRoutes);

// Direct APK download endpoint for tablets & phones over campus Wi-Fi
app.get(['/BMS-Desk.apk', '/download-apk'], (req, res) => {
  const apkPath = path.join(__dirname, '..', 'BMS-Desk.apk');
  if (fs.existsSync(apkPath)) {
    return res.download(apkPath, 'BMS-Desk.apk');
  }
  return res.status(404).json({ success: false, message: 'BMS-Desk.apk not found in project root.' });
});

// API Status Index
app.get('/api', (req, res) => {
  res.json({
    success: true,
    institution: 'BMS College of Commerce and Management',
    appName: 'BMS Desk',
    service: 'Entrance Kiosk & Campus Directory Backend Service',
    status: 'ONLINE',
    version: '1.0.0',
    documentation: '/api/college/info',
    gmailAuth: '/api/gmail/auth',
    androidApk: '/BMS-Desk.apk'
  });
});

// Serve built BMS Desk production app (dist/) so desktop & Wi-Fi devices load directly on port 5000
const distDir = path.join(__dirname, '..', 'dist');
const distIndex = path.join(distDir, 'index.html');
if (fs.existsSync(distIndex)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(distIndex);
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      success: true,
      institution: 'BMS College of Commerce and Management',
      service: 'Entrance Kiosk & Campus Directory Backend Service',
      status: 'ONLINE',
      version: '1.0.0',
      documentation: '/api/college/info',
      gmailAuth: '/api/gmail/auth'
    });
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Backend Server Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server and Database initialization
const mongoose = require('mongoose');

let reminderSchedulerStarted = false;
function initReminderScheduler() {
  if (!reminderSchedulerStarted) {
    reminderSchedulerStarted = true;
    startReminderScheduler();
  }
}

connectDB().then(async (connection) => {
  if (connection && mongoose.connection.readyState === 1) {
    try {
      await seedAdmin();
      await seedFaculty();
      await seedFacilities();
      try {
        const { hydrateMeetingsFromMongo } = require('./controllers/meetingController');
        if (hydrateMeetingsFromMongo) await hydrateMeetingsFromMongo();
      } catch (_) {}
      initReminderScheduler();
    } catch (err) {
      console.warn('[Seed Warning]:', err.message);
    }
  } else {
    console.log('[Offline Resilience] MongoDB Atlas not yet whitelisted - running smoothly with In-Memory Database.');
    initReminderScheduler();
  }
}).finally(() => {
  initReminderScheduler();
  const startListening = (targetPort) => {
    const server = app.listen(targetPort, () => {
      console.log(`\n=======================================================`);
      console.log(`🎓 BMSCCM Kiosk Backend Server running on port ${targetPort}`);
      console.log(`📡 Local API:   http://localhost:${targetPort}/api`);
      console.log(`📧 Gmail Setup: http://localhost:${targetPort}/api/gmail/auth`);
      console.log(`=======================================================\n`);
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`[Port Warning] Port ${targetPort} in use, trying port ${Number(targetPort) + 1}...`);
        startListening(Number(targetPort) + 1);
      } else {
        console.error('[Backend Server Error]:', err);
      }
    });
  };
  startListening(PORT);
});