// services/whatsapp.js
// Sends WhatsApp messages via Twilio
// Every outbound message goes through here

const twilio = require('twilio');

let client;

function getClient() {
  if (!client) {
    client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
  return client;
}

// Format a phone number to WhatsApp format
// Input:  '08012345678' or '+2348012345678'
// Output: 'whatsapp:+2348012345678'
function toWhatsApp(phone) {
  if (phone.startsWith('whatsapp:')) return phone;
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0')) cleaned = '234' + cleaned.slice(1);
  if (!cleaned.startsWith('234')) cleaned = '234' + cleaned;
  return `whatsapp:+${cleaned}`;
}

function fromWhatsApp(phone) {
  return phone.replace('whatsapp:', '').replace('+', '');
}

// ─────────────────────────────────────────────────────────────────────────────
// SEND TEXT MESSAGE
// ─────────────────────────────────────────────────────────────────────────────
async function sendText(to, text) {
  try {
    const message = await getClient().messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to:   toWhatsApp(to),
      body: text,
    });
    console.log(`📤 Sent to ${to}: ${message.sid}`);
    return { success: true, sid: message.sid };
  } catch (err) {
    console.error(`❌ Send failed to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SEND MESSAGE WITH MEDIA (for listing photos)
// ─────────────────────────────────────────────────────────────────────────────
async function sendMedia(to, text, mediaUrl) {
  try {
    const message = await getClient().messages.create({
      from:     process.env.TWILIO_WHATSAPP_NUMBER,
      to:       toWhatsApp(to),
      body:     text,
      mediaUrl: [mediaUrl],
    });
    return { success: true, sid: message.sid };
  } catch (err) {
    console.error(`❌ Media send failed to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFY ADMIN
// Sends alerts to the platform owner for disputes, big transactions, etc.
// ─────────────────────────────────────────────────────────────────────────────
async function notifyAdmin(text) {
  if (!process.env.ADMIN_WHATSAPP) return;
  return sendText(process.env.ADMIN_WHATSAPP, `🔔 *Admin Alert*\n\n${text}`);
}

module.exports = { sendText, sendMedia, notifyAdmin, toWhatsApp, fromWhatsApp };
