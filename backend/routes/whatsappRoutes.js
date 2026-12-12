const express = require('express');
const router = express.Router();
const controller = require('../controllers/whatsappController');
const { getWhatsAppStatus } = require('../services/whatsappService');

router.post('/reminder', controller.triggerWhatsApp);

router.post('/reload', async (req, res) => {
  try {
    const { client } = require('../services/whatsappService');
    if (client && client.pupPage) {
      await client.pupPage.reload();
      return res.json({ success: true, message: 'WhatsApp Web page reloaded successfully.' });
    }
    return res.status(500).json({ success: false, message: 'PupPage not accessible.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/test-send', async (req, res) => {
  try {
    const { phone, message } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'phone is required' });
    const { sendRawWhatsApp, client } = require('../services/whatsappService');
    let clean = String(phone).replace(/[^0-9]/g, '');
    if (clean.length === 10) clean = '91' + clean;
    const isRegistered = client ? await client.isRegisteredUser(`${clean}@c.us`).catch(e => e.message) : 'client not available';
    const sent = await sendRawWhatsApp(clean, message || '🎓 Test message from BMSCCM Kiosk System');
    return res.json({
      success: Boolean(sent),
      targetPhone: clean,
      chatId: `${clean}@c.us`,
      isRegistered,
      sent
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/status', (req, res) => {
  const status = getWhatsAppStatus();
  const { client } = require('../services/whatsappService');
  res.json({
    success: true,
    ...status,
    qr: Boolean(status.qr),
    connectedWid: client?.info?.wid?._serialized || null,
    connectedNumber: client?.info?.wid?.user || null,
    pushname: client?.info?.pushname || null,
    platform: client?.info?.platform || null
  });
});

// Clean web QR page so WhatsApp can be linked from any browser (locally or on cloud)
router.get('/qr', (req, res) => {
  const status = getWhatsAppStatus();

  if (status.online) {
    return res.send(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>BMS Desk WhatsApp</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#fff;font-family:sans-serif;text-align:center;padding:24px;"><div style="background:#1e293b;border:1px solid #10b981;border-radius:20px;padding:32px;max-width:420px;"><div style="font-size:48px;">✅</div><h2 style="color:#34d399;margin:12px 0 8px;">WhatsApp Gateway Online</h2><p style="color:#cbd5e1;font-size:14px;">Connected to <strong>${status.deviceName}</strong>. Two-way messaging is active.</p></div></body></html>`);
  }

  let svgMarkup = '';
  if (status.qr) {
    try {
      const QRCode = require('qrcode-terminal/vendor/QRCode');
      const QRErrorCorrectLevel = require('qrcode-terminal/vendor/QRCode/QRErrorCorrectLevel');
      const qrObj = new QRCode(-1, QRErrorCorrectLevel.L);
      qrObj.addData(status.qr);
      qrObj.make();
      const count = qrObj.getModuleCount();
      const cell = 6;
      const pad = 16;
      const size = count * cell + pad * 2;
      let rects = '';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qrObj.isDark(r, c)) {
            rects += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" fill="#0f172a"/>`;
          }
        }
      }
      svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="background:#fff;border-radius:16px;margin:16px auto;display:block;">${rects}</svg>`;
    } catch (_) {}
  }

  return res.send(`<!doctype html><html><head><meta http-equiv="refresh" content="4"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Link BMS Desk WhatsApp</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#fff;font-family:sans-serif;text-align:center;padding:24px;"><div style="background:#1e293b;border:1px solid #334155;border-radius:20px;padding:28px;max-width:440px;width:100%;"><h2 style="margin:0 0 8px;color:#38bdf8;">BMS Desk WhatsApp Link</h2>${svgMarkup ? `<p style="color:#cbd5e1;font-size:13px;">Open WhatsApp on phone/tablet &rarr; <b>Linked Devices</b> &rarr; <b>Link a Device</b></p>${svgMarkup}` : `<p style="color:#cbd5e1;font-size:14px;padding:24px 0;">⏳ Starting WhatsApp Gateway... (${status.syncPercent || 0}% synced)<br><small style="color:#94a3b8;">This page refreshes automatically every 4 seconds.</small></p>`}</div></body></html>`);
});

module.exports = router;
