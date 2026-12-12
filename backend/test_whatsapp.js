const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

console.log('\n======================================================');
console.log('🚀 [1/3] Initializing WhatsApp Gateway on Clean Session...');
console.log('⏳ Launching browser (using .kiosk_auth). Please wait 5-8 seconds...');
console.log('======================================================\n');

const client = new Client({
  // Using a brand-new folder path so locked files are completely ignored
  authStrategy: new LocalAuth({ dataPath: './.kiosk_auth' }),
  puppeteer: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu'
    ]
  }
});

// Show QR Code
client.on('qr', (qr) => {
  console.log('\n======================================================');
  console.log('📲 [2/3] SCAN THIS FRESH QR CODE WITH YOUR TABLET:');
  console.log('WhatsApp -> 3 dots -> Linked Devices -> Link a Device');
  console.log('======================================================\n');
  qrcode.generate(qr, { small: true });
});

// Show Authentication Progress
client.on('authenticated', () => {
  console.log('🔐 [2/3] Authenticated! Device linked successfully.');
  console.log('⏳ Syncing chats with WhatsApp servers...');
});

client.on('loading_screen', (percent, message) => {
  console.log(`⏳ Loading: ${percent}% - ${message}`);
});

// Connected and Ready
client.on('ready', () => {
  console.log('\n======================================================');
  console.log('✅ [3/3] WHATSAPP GATEWAY IS 100% ONLINE AND WORKING!');
  console.log(`Connected to: ${client.info?.pushname || 'Tablet WhatsApp'}`);
  console.log('======================================================\n');
  console.log('👉 Success! Press Ctrl + C to exit this test.');
});

client.on('auth_failure', (msg) => {
  console.error('❌ Authentication failed:', msg);
});

client.on('disconnected', (reason) => {
  console.warn('⚠️ Disconnected:', reason);
});

client.initialize().catch((err) => {
  console.error('❌ Initialization error:', err.message);
});