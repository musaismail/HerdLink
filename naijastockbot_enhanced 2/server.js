// server.js
// Main entry point for the NaijaStock WhatsApp bot server
//
// HOW IT WORKS:
//   1. WhatsApp user sends a message
//   2. Twilio receives it and POSTs to our /webhook endpoint
//   3. We parse the message and call handleMessage()
//   4. handleMessage routes to the right handler based on user state
//   5. Handler sends reply back via Twilio WhatsApp API

require('dotenv').config();

const express    = require('express');
const bodyParser = require('body-parser');
const cron       = require('node-cron');
const twilio     = require('twilio');

const { handleMessage }  = require('./bot/router');
const { sendText }       = require('./services/whatsapp');
const { getDb }          = require('./db/database');
const { nowUnix }        = require('./utils/helpers');
const { fromWhatsApp }   = require('./services/whatsapp');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// ─────────────────────────────────────────────────────────────────────────────
// HEALTH CHECK
// ─────────────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status:  'running',
    name:    'NaijaStock WhatsApp Bot',
    version: '1.0.0',
    time:    new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// TWILIO WEBHOOK
// Twilio calls this URL every time a user sends a WhatsApp message
// Set this URL in your Twilio console under:
//   Messaging → Senders → WhatsApp → Sandbox → "When a message comes in"
//   URL: https://your-server.com/webhook
// ─────────────────────────────────────────────────────────────────────────────
app.post('/webhook', async (req, res) => {
  // Respond to Twilio immediately (they have a 15-second timeout)
  res.status(200).send('');

  try {
    // Validate this is actually from Twilio (production security)
    if (process.env.NODE_ENV === 'production') {
      const signature = req.headers['x-twilio-signature'];
      const url       = `${process.env.BASE_URL}/webhook`;
      const valid     = twilio.validateRequest(
        process.env.TWILIO_AUTH_TOKEN,
        signature,
        url,
        req.body
      );
      if (!valid) {
        console.warn('⚠️  Invalid Twilio signature — ignoring request');
        return;
      }
    }

    const from      = req.body.From || '';        // e.g. "whatsapp:+2348012345678"
    const body      = req.body.Body || '';         // Message text
    const numMedia  = parseInt(req.body.NumMedia || '0');

    // Extract any media (photos) sent with the message
    const mediaUrls = [];
    for (let i = 0; i < numMedia; i++) {
      const url = req.body[`MediaUrl${i}`];
      if (url) mediaUrls.push(url);
    }

    if (!from) {
      console.warn('No From in webhook payload');
      return;
    }

    // Clean phone number to consistent format
    const phone = fromWhatsApp(from);

    console.log(`📩 Incoming from ${phone}: "${body}" (${numMedia} media)`);

    // Handle the message (async — we already replied 200 to Twilio)
    await handleMessage(phone, body, mediaUrls);

  } catch (err) {
    console.error('Webhook error:', err);
    // Don't re-throw — we already sent 200 to Twilio
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PAYSTACK WEBHOOK
// Paystack calls this when a payment is confirmed on their end
// Set this URL in Paystack dashboard → Settings → API Keys → Webhooks
// ─────────────────────────────────────────────────────────────────────────────
app.post('/paystack/webhook', async (req, res) => {
  const hash = require('crypto')
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (hash !== req.headers['x-paystack-signature']) {
    return res.status(400).send('Invalid signature');
  }

  res.status(200).send('OK');

  const event = req.body;
  console.log(`💳 Paystack event: ${event.event}`);

  if (event.event === 'charge.success') {
    const reference = event.data.reference;
    const amount    = event.data.amount;   // in kobo

    // Find the transaction by reference
    const db  = getDb();
    const txn = db.prepare('SELECT * FROM transactions WHERE paystack_ref LIKE ?')
      .get(`${reference}%`);

    if (txn && txn.status === 'pending') {
      db.prepare(`
        UPDATE transactions SET
          status        = 'funds_held',
          paystack_status = 'success',
          paid_at       = ?
        WHERE id = ?
      `).run(nowUnix(), txn.id);

      console.log(`✅ Payment confirmed for ${txn.txn_ref}`);
    }
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN ENDPOINTS (add authentication before going to production!)
// ─────────────────────────────────────────────────────────────────────────────
app.get('/admin/stats', (req, res) => {
  const db    = getDb();
  const users = db.prepare('SELECT COUNT(*) as c FROM users').get();
  const listings = db.prepare("SELECT COUNT(*) as c FROM listings WHERE status = 'active'").get();
  const txns  = db.prepare('SELECT COUNT(*) as c, SUM(total_paid) as vol FROM transactions').get();
  const completed = db.prepare("SELECT COUNT(*) as c FROM transactions WHERE status = 'completed'").get();

  res.json({
    users:            users.c,
    active_listings:  listings.c,
    total_transactions: txns.c,
    total_volume_naira: ((txns.vol || 0) / 100).toLocaleString(),
    completed_deals:  completed.c,
  });
});

// Manually send a message (for admin broadcasts)
app.post('/admin/send', async (req, res) => {
  const { phone, message } = req.body;
  if (!phone || !message) return res.status(400).json({ error: 'phone and message required' });
  const result = await sendText(phone, message);
  res.json(result);
});

// ─────────────────────────────────────────────────────────────────────────────
// CRON JOBS
// These run in the background on a schedule
// ─────────────────────────────────────────────────────────────────────────────

// Every hour: check for overdue deliveries
cron.schedule('0 * * * *', async () => {
  const db  = getDb();
  const now = nowUnix();

  // Find orders where seller has exceeded delivery deadline
  const overdue = db.prepare(`
    SELECT t.*, u.name as seller_name, u2.name as buyer_name
    FROM transactions t
    JOIN users u  ON t.seller_phone = u.phone
    JOIN users u2 ON t.buyer_phone  = u2.phone
    WHERE t.status = 'funds_held'
    AND t.delivery_deadline < ?
    AND t.delivery_deadline > 0
  `).all(now);

  for (const txn of overdue) {
    console.log(`⏰ Overdue delivery: ${txn.txn_ref}`);

    await sendText(txn.seller_phone, `⚠️ *URGENT: Delivery Overdue*\n\nTransaction: *${txn.txn_ref}*\n\nYou have exceeded the delivery deadline.\nPlease contact the buyer immediately or the order may be cancelled and funds returned.\n\nReply *MENU* for your dashboard.`);

    await sendText(txn.buyer_phone, `⚠️ *Delivery Update*\n\nThe seller has not confirmed delivery for order *${txn.txn_ref}*.\n\nOur team is following up.\n\nIf you have a problem, reply *2* to open a dispute.`);
  }
});

// Daily at 8am: expire old listings (older than 60 days)
cron.schedule('0 8 * * *', () => {
  const db      = getDb();
  const cutoff  = nowUnix() - (60 * 24 * 3600);
  const expired = db.prepare(`
    UPDATE listings SET status = 'expired'
    WHERE status = 'active' AND created_at < ?
  `).run(cutoff);

  if (expired.changes > 0) {
    console.log(`🗓 Expired ${expired.changes} old listings`);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║     NaijaStock WhatsApp Bot v1.0      ║
  ║                                       ║
  ║  Server:   http://localhost:${PORT}       ║
  ║  Webhook:  POST /webhook              ║
  ║  Health:   GET  /                     ║
  ║  Stats:    GET  /admin/stats          ║
  ╚═══════════════════════════════════════╝
  `);
});

module.exports = app;
