// bot/handlers/shared.js

const { STATES, setState, setLanguage, updateData, resetSession } = require('../session');
const { sendText }    = require('../../services/whatsapp');
const { msg }         = require('../messages');
const { getDb }       = require('../../db/database');
const { calcRating, ANIMAL_TYPES } = require('../../utils/helpers');

// ─────────────────────────────────────────────────────────────────────────────
// LANGUAGE SELECTION
// ─────────────────────────────────────────────────────────────────────────────
async function handleLanguagePick(phone, session, input) {
  const langMap = {
    '1': 'en', 'ENGLISH': 'en',
    '2': 'ha', 'HAUSA': 'ha',
    '3': 'yo', 'YORUBA': 'yo',
    '4': 'ig', 'IGBO': 'ig',
  };
  const lang = langMap[input];

  if (!lang) {
    await sendText(phone, msg('WELCOME', 'en'));
    return;
  }

  setLanguage(phone, lang);
  setState(phone, STATES.MAIN_MENU);
  await sendText(phone, msg('MAIN_MENU', lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN MENU
// ─────────────────────────────────────────────────────────────────────────────
async function handleMainMenu(phone, session, input) {
  const db   = getDb();
  const lang = session.lang;

  switch (input) {
    case '1':
    case 'SEARCH':
    case 'BUY':
      setState(phone, STATES.SEARCH_PICK_TYPE);
      await sendText(phone, msg('SEARCH_PICK_TYPE', lang));
      break;

    case '2':
    case 'SELL': {
      const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
      if (user && user.bank_account) {
        setState(phone, STATES.SELLER_DASHBOARD);
        const rating    = calcRating(user.rating_sum, user.rating_count);
        const listings  = db.prepare(`SELECT COUNT(*) as c FROM listings WHERE seller_phone = ? AND status = 'active'`).get(phone);
        const sales     = db.prepare(`SELECT COUNT(*) as c FROM transactions WHERE seller_phone = ? AND status = 'completed'`).get(phone);
        const earned    = db.prepare(`SELECT SUM(animal_price) as s FROM transactions WHERE seller_phone = ? AND status = 'completed'`).get(phone);
        await sendText(phone, msg('SELLER_DASHBOARD', lang, {
          name:           user.name,
          verified:       user.nin_verified,
          rating,
          reviews:        user.rating_count,
          activeListings: listings.c,
          totalSales:     sales.c,
          totalEarned:    ((earned.s || 0) / 100).toLocaleString('en-NG'),
        }));
      } else {
        setState(phone, STATES.REG_NAME);
        await sendText(phone, msg('REG_WELCOME', lang));
      }
      break;
    }

    case '3':
    case 'LOGISTICS':
    case 'DELIVERY':
      await sendText(phone, msg('LOGISTICS_MENU', lang));
      break;

    case '4':
    case 'STATUS': {
      const txn = db.prepare(`
        SELECT t.*, l.breed, l.animal_type FROM transactions t
        JOIN listings l ON t.listing_id = l.id
        WHERE t.buyer_phone = ? OR t.seller_phone = ?
        ORDER BY t.created_at DESC LIMIT 1
      `).get(phone, phone);

      if (!txn) {
        await sendText(phone, `📦 *No orders yet.*\n\nReply *1* to search or *2* to sell.`);
      } else {
        const statusMap = {
          pending:              '⏳ Awaiting payment',
          payment_received:     '✅ Payment received',
          funds_held:           '🔒 Funds in escrow',
          delivery_confirmed:   '📦 Delivery confirmed',
          completed:            '✅ Completed',
          disputed:             '⚠️ In dispute',
        };
        await sendText(phone, `📦 *Latest Order: ${txn.txn_ref}*\n\n🐄 ${txn.breed} ${txn.animal_type}\n💰 ₦${(txn.animal_price / 100).toLocaleString()}\n📊 Status: ${statusMap[txn.status] || txn.status}\n\nReply *MENU* for main menu.`);
      }
      break;
    }

    case '5':
    case 'WALLET': {
      const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
      if (!user) {
        await sendText(phone, `💰 *Wallet*\n\nYou don't have a seller account yet.\nReply *2* to register.`);
      } else {
        const pending  = db.prepare(`SELECT SUM(animal_price) as s FROM transactions WHERE seller_phone = ? AND status IN ('funds_held','delivery_confirmed')`).get(phone);
        const released = db.prepare(`SELECT SUM(animal_price) as s FROM transactions WHERE seller_phone = ? AND status = 'completed'`).get(phone);
        await sendText(phone, `💰 *Your Wallet*\n━━━━━━━━━━━━━━━\n🔒 In escrow (pending): ₦${((pending.s||0)/100).toLocaleString()}\n✅ Total released:       ₦${((released.s||0)/100).toLocaleString()}\n━━━━━━━━━━━━━━━\n🏦 ${user.bank_name || 'No bank set'} · ${user.bank_account || ''}\n\nReply *MENU* to go back.`);
      }
      break;
    }

    case '6':
    case 'ALERTS': {
      // Show price alerts menu
      const alerts = db.prepare(`SELECT * FROM price_alerts WHERE phone = ? AND is_active = 1`).all(phone);
      if (!alerts.length) {
        setState(phone, STATES.ALERT_PICK_TYPE);
        await sendText(phone, msg('ALERT_SETUP', lang));
      } else {
        let alertList = `🔔 *Your Price Alerts*\n━━━━━━━━━━━━━━━\n`;
        alerts.forEach((a, i) => {
          alertList += `${i+1}. ${a.animal_type}${a.max_price ? ` up to ₦${a.max_price.toLocaleString()}` : ' (any price)'}${a.location_state ? ` in ${a.location_state}` : ''}\n`;
        });
        alertList += `━━━━━━━━━━━━━━━\n\nReply *NEWALERT* to add one or *DELALERTS* to delete all.`;
        await sendText(phone, alertList);
      }
      break;
    }

    case '7':
    case 'HELP':
      await sendText(phone, msg('HELP', lang));
      break;

    default:
      await sendText(phone, msg('MAIN_MENU', lang));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGISTICS MENU HANDLING (from main menu option 3)
// ─────────────────────────────────────────────────────────────────────────────
async function handleLogisticsMenu(phone, session, input) {
  const lang = session.lang;
  const db   = getDb();

  switch (input) {
    case '1': {
      // Request delivery — find their most recent paid transaction
      const txn = db.prepare(`
        SELECT t.*, l.animal_type, l.weight_kg, l.breed, l.location_state, l.location_lga
        FROM transactions t JOIN listings l ON t.listing_id = l.id
        WHERE t.buyer_phone = ? AND t.status IN ('funds_held','payment_received')
          AND t.logistics_job_id IS NULL
        ORDER BY t.created_at DESC LIMIT 1
      `).get(phone);

      if (!txn) {
        await sendText(phone, `📦 No pending orders needing delivery.\n\nIf you just paid, reply *STATUS* to check.\n\nReply *MENU* for main menu.`);
      } else {
        updateData(phone, { logisticsTxnRef: txn.txn_ref });
        setState(phone, STATES.LOGISTICS_REQUEST_ADDRESS);
        await sendText(phone, `🚚 *Arrange Delivery for ${txn.breed || txn.animal_type}*\n\nPickup will be from: *${txn.location_state}*\n\nWhat is your *delivery state and address*?\n\n_Example: Lagos, 14 Bode Thomas Street, Surulere_`);
      }
      break;
    }

    case '2': {
      // Register as logistics provider
      const existing = db.prepare('SELECT * FROM logistics_providers WHERE phone = ?').get(phone);
      if (existing) {
        updateData(phone, {});
        setState(phone, STATES.LOG_DASHBOARD);
        const logHandler = require('./logistics');
        await logHandler.handleDashboard(phone, session, 'LOGDASH');
      } else {
        setState(phone, STATES.LOG_REG_NAME);
        await sendText(phone, msg('LOG_REG_WELCOME', lang));
      }
      break;
    }

    case '3': {
      // Driver dashboard
      const provider = db.prepare('SELECT * FROM logistics_providers WHERE phone = ?').get(phone);
      if (!provider) {
        await sendText(phone, `You are not registered as a logistics provider.\n\nReply *2* to register.`);
      } else {
        setState(phone, STATES.LOG_DASHBOARD);
        const logHandler = require('./logistics');
        await logHandler.handleDashboard(phone, session, 'LOGDASH');
      }
      break;
    }

    case '4': {
      // Track delivery
      const jobs = db.prepare(`
        SELECT * FROM delivery_jobs
        WHERE (buyer_phone = ? OR seller_phone = ?) AND status NOT IN ('cancelled')
        ORDER BY created_at DESC LIMIT 3
      `).all(phone, phone);

      if (!jobs.length) {
        await sendText(phone, `🔍 No active deliveries found.\n\nReply *MENU* for main menu.`);
      } else {
        let track = `🔍 *Your Deliveries:*\n━━━━━━━━━━━━━━━\n`;
        const statusEmoji = { open:'🟡', assigned:'🔵', picked_up:'🚛', in_transit:'🚛', delivered:'✅', cancelled:'❌' };
        jobs.forEach(j => {
          track += `${statusEmoji[j.status]||'⚪'} *${j.job_ref}*\n${j.animal_type} | ${j.pickup_state} → ${j.delivery_state}\nStatus: *${j.status.replace(/_/g,' ')}*\n━━━━━━━━━━━━━━━\n`;
        });
        await sendText(phone, track);
      }
      break;
    }

    case '5':
    default:
      setState(phone, STATES.MAIN_MENU);
      await sendText(phone, msg('MAIN_MENU', lang));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PRICE ALERTS
// ─────────────────────────────────────────────────────────────────────────────
async function handleAlertPickType(phone, session, input) {
  const lang = session.lang;
  const type = ANIMAL_TYPES[input];
  if (!type) {
    await sendText(phone, `Please reply with a number 1–6.`);
    return;
  }
  updateData(phone, { alertType: type });
  setState(phone, STATES.ALERT_SET_PRICE);
  await sendText(phone, msg('ALERT_SET_MAX_PRICE', lang, { type }));
}

async function handleAlertSetPrice(phone, session, input) {
  const db   = getDb();
  const lang = session.lang;
  const { alertType } = session.data;

  let maxPrice = null;
  if (input.toUpperCase() !== 'ANY') {
    maxPrice = parseInt(input.replace(/[₦,\s]/g, ''));
    if (isNaN(maxPrice) || maxPrice <= 0) {
      await sendText(phone, `Please send a valid number or *ANY*.`);
      return;
    }
  }

  // Ensure user record exists
  db.prepare(`INSERT OR IGNORE INTO users (phone, role) VALUES (?, 'buyer')`).run(phone);

  db.prepare(`
    INSERT INTO price_alerts (phone, animal_type, max_price)
    VALUES (?, ?, ?)
  `).run(phone, alertType, maxPrice);

  setState(phone, STATES.MAIN_MENU);
  await sendText(phone, msg('ALERT_SAVED', lang, {
    type: alertType,
    maxPrice: maxPrice ? maxPrice.toLocaleString() : null,
    state: null,
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// TRIGGER PRICE ALERTS (called when new listing is posted)
// ─────────────────────────────────────────────────────────────────────────────
async function triggerPriceAlerts(listing) {
  const db = getDb();
  const priceNaira = listing.price / 100;

  const alerts = db.prepare(`
    SELECT pa.*, u.lang FROM price_alerts pa
    LEFT JOIN users u ON pa.phone = u.phone
    WHERE pa.animal_type = ?
      AND pa.is_active = 1
      AND (pa.max_price IS NULL OR pa.max_price >= ?)
      AND (pa.location_state IS NULL OR pa.location_state = ?)
      AND pa.phone != ?
  `).all(listing.animal_type, priceNaira, listing.location_state, listing.seller_phone);

  for (const alert of alerts) {
    try {
      await sendText(alert.phone, msg('NEW_LISTING_ALERT', alert.lang || 'en', {
        type:     listing.animal_type,
        name:     `${listing.breed || ''} ${listing.animal_type}`.trim(),
        location: `${listing.location_lga || ''}, ${listing.location_state}`.replace(/^, /, ''),
        age:      listing.age_text || 'N/A',
        weight:   listing.weight_kg || 'N/A',
        price:    priceNaira.toLocaleString('en-NG'),
        ref:      listing.listing_ref,
        verified: false,
      }));

      db.prepare(`UPDATE price_alerts SET notified_count = notified_count + 1 WHERE id = ?`).run(alert.id);
    } catch (e) {
      console.error(`Alert send failed for ${alert.phone}:`, e.message);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// REVIEW FLOW
// ─────────────────────────────────────────────────────────────────────────────
async function handleReviewRating(phone, session, input) {
  const rating = parseInt(input);
  const lang   = session.lang;
  if (isNaN(rating) || rating < 1 || rating > 5) {
    await sendText(phone, `Reply with a number 1–5.\n\n1️⃣⭐  2️⃣⭐⭐  3️⃣⭐⭐⭐  4️⃣⭐⭐⭐⭐  5️⃣⭐⭐⭐⭐⭐`);
    return;
  }
  updateData(phone, { reviewRating: rating });
  setState(phone, STATES.REVIEW_COMMENT);
  await sendText(phone, `${'⭐'.repeat(rating)} *${rating} star${rating > 1 ? 's' : ''}*\n\nLeave a short comment? (Optional)\n\nOr reply *SKIP* to finish.`);
}

async function handleReviewComment(phone, session, text) {
  const db      = getDb();
  const lang    = session.lang;
  const { txnRef, reviewRating, revieweePhone } = session.data;
  const comment = text.toUpperCase() === 'SKIP' ? null : text;

  try {
    db.prepare(`
      INSERT OR IGNORE INTO reviews (txn_ref, reviewer_phone, reviewee_phone, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(txnRef, phone, revieweePhone, reviewRating, comment);
    db.prepare(`
      UPDATE users SET rating_sum = rating_sum + ?, rating_count = rating_count + 1
      WHERE phone = ?
    `).run(reviewRating, revieweePhone);
  } catch (e) {
    console.error('Review save error:', e.message);
  }

  setState(phone, STATES.MAIN_MENU);
  await sendText(phone, `✅ *Review submitted. Thank you!*\n\n${msg('MAIN_MENU', lang)}`);
}

module.exports = {
  handleLanguagePick,
  handleMainMenu,
  handleLogisticsMenu,
  handleAlertPickType,
  handleAlertSetPrice,
  triggerPriceAlerts,
  handleReviewRating,
  handleReviewComment,
};
