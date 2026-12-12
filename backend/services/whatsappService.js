/**
 * Real-Time Two-Way WhatsApp Gateway for BMSCCM Kiosk
 * Text-Based 1-Step Workflow:
 * 1. Faculty receives booking notification and replies "ACCEPT" / "DENY" (or 1/2)
 * 2. Visitor receives appointment pass on WhatsApp
 * 3. 15-minute prior automated reminder dispatched to faculty
 * 4. Automatically after meeting duration (15m or 30m), visitor receives prompt:
 *    "Are you done with the appointment with [Teacher Name]?"
 * 5. Visitor replies "YES" or "DONE" -> appointment session ends,
 *    and visitor immediately receives receipt message without passcode/cabin.
 * 6. Daily Faculty Visitor Summary Report at 16:00 / 16:30 or on-demand.
 */
const fs = require('fs');
const path = require('path');
const { Client, LocalAuth } = require('whatsapp-web.js');

const WHATSAPP_AUTH_DIR = process.env.WHATSAPP_SESSION_DIR || path.join(__dirname, '..', '.kiosk_auth');

// Clear any stale Chromium singleton lock files left by previous terminations
function clearStaleLock() {
  try {
    const sessionDir = path.join(WHATSAPP_AUTH_DIR, 'session');
    const lockFiles = ['SingletonLock', 'SingletonCookie', 'SingletonSocket'];
    lockFiles.forEach(file => {
      const p = path.join(sessionDir, file);
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
          console.log(`🧹 [WhatsApp Gateway]: Cleared stale lock: ${file}`);
        } catch (_) {}
      }
    });
  } catch (_) {}
}

clearStaleLock();

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: WHATSAPP_AUTH_DIR }),
  webVersionCache: {
    type: 'remote',
    remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.3000.1030410331-alpha.html'
  },
  puppeteer: {
    headless: false,
    ...(process.env.PUPPETEER_EXECUTABLE_PATH ? { executablePath: process.env.PUPPETEER_EXECUTABLE_PATH } : {}),
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu',
      '--disable-site-isolation-trials',
      '--disable-features=IsolateOrigins,site-per-process,CalculateNativeWinOcclusion,IntensiveWakeUpThrottling,HighPriorityBackgroundThread,TabDiscarding,AutomaticTabDiscarding',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--window-position=-2400,-2400',
      '--window-size=1200,800'
    ]
  }
});

let isClientReady = false;
let latestQrCode = null;
let lastSyncPercent = 0;

client.on('qr', (qr) => {
  latestQrCode = qr;
  isClientReady = false;
  console.log('\n======================================================');
  console.log('📲 SCAN THIS QR CODE WITH WHATSAPP TO LINK TABLET:');
  console.log('WhatsApp -> Settings (or 3 dots) -> Linked Devices -> Link a Device');
  console.log('Or open in browser: http://localhost:' + (process.env.PORT || 5000) + '/api/whatsapp/qr');
  console.log('======================================================\n');
  try {
    const qrcode = require('qrcode-terminal');
    qrcode.generate(qr, { small: true });
  } catch (_) {
    console.log(qr);
  }
});

client.on('loading_screen', (percent, message) => {
  lastSyncPercent = percent;
  console.log(`⏳ [WhatsApp Gateway]: Syncing chats with tablet (${percent}%)...`);
});

client.on('authenticated', () => {
  latestQrCode = null;
  console.log('🔐 [WhatsApp Gateway]: Session verified & authenticated successfully!');
});

client.on('ready', () => {
  isClientReady = true;
  latestQrCode = null;
  console.log('\n======================================================');
  console.log('✅ [WhatsApp Gateway Online]: Connected to ' + (client.info?.pushname || 'BMSCCM Tablet'));
  console.log('💬 Two-Way Text Sync [Teacher: ACCEPT/DENY | Visitor: DONE/YES] is ACTIVE!');
  console.log('======================================================\n');
});

client.on('disconnected', (reason) => {
  console.warn('⚠️ [WhatsApp Gateway]: Disconnected:', reason);
  isClientReady = false;
});

client.on('auth_failure', (msg) => {
  console.error('❌ [WhatsApp Gateway]: Auth failure:', msg);
  isClientReady = false;
});

// Active keep-alive every 15s: gently interacts with page context to keep Blink frame tree hot and prevent Windows sleep
setInterval(async () => {
  try {
    if (isClientReady && client && client.pupPage && !client.pupPage.isClosed()) {
      await client.pupPage.evaluate(() => {
        return window.WWebJS ? true : false;
      }).catch(() => {});

      if (typeof client.sendPresenceAvailable === 'function') {
        await client.sendPresenceAvailable().catch(() => {});
      }
    }
  } catch (_) {}
}, 15000);

// Helper to safely send WhatsApp message with automatic transient frame settle & retry
async function sendRawWhatsApp(phoneNumber, messageText, maxRetries = 2) {
  try {
    let clean = (phoneNumber || '').replace(/[^0-9]/g, '');
    if (!clean || clean.length < 10) {
      console.warn(`⚠️ [WhatsApp]: Invalid phone number (${phoneNumber}). Message skipped.`);
      return false;
    }
    if (clean.length === 10) clean = '91' + clean;
    const chatId = `${clean}@c.us`;

    if (!isClientReady || !client) {
      console.warn(`⏳ [WhatsApp Gateway]: Client is initializing... Message deferred to scheduler retry.`);
      return false;
    }

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`📤 [WhatsApp Dispatch] (Attempt ${attempt}/${maxRetries}): Sending to ${clean}...`);
      try {
        await client.sendMessage(chatId, messageText);
        console.log(`✅ [WhatsApp Delivered]: Message sent to ${clean}!\n`);
        return true;
      } catch (primaryErr) {
        console.warn(`⚠️ [WhatsApp Primary Send failed for ${clean} (Attempt ${attempt}/${maxRetries})]:`, primaryErr.message);

        const isDetached = primaryErr.message && (
          primaryErr.message.includes('detached Frame') ||
          primaryErr.message.includes('Execution context was destroyed') ||
          primaryErr.message.includes('Target closed')
        );

        if (isDetached) {
          console.warn(`🔄 [WhatsApp Frame Auto-Recovery]: Detached frame detected for ${clean}. Restarting browser session...`);
          isClientReady = false;
          try {
            if (client.pupBrowser) {
              await client.pupBrowser.close().catch(() => {});
            }
          } catch (_) {}
          clearStaleLock();
          setTimeout(() => {
            startWhatsAppGateway().catch(() => {});
          }, 2000);
          return false;
        }

        // Try chat fallback
        try {
          const chat = await client.getChatById(chatId);
          if (chat && typeof chat.sendMessage === 'function') {
            await chat.sendMessage(messageText);
            console.log(`✅ [WhatsApp Delivered via Fallback]: Message sent to ${clean}!\n`);
            return true;
          }
        } catch (fallbackErr) {
          console.error(`❌ [WhatsApp Send Fallback Error to ${clean}]:`, fallbackErr.message);
        }

        if (attempt === maxRetries) {
          return false;
        }
      }
    }
    return false;
  } catch (err) {
    console.error(`❌ [WhatsApp Send Error to ${phoneNumber}]:`, err.message);
    return false;
  }
}

// INCOMING TEXT MESSAGE LISTENER
async function handleIncomingMessage(msg) {
  try {
    const rawText = (msg.body || '').trim().toUpperCase();
    let senderPhone = (msg.from || '').replace(/[^0-9]/g, '');

    try {
      if (typeof msg.getContact === 'function') {
        const contact = await msg.getContact();
        if (contact && contact.number) {
          senderPhone = contact.number.replace(/[^0-9]/g, '');
        }
      }
    } catch (_) {}

    console.log(`📩 [WhatsApp Incoming]: From=${msg.from} (Phone=${senderPhone}) | Text="${rawText}"`);

    // 1. Check for Completion signals (reply to follow-up prompt "Are you done? Reply YES or DONE"):
    const isCompletionKeyword = 
      rawText === 'YES' || rawText === 'DONE' || rawText === 'Y' || rawText === 'OK' ||
      rawText.startsWith('DONE') || rawText.startsWith('FINISH') ||
      rawText.startsWith('COMPLETED') || rawText.startsWith('END') ||
      rawText === 'YES DONE' || rawText === 'DONE YES';

    // 2. Check for Teacher Acceptance / Decline signals:
    // Teachers are instructed to reply with ACCEPT, 1, CONFIRM or DENY, 2, NO, REJECT
    const isAcceptKeyword = rawText === 'ACCEPT' || rawText.startsWith('ACCEPT') || rawText === '1' || rawText === 'CONFIRM';
    const isDenyKeyword = rawText === 'DENY' || rawText.startsWith('DENY') || rawText.startsWith('DECLINE') || rawText.startsWith('REJECT') || rawText === '2' || rawText === 'NO';

    const { handleMeetingCompletion } = require('../controllers/meetingController');

    // --- CASE 1: Visitor or Teacher replied with YES / DONE / FINISH / OK -> END APPOINTMENT SESSION ---
    if (isCompletionKeyword) {
      console.log('\n======================================================');
      console.log(`🏁 [WHATSAPP ACTION]: Received "${rawText}" -> Ending Appointment Session`);
      console.log(`📱 Sender Phone: ${senderPhone}`);
      console.log('======================================================\n');

      const result = await handleMeetingCompletion(senderPhone, rawText);

      if (result && result.success && result.meeting) {
        const m = result.meeting;
        const completionNotice = 
`🎓 *BMS College of Commerce & Management (BMSCCM)*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ *APPOINTMENT SESSION ENDED*

Dear *${m.visitorName}*,
Your appointment session with *${m.teacherName}* has ended.

You can now start or schedule another appointment at the entrance kiosk. Thank you for visiting BMSCCM!
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*BMSCCM Kiosk System*`;

        // Deliver feedback reply to the sender (strictly once)
        let delivered = false;
        try {
          await msg.reply(completionNotice);
          delivered = true;
        } catch (_) {
          delivered = await sendRawWhatsApp(msg.from, completionNotice);
        }

        // Only deliver directly to visitor's mobile if sender was genuinely a different person (e.g. teacher ended it)
        const vPhoneClean = (m.visitorPhone || '').replace(/[^0-9]/g, '').slice(-10);
        const sPhoneClean = (senderPhone || '').replace(/[^0-9]/g, '').slice(-10);
        if (!delivered || (vPhoneClean && sPhoneClean && vPhoneClean !== sPhoneClean)) {
          await sendRawWhatsApp(m.visitorPhone, completionNotice);
        }

        console.log(`🎯 [WhatsApp Feedback Sent]: Appointment session end notice delivered for ${m.visitorName}!\n`);
      } else {
        console.warn(`[Warning]: Could not match active appointment for completion from ${senderPhone}`);
        try {
          await msg.reply(' *BMSCCM Kiosk:* No active appointment session was found to end.');
        } catch (_) {}
      }
      return;
    }

    // --- CASE 2: Teacher typed "ACCEPT" / "1" OR "DENY" / "2" ---
    if (isAcceptKeyword || isDenyKeyword) {
      const status = isAcceptKeyword ? 'accepted' : 'denied';
      await processTeacherResponse(msg, senderPhone, status, rawText);
      return;
    }

  } catch (err) {
    console.error('❌ [WhatsApp Listener Error]:', err.message);
  }
}

// Process Teacher ACCEPT or DENY response
async function processTeacherResponse(msg, senderPhone, status, rawText) {
  const isAccept = status === 'accepted';
  console.log('\n======================================================');
  console.log(`📩 [WHATSAPP ACTION]: Teacher Replied "${rawText}" -> Status: ${status.toUpperCase()}`);
  console.log(`Teacher Mobile / Chat: ${senderPhone}`);
  console.log('======================================================\n');

  const { handleWhatsAppReply } = require('../controllers/meetingController');
  const result = await handleWhatsAppReply(senderPhone, status);

  if (result && result.success && result.meeting) {
    const m = result.meeting;
    const replyText = isAccept
      ? `✅ *Appointment Confirmed!*\n\nYou have *ACCEPTED* the appointment with *${m.visitorName}* (Pass: *${m.passCode}*).\nThe entrance kiosk screen has been updated to *APPROVED*.`
      : `❌ *Appointment Declined.*\n\nYou have *DECLINED* the appointment with *${m.visitorName}* (Pass: *${m.passCode}*).\nThe entrance kiosk screen has notified the visitor.`;

    try {
      await msg.reply(replyText);
    } catch (_) {
      await sendRawWhatsApp(msg.from, replyText);
    }
    console.log(`🎯 [WhatsApp Feedback Sent]: Validation delivered back to teacher (${senderPhone})!\n`);

    // If teacher accepted, also deliver confirmation to the visitor's phone so they are notified!
    if (isAccept && m.visitorPhone) {
      const visitorNotice = 
`🎉 *Appointment Confirmed!*

Dear *${m.visitorName}*,
*${m.teacherName}* has *ACCEPTED* your appointment!
 Cabin: *${m.cabin}*
 Pass Code: *${m.passCode}*

━━━━━━━━━━━━━━━━━━━━━━━━━━━
👉 *WHEN YOUR APPOINTMENT IS DONE:*
Reply *YES* or *DONE* to this chat once your appointment concludes to end your session.
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*BMSCCM Kiosk System*`;
      await sendRawWhatsApp(m.visitorPhone, visitorNotice);
      console.log(`📤 [Visitor Alert Sent]: Confirmation delivered to visitor at ${m.visitorPhone}!`);
    }

  } else {
    console.warn(`⚠️ [Warning]: Could not match pending appointment for ${senderPhone}`);
  }
}

client.on('message', handleIncomingMessage);
client.on('message_create', (msg) => {
  if (msg.fromMe && msg.to === client.info?.wid?._serialized) {
    handleIncomingMessage(msg);
  }
});

let isInitializing = false;
let initAttempts = 0;
const MAX_INIT_ATTEMPTS = 5;

async function startWhatsAppGateway() {
  if (isInitializing || isClientReady) return;
  isInitializing = true;

  try {
    clearStaleLock();
    console.log('⏳ [WhatsApp Gateway]: Launching browser and connecting to WhatsApp Web...');
    await client.initialize();
  } catch (err) {
    isInitializing = false;
    const msg = err && err.message ? err.message : String(err);
    console.warn(`⚠️ [WhatsApp Init Notice]: ${msg}`);

    const isContextDestroyed = 
      msg.includes('Execution context was destroyed') ||
      msg.includes('navigation') ||
      msg.includes('Target closed') ||
      msg.includes('Protocol error');

    if (isContextDestroyed && initAttempts < MAX_INIT_ATTEMPTS) {
      initAttempts++;
      const waitSec = Math.min(initAttempts * 4, 16);
      console.log(`🔄 [WhatsApp Auto-Recovery]: Transient context shift or navigation occurred during WhatsApp Web startup.`);
      console.log(`⏳ Auto-recovering and retrying initialization in ${waitSec}s (Attempt ${initAttempts}/${MAX_INIT_ATTEMPTS})...`);

      try {
        if (client.pupBrowser) {
          await client.pupBrowser.close().catch(() => {});
        }
      } catch (_) {}

      clearStaleLock();
      await new Promise(res => setTimeout(res, waitSec * 1000));
      return startWhatsAppGateway();
    } else {
      console.error(`❌ [WhatsApp Gateway]: Initialization error: ${msg}`);
      console.log('💡 Tip: If WhatsApp was previously logged in, close any dangling Chrome window and restart server.');
    }
  }
}

startWhatsAppGateway();

// DISPATCH APPOINTMENT ALERT TO TEACHER
async function sendMeetingWhatsAppAlert(meeting) {
  try {
    let rawPhone = (meeting.teacherWhatsapp || meeting.teacherPhone || '').replace(/[^0-9]/g, '');

    if (!rawPhone || rawPhone.startsWith('080') || rawPhone.startsWith('9180') || rawPhone.length < 10) {
      console.warn(`⚠️ [WhatsApp Notice]: Teacher "${meeting.teacherName}" has a landline number (${meeting.teacherWhatsapp}). Alert skipped.`);
      return { success: false, reason: 'Teacher has landline number' };
    }

    const messageText = 
`🎓 *BMS College of Commerce & Management (BMSCCM)*
*New Visitor Appointment Booking Request*

 *Visitor:* ${meeting.visitorName} (${meeting.visitorPhone})
 *Purpose:* ${meeting.purpose}
 *Date:* ${meeting.date}
 *Time:* ${meeting.timeSlot} (${meeting.duration} mins)
 *Location:* ${meeting.cabin}
 *Pass Code:* ${meeting.passCode}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
👉 *HOW TO RESPOND:*
Reply directly to this chat with:
• *ACCEPT* - To approve and confirm appointment
• *DENY* - To decline appointment
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*(You can also reply simply with "1" to Accept or "2" to Deny)*
*BMSCCM Kiosk System*`;

    console.log(`📤 [WhatsApp Sending]: Dispatching appointment card to ${rawPhone}...`);
    const sent = await sendRawWhatsApp(rawPhone, messageText);
    if (sent) {
      console.log(`✅ [WhatsApp Delivered]: Request sent to ${rawPhone}!\n`);
      return { success: true };
    }
    return { success: false };
  } catch (error) {
    console.error('❌ [WhatsApp Error]: Failed to send message:', error.message);
    return { success: false, error: error.message };
  }
}

// DISPATCH APPOINTMENT PASS TO VISITOR
async function sendVisitorWhatsAppAlert(meeting) {
  try {
    let rawPhone = (meeting.visitorPhone || '').replace(/[^0-9]/g, '');
    if (!rawPhone || rawPhone.length < 10) {
      console.warn(`⚠️ [WhatsApp Notice]: Visitor has no valid mobile number (${meeting.visitorPhone}). Pass skipped.`);
      return { success: false, reason: 'Invalid phone' };
    }

    const messageText = 
`🎓 *BMS College of Commerce & Management (BMSCCM)*
*Official Visitor Appointment Pass*

*Visitor Name* ${meeting.visitorName}
 *Faculty:* ${meeting.teacherName} (${meeting.department})
 *Date:* ${meeting.date}
 *Time:* ${meeting.timeSlot} (${meeting.duration} mins)
 *Location:* ${meeting.cabin}
 *Pass Code:* ${meeting.passCode}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
👉 *APPOINTMENT COMPLETION:*
After your ${meeting.duration}-minute appointment, you will receive a follow-up asking if you are done. Reply *YES* or *DONE* to end your session.
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*BMSCCM Kiosk System*`;

    console.log(`📤 [WhatsApp Sending]: Dispatching visitor pass to ${rawPhone}...`);
    const sent = await sendRawWhatsApp(rawPhone, messageText);
    if (sent) {
      console.log(`✅ [WhatsApp Delivered]: Pass sent to visitor at ${rawPhone}!\n`);
      return { success: true };
    }
    return { success: false };
  } catch (error) {
    console.error('❌ [WhatsApp Visitor Error]: Failed to send message:', error.message);
    return { success: false, error: error.message };
  }
}

// In-memory cache to prevent duplicate follow-up prompts within 60 seconds
const recentPromptsCache = new Map();

// AUTOMATED FOLLOW-UP PROMPT DISPATCHED AFTER 15m / 30m DURATION
async function sendAppointmentCompletionPrompt(meeting) {
  try {
    let rawPhone = (meeting.visitorPhone || '').replace(/[^0-9]/g, '');
    if (!rawPhone || rawPhone.length < 10) {
      return false;
    }

    const clean10 = rawPhone.slice(-10);
    const now = Date.now();
    const lastSentTime = recentPromptsCache.get(clean10);

    // Suppress if already dispatched to this phone within the last 60 seconds
    if (lastSentTime && (now - lastSentTime) < 60000) {
      console.log(`ℹ️ [Follow-Up Suppressed]: Already delivered to ${clean10} ${Math.round((now - lastSentTime) / 1000)}s ago. Skipping duplicate.`);
      return true;
    }

    const messageText = 
`🎓 *BMS College of Commerce & Management (BMSCCM)*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Dear *${meeting.visitorName}*,

Are you done with the appointment with *${meeting.teacherName}*?

Please reply directly to this chat with *YES* or *DONE* if your appointment has finished.
━━━━━━━━━━━━━━━━━━━━━━━━━━━
*BMSCCM Kiosk System*`;

    console.log(`⏰ [Dispatching Follow-Up]: Asking ${meeting.visitorName} if appointment with ${meeting.teacherName} is done at ${rawPhone}...`);
    const sent = await sendRawWhatsApp(rawPhone, messageText);
    if (sent) {
      recentPromptsCache.set(clean10, now);
      console.log(`✅ [Follow-Up Delivered]: Prompt successfully delivered to ${rawPhone}!\n`);
    }
    return sent;
  } catch (err) {
    console.error('❌ [sendAppointmentCompletionPrompt Error]:', err.message);
    return false;
  }
}

// 15-MINUTE PRIOR REMINDER DISPATCH
async function sendReminderWhatsApp(meeting) {
  try {
    let rawPhone = (meeting.teacherWhatsapp || meeting.teacherPhone || '').replace(/[^0-9]/g, '');
    const reminderText = `🔔 *BMSCCM Reminder:* Appointment with ${meeting.visitorName} starts at ${meeting.timeSlot} at ${meeting.cabin}.`;
    return await sendRawWhatsApp(rawPhone, reminderText);
  } catch (err) {
    return false;
  }
}

function getWhatsAppStatus() {
  return {
    online: isClientReady,
    qr: latestQrCode,
    syncPercent: lastSyncPercent,
    deviceName: client.info?.pushname || 'BMSCCM Tablet'
  };
}

module.exports = { 
  client,
  sendMeetingWhatsAppAlert, 
  sendVisitorWhatsAppAlert, 
  sendAppointmentCompletionPrompt,
  sendReminderWhatsApp,
  sendRawWhatsApp,
  getWhatsAppStatus
};
