const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

let CLIENT_ID = process.env.GMAIL_CLIENT_ID || '';
let CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET || '';
const CRED_PATH = path.join(__dirname, '..', 'credentials.json');
if (fs.existsSync(CRED_PATH)) {
  try {
    const credData = JSON.parse(fs.readFileSync(CRED_PATH, 'utf8'));
    const web = credData.web || credData.installed || credData;
    if (web.client_id) CLIENT_ID = web.client_id;
    if (web.client_secret) CLIENT_SECRET = web.client_secret;
  } catch (_) {}
}
const CLOUD_BASE = process.env.PUBLIC_URL || process.env.BACKEND_URL || process.env.RENDER_EXTERNAL_URL || (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '');
const REDIRECT_URI = CLOUD_BASE ? `${CLOUD_BASE.replace(/\/+$/, '')}/api/gmail/callback` : 'http://localhost:5000/api/gmail/callback';
const TOKEN_PATH = path.join(__dirname, '..', 'gmail_token.json');

// STEP 1: Redirect user to Google OAuth Consent Screen
router.get('/auth', (req, res) => {
  const scopes = [
    'https://mail.google.com/',
    'https://www.googleapis.com/auth/userinfo.email'
  ].join(' ');

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${encodeURIComponent(CLIENT_ID)}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&response_type=code` +
    `&scope=${encodeURIComponent(scopes)}` +
    `&access_type=offline` +
    `&prompt=consent`;

  res.redirect(authUrl);
});

// STEP 2: Google redirects back here with authorization code
router.get('/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.status(400).send(`<h3>❌ Google Authorization Failed: ${error}</h3>`);
  }

  if (!code) {
    return res.status(400).send('<h3>❌ No authorization code received from Google.</h3>');
  }

  try {
    // Exchange authorization code for refresh & access tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: 'authorization_code'
      })
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.refresh_token) {
      console.error('❌ [Google Token Exchange Error]:', tokenData);
      return res.status(400).send(`
        <div style="font-family: sans-serif; padding: 24px; text-align: center;">
          <h2 style="color: #ef4444;">❌ Failed to obtain Refresh Token</h2>
          <p>${tokenData.error_description || tokenData.error || 'Token exchange failed.'}</p>
          <a href="/api/gmail/auth" style="color: #2563eb;">Try connecting again</a>
        </div>
      `);
    }

    // Retrieve the authorized Gmail address
    let userEmail = 'principal.bmsccm@gmail.com';
    try {
      const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        if (userData.email) userEmail = userData.email;
      }
    } catch (_) {}

    // Save tokens permanently to gmail_token.json
    const savedPayload = {
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: tokenData.refresh_token,
      email: userEmail,
      updatedAt: new Date().toISOString()
    };

    fs.writeFileSync(TOKEN_PATH, JSON.stringify(savedPayload, null, 2), 'utf8');
    console.log(`\n======================================================`);
    console.log(`✅ [Gmail OAuth Connected]: Sender Email -> ${userEmail}`);
    console.log(`📧 Token saved to: ${TOKEN_PATH}`);
    console.log(`======================================================\n`);

    // Reload email service with new transporter
    try {
      const emailService = require('../services/emailService');
      if (emailService && emailService.reloadTransporter) {
        emailService.reloadTransporter();
      }
    } catch (_) {}

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Gmail Connected - BMSCCM Kiosk</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: white; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; text-align: center; }
          .card { background: #1e293b; padding: 40px 30px; border-radius: 24px; border: 1px solid #334155; max-width: 460px; width: 100%; box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
          .badge { font-size: 56px; margin-bottom: 12px; }
          h1 { font-size: 24px; font-weight: 800; color: #4ade80; margin: 0 0 10px 0; }
          p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 10px 0; }
          .account { font-family: monospace; font-size: 15px; font-weight: 700; background: #0f172a; padding: 12px 18px; border-radius: 12px; display: inline-block; margin: 16px 0; color: #38bdf8; border: 1px dashed #38bdf8; }
          .btn { display: inline-block; margin-top: 20px; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">🎉</div>
          <h1>Gmail Connected Successfully!</h1>
          <p>The BMS College Kiosk backend is now authorized to dispatch official consultation confirmation emails.</p>
          <div class="account">${userEmail}</div>
          <p style="font-size: 12px; color: #64748b;">Credentials saved securely in <code>gmail_token.json</code>. You can close this tab and return to the Kiosk.</p>
          <a href="http://localhost:5173" class="btn">Return to Kiosk</a>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    console.error('❌ [Gmail Callback Exception]:', err.message);
    res.status(500).send(`<h3>Server error during token exchange: ${err.message}</h3>`);
  }
});

// STEP 3: Status check
router.get('/status', (req, res) => {
  if (fs.existsSync(TOKEN_PATH)) {
    try {
      const data = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
      return res.json({ connected: true, email: data.email, updatedAt: data.updatedAt });
    } catch (_) {}
  }
  return res.json({ connected: false, authUrl: 'http://localhost:5000/api/gmail/auth' });
});

module.exports = router;