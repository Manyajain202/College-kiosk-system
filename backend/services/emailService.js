/**
 * Strict Teacher Email Dispatcher for BMSCCM Kiosk
 * - Includes Multi-part Plain Text + HTML for maximum inbox deliverability.
 * - Delivers [✅ ACCEPT] and [❌ DECLINE] buttons ONLY to the Teacher's inbox.
 * - Delivers a sent audit receipt (WITHOUT buttons) to bmsccm26@gmail.com for college records.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const nodemailer = require('nodemailer');

function getLocalIp() {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/https?:\/\//, '').replace(/\/$/, '');
  if (process.env.BACKEND_URL) return process.env.BACKEND_URL.replace(/https?:\/\//, '').replace(/\/$/, '');
  if (process.env.RENDER_EXTERNAL_URL) return process.env.RENDER_EXTERNAL_URL.replace(/https?:\/\//, '').replace(/\/$/, '');
  if (process.env.RAILWAY_PUBLIC_DOMAIN) return process.env.RAILWAY_PUBLIC_DOMAIN.replace(/https?:\/\//, '').replace(/\/$/, '');

  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(interfaces)) {
    const lower = name.toLowerCase();
    // Exclude virtual adapters, hyper-v, wsl, and Windows Mobile Hotspot adapter subnet 192.168.137.*
    if (lower.includes('vethernet') || lower.includes('virtual') || lower.includes('wsl') || lower.includes('loopback') || lower.includes('bluetooth')) {
      continue;
    }
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        if (iface.address.startsWith('192.168.137.')) continue;
        candidates.push({ name: lower, address: iface.address });
      }
    }
  }

  // Prioritize active Wi-Fi or local Ethernet adapter
  const wifi = candidates.find(c => c.name.includes('wi-fi') || c.name.includes('wireless') || c.name.includes('ethernet'));
  if (wifi) return wifi.address;
  if (candidates.length > 0) return candidates[0].address;

  return 'localhost';
}

function getPublicBaseUrl() {
  const cloudUrl = process.env.PUBLIC_URL || process.env.BACKEND_URL || process.env.RENDER_EXTERNAL_URL;
  if (cloudUrl) return cloudUrl.replace(/\/+$/, '');
  if (process.env.RAILWAY_PUBLIC_DOMAIN) {
    return `https://${process.env.RAILWAY_PUBLIC_DOMAIN.replace(/https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  return `http://${getLocalIp()}:${process.env.PORT || 5000}`;
}

let CLIENT_ID = process.env.GMAIL_CLIENT_ID || '';
let CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET || '';
const TOKEN_PATH = path.join(__dirname, '..', 'gmail_token.json');
const CRED_PATH = path.join(__dirname, '..', 'credentials.json');

if (fs.existsSync(CRED_PATH)) {
  try {
    const credData = JSON.parse(fs.readFileSync(CRED_PATH, 'utf8'));
    const web = credData.web || credData.installed || credData;
    if (web.client_id) CLIENT_ID = web.client_id;
    if (web.client_secret) CLIENT_SECRET = web.client_secret;
  } catch (_) {}
}

let transporter = null;
let senderEmail = 'bmsccm26@gmail.com';

function getSmtpTransporter() {
  const user = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
  let pass = (process.env.SMTP_PASS || process.env.EMAIL_PASS || '').trim();
  if (pass.includes('#')) pass = pass.split('#')[0].trim();
  pass = pass.replace(/\s+/g, '');
  if (user && pass && pass.length >= 8) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });
  }
  return null;
}

function logOAuthExpiryNotice() {
  console.error(`\n======================================================`);
  console.error(`🚨 [GMAIL OAUTH TOKEN EXPIRED]: Token has expired.`);
  console.error(`👉 Re-activate in 5 seconds by opening this URL in your browser:`);
  console.error(`   http://localhost:5000/api/gmail/auth`);
  console.error(`   (Or click "Link Gmail" in the Admin Dashboard)`);
  console.error(`======================================================\n`);
}

function initEmailTransporter() {
  try {
    // 1. Prioritize permanent Google App Password (never expires, 100% stable for college operations)
    const smtp = getSmtpTransporter();
    if (smtp) {
      senderEmail = (process.env.SMTP_USER || process.env.EMAIL_USER || senderEmail).trim();
      transporter = smtp;
      console.log(`📧 [Gmail SMTP Active]: Dispatching FROM college gateway <${senderEmail}>`);
      return;
    }

    if (fs.existsSync(TOKEN_PATH)) {
      try {
        const tokenData = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
        if (tokenData && tokenData.refresh_token) {
          senderEmail = tokenData.email || senderEmail;
          transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
              type: 'OAuth2',
              user: senderEmail,
              clientId: CLIENT_ID,
              clientSecret: CLIENT_SECRET,
              refreshToken: tokenData.refresh_token
            }
          });
          console.log(`📧 [Gmail OAuth2 Active]: Dispatching FROM college gateway <${senderEmail}>`);
          return;
        }
      } catch (e) {
        console.warn('⚠️ [Token Parse Error]:', e.message);
      }
    }

    if (process.env.GMAIL_REFRESH_TOKEN) {
      senderEmail = process.env.GMAIL_EMAIL || senderEmail;
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          type: 'OAuth2',
          user: senderEmail,
          clientId: process.env.GMAIL_CLIENT_ID || CLIENT_ID,
          clientSecret: process.env.GMAIL_CLIENT_SECRET || CLIENT_SECRET,
          refreshToken: process.env.GMAIL_REFRESH_TOKEN
        }
      });
      console.log(`📧 [Gmail OAuth2 Active via Env]: Dispatching FROM <${senderEmail}>`);
      return;
    }

    console.log(`📧 [Gmail Setup Pending]: Configure EMAIL_USER and EMAIL_PASS in backend/.env`);
  } catch (err) {
    console.warn('⚠️ [Email Service Init Warning]:', err.message);
  }
}

initEmailTransporter();

function reloadTransporter() {
  initEmailTransporter();
}

async function dispatchMail(mailOptions) {
  if (!transporter) initEmailTransporter();
  if (!transporter) {
    throw new Error('Gmail transporter not configured. Re-authorize at http://localhost:5000/api/gmail/auth');
  }

  try {
    return await transporter.sendMail(mailOptions);
  } catch (err) {
    const msg = err?.message || '';
    if (msg.includes('invalid_grant') || msg.includes('Token has been expired') || msg.includes('revoked')) {
      logOAuthExpiryNotice();
    }
    const smtp = getSmtpTransporter();
    if (smtp) {
      try {
        console.log('🔄 [Gmail Fallback]: Attempting dispatch via permanent App Password SMTP...');
        return await smtp.sendMail(mailOptions);
      } catch (smtpErr) {
        console.warn('⚠️ [SMTP Fallback Error]:', smtpErr.message);
      }
    }
    throw err;
  }
}

async function sendMeetingEmailAlert(meeting) {
  const recipient = (meeting.teacherEmail || '').trim();
  const baseUrl = getPublicBaseUrl();

  if (!recipient) {
    console.warn(`⚠️ [Email Skipped]: Teacher "${meeting.teacherName}" has no email configured. No email sent.`);
    return { success: false, reason: 'No teacher email configured' };
  }

  // Prevent sending to default principal email if the teacher is not the Principal
  const isPrincipal = meeting.teacherName && (
    meeting.teacherName.toLowerCase().includes('pankaj') ||
    meeting.teacherName.toLowerCase().includes('principal')
  );
  if (!isPrincipal && recipient.toLowerCase().includes('principal.bmsccm@gmail.com')) {
    console.warn(`⚠️ [Email Blocked]: Default principal email blocked for "${meeting.teacherName}".`);
    return { success: false, reason: 'Default email blocked' };
  }

  if (!transporter) {
    console.log(`📧 [Email Standby]: Alert for ${meeting.teacherName} <${recipient}> is pending OAuth authorization.`);
    return { success: true, simulated: true };
  }

  try {
    // 1. PRIMARY EMAIL TO THE TEACHER (RECEIVER) - CONTAINS [ACCEPT] AND [DECLINE] BUTTONS
    const teacherMailOptions = {
      from: `"BMSCCM Kiosk System" <${senderEmail}>`,
      replyTo: senderEmail,
      to: recipient,
      subject: `BMSCCM Consultation Request: ${meeting.visitorName} (Pass: ${meeting.passCode})`,
      text: 
`BMS COLLEGE OF COMMERCE & MANAGEMENT
Campus Entrance Consultation Pass

Dear ${meeting.teacherName},

A visitor has registered an in-person consultation request with you:
• Visitor Name: ${meeting.visitorName}
• Visitor Mobile: ${meeting.visitorPhone}
• Purpose: "${meeting.purpose}"
• Date & Time: ${meeting.date} at ${meeting.timeSlot} (${meeting.duration} mins)
• Cabin: ${meeting.cabin}
• Pass Code: ${meeting.passCode}

To respond, reply ACCEPT or DENY on WhatsApp, or click the links below:
Accept: ${baseUrl}/api/meetings/respond/${meeting.passCode}/accepted
Decline: ${baseUrl}/api/meetings/respond/${meeting.passCode}/denied

BMS College of Commerce & Management Entrance Kiosk Gateway
Basavanagudi, Bengaluru, Karnataka 560019`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          
          <div style="background: linear-gradient(135deg, #1e3a8a, #3b82f6); padding: 26px 24px; text-align: center; color: #ffffff;">
            <h1 style="margin: 0; font-size: 20px; font-weight: 800;">BMS College of Commerce & Management</h1>
            <p style="margin: 6px 0 0 0; font-size: 13px; color: #bfdbfe; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">Campus Entrance Consultation Pass</p>
          </div>

          <div style="padding: 24px;">
            <p style="font-size: 15px; color: #1e293b; margin-top: 0;">Dear <strong>${meeting.teacherName}</strong>,</p>
            <p style="font-size: 14px; color: #475569; line-height: 1.5;">
              A visitor has registered an in-person consultation request with you at the campus entrance kiosk:
            </p>

            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 20px 0;">
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr>
                  <td style="padding: 6px 0; color: #64748b; width: 140px;"><strong>Visitor Name:</strong></td>
                  <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${meeting.visitorName}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;"><strong> Visitor Mobile:</strong></td>
                  <td style="padding: 6px 0; color: #2563eb; font-family: monospace;">${meeting.visitorPhone}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;"><strong> Purpose:</strong></td>
                  <td style="padding: 6px 0; color: #0f172a; font-style: italic;">"${meeting.purpose}"</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;"><strong> Date & Time:</strong></td>
                  <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${meeting.date} at ${meeting.timeSlot} (${meeting.duration} mins)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;"><strong>Cabin Location:</strong></td>
                  <td style="padding: 6px 0; color: #0f172a;">${meeting.cabin}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b;"><strong>Kiosk Pass Code:</strong></td>
                  <td style="padding: 6px 0; color: #0284c7; font-weight: bold; font-family: monospace; font-size: 15px;">${meeting.passCode}</td>
                </tr>
              </table>
            </div>

            <!-- ACTION BUTTONS FOR TEACHER -->
            <div style="text-align: center; margin: 28px 0 20px 0;">
              <p style="font-size: 13px; font-weight: bold; color: #475569; text-transform: uppercase; margin-bottom: 14px;">👉 CHOOSE YOUR RESPONSE:</p>
              <a href="${baseUrl}/api/meetings/respond/${meeting.passCode}/accepted" style="background: #16a34a; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; margin-right: 10px;">✅ ACCEPT</a>
              <a href="${baseUrl}/api/meetings/respond/${meeting.passCode}/denied" style="background: #dc2626; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block;">❌ DECLINE</a>
            </div>

            <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 14px;">
              BMS College of Commerce & Management Entrance Kiosk Gateway<br>
              Basavanagudi, Bengaluru, Karnataka 560019
            </p>
          </div>

        </div>
      `
    };

    const info = await dispatchMail(teacherMailOptions);
    console.log(`📧 [Delivered to Teacher]: Sent consultation pass to ${meeting.teacherName} <${recipient}> (ID: ${info.messageId})`);

    // 2. AUDIT LOG EMAIL TO SENDER (bmsccm26@gmail.com) - WITHOUT ACTION BUTTONS
    if (senderEmail && senderEmail !== recipient) {
      try {
        await dispatchMail({
          from: `"BMSCCM Gateway" <${senderEmail}>`,
          to: senderEmail,
          subject: `📤 [Sent Notice] Consultation Pass ${meeting.passCode} Transmitted to ${meeting.teacherName}`,
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #cbd5e1; border-radius: 12px;">
              <h3 style="color: #1e3a8a; margin-top: 0;">📤 Consultation Notice Dispatched</h3>
              <p style="font-size: 14px; color: #334155;">
                A consultation pass has been generated and dispatched to faculty member <strong>${meeting.teacherName}</strong> at <code>${recipient}</code>.
              </p>
              <ul style="font-size: 13px; color: #475569;">
                <li><strong>Visitor Name:</strong> ${meeting.visitorName} (${meeting.visitorPhone})</li>                
                <li><strong>Slot:</strong> ${meeting.date} at ${meeting.timeSlot}</li>
                <li><strong>Status:</strong> Awaiting faculty response via WhatsApp / Email.</li>
              </ul>
              <p style="font-size: 12px; color: #94a3b8;">This is an automated dispatch audit copy for college records.</p>
            </div>
          `
        });
        console.log(`📋 [Dispatch Audit Log]: Sent dispatch record to college account <${senderEmail}>`);
      } catch (_) {}
    }

    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.warn(`⚠️ [Gmail Send Warning]: Failed to dispatch to ${recipient}: ${err.message}`);
    return { success: false, error: err.message };
  }
}

// DAILY VISITOR REPORT EMAIL DISPATCHER
async function sendDailyReportEmail(recipient, teacherName, dateStr, reportData) {
  try {
    if (!transporter) initEmailTransporter();
    if (!transporter) {
      return { success: false, reason: 'Gmail transporter not configured' };
    }

    const { totalVisitors, completedCount, acceptedCount, pendingCount, meetings } = reportData;

    let rowsHtml = '';
    (meetings || []).forEach((m, idx) => {
      let statusBg = '#fef3c7';
      let statusText = '#92400e';
      let statusName = 'Scheduled';
      if (m.status === 'completed') {
        statusBg = '#dcfce7';
        statusText = '#166534';
        statusName = 'Completed';
      } else if (m.status === 'accepted') {
        statusBg = '#e0f2fe';
        statusText = '#0369a1';
        statusName = 'Accepted';
      } else if (m.status === 'denied') {
        statusBg = '#fee2e2';
        statusText = '#991b1b';
        statusName = 'Declined';
      }

      rowsHtml += `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 8px; font-size: 13px; font-weight: 600; color: #1e293b;">${idx + 1}. ${m.visitorName}</td>
          <td style="padding: 10px 8px; font-size: 12px; color: #475569;">${m.visitorCategory || 'Visitor'}</td>
          <td style="padding: 10px 8px; font-size: 12px; color: #475569;">${m.timeSlot} (${m.duration || 15}m)</td>
          <td style="padding: 10px 8px; font-size: 12px; color: #334155;">${m.purpose || 'Appointment'}</td>
          <td style="padding: 10px 8px;">
            <span style="background: ${statusBg}; color: ${statusText}; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px;">
              ${statusName}
            </span>
          </td>
        </tr>
      `;
    });

    const mailOptions = {
      from: `"BMSCCM Kiosk Gateway" <${senderEmail}>`,
      to: recipient,
      subject: `📋 Daily Visitor Appointment Report - ${teacherName} (${dateStr})`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06);">
          <div style="background: #1e3a8a; padding: 24px; color: #ffffff; text-align: center;">
            <h2 style="margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px;">BMS COLLEGE OF COMMERCE & MANAGEMENT</h2>
            <p style="margin: 6px 0 0 0; font-size: 13px; color: #93c5fd;">Campus Entrance Kiosk System</p>
          </div>

          <div style="padding: 24px;">
            <div style="border-bottom: 2px solid #f1f5f9; padding-bottom: 16px; margin-bottom: 20px;">
              <h3 style="margin: 0; font-size: 18px; color: #0f172a;">📋 End-of-Day Visitor Appointment Report</h3>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">
                <strong>Faculty:</strong> ${teacherName} | <strong>Date:</strong> ${dateStr}
              </p>
            </div>

            <!-- Stats summary -->
            <div style="display: flex; gap: 12px; margin-bottom: 24px;">
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; text-align: center; flex: 1;">
                <div style="font-size: 22px; font-weight: 800; color: #2563eb;">${totalVisitors}</div>
                <div style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600;">Total Visitors</div>
              </div>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; text-align: center; flex: 1;">
                <div style="font-size: 22px; font-weight: 800; color: #16a34a;">${completedCount}</div>
                <div style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600;">Completed</div>
              </div>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; text-align: center; flex: 1;">
                <div style="font-size: 22px; font-weight: 800; color: #f59e0b;">${acceptedCount + pendingCount}</div>
                <div style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600;">Active / Pending</div>
              </div>
            </div>

            <!-- Visitor Table -->
            <table style="width: 100%; border-collapse: collapse; text-align: left; margin-bottom: 20px;">
              <thead>
                <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                  <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #64748b;">Visitor</th>
                  <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #64748b;">Category</th>
                  <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #64748b;">Slot</th>
                  <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #64748b;">Purpose</th>
                  <th style="padding: 8px; font-size: 11px; text-transform: uppercase; color: #64748b;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>

            <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 14px;">
              BMS College of Commerce & Management Entrance Kiosk Gateway<br>
              Basavanagudi, Bengaluru, Karnataka 560019
            </p>
          </div>
        </div>
      `
    };

    const info = await dispatchMail(mailOptions);
    console.log(`📧 [Daily Report Email Delivered]: Sent report to ${teacherName} <${recipient}> (ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.warn(`⚠️ [Daily Report Email Warning for ${recipient}]: ${err.message}`);
    return { success: false, error: err.message };
  }
}

module.exports = { sendMeetingEmailAlert, sendDailyReportEmail, reloadTransporter };