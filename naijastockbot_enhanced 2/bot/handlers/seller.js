// bot/handlers/seller.js
// Handles all seller interactions:
//   Register → NIN verify → Bank account → Post listings → Dashboard → Boost

const { STATES, setState, updateData }  = require('../session');
const { sendText, notifyAdmin }          = require('../../services/whatsapp');
const { msg }                            = require('../messages');
const { getDb }                          = require('../../db/database');
const paystack                           = require('../../services/paystack');
const {
  ANIMAL_TYPES, ANIMAL_LABEL, ANIMAL_EMOJI,
  BANKS_MAP, STATES_MAP, parsePrice, parseAgeWeight,
  generateListingRef, nowUnix, calcRating, daysFromNow,
} = require('../../utils/helpers');

// Boost pricing tiers (₦)
const BOOST_TIERS = {
  '1': { days: 3,  price: 500,   label: '3 days  — ₦500'  },
  '2': { days: 7,  price: 1000,  label: '7 days  — ₦1,000' },
  '3': { days: 14, price: 1800,  label: '14 days — ₦1,800' },
  '4': { days: 30, price: 3000,  label: '30 days — ₦3,000' },
};

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRATION: Step 1 — Name
// ─────────────────────────────────────────────────────────────────────────────
async function handleRegName(phone, session, text) {
  const lang = session.lang;
  const name = text?.trim();

  if (!name || name.length < 3) {
    await sendText(phone, `Please send your full name (at least 3 characters).\n\n_Example: Malam Usman Garba_`);
    return;
  }

  const db = getDb();
  db.prepare(`
    INSERT INTO users (phone, name, role, lang)
    VALUES (?, ?, 'seller', ?)
    ON CONFLICT(phone) DO UPDATE SET
      name = excluded.name,
      role = CASE WHEN role = 'buyer' THEN 'both' ELSE 'seller' END
  `).run(phone, name, lang);

  updateData(phone, { regName: name });
  setState(phone, STATES.REG_NIN);
  await sendText(phone, msg('REG_ASK_NIN', lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRATION: Step 2 — NIN
// ─────────────────────────────────────────────────────────────────────────────
async function handleRegNIN(phone, session, input) {
  const lang = session.lang;
  const db   = getDb();

  if (input === 'SKIP') {
    setState(phone, STATES.REG_BANK_NAME);
    await sendText(phone, `⚠️ *Proceeding without NIN verification.*\n\nYou can verify later from your dashboard (reply *VERIFY*).\n\n${msg('REG_NIN_VERIFIED', lang).replace('✅ *NIN verified successfully!*\n\n', '')}`);
    return;
  }

  if (!/^\d{11}$/.test(input)) {
    await sendText(phone, `❌ NIN must be exactly *11 digits*.\n\nPlease try again, or reply *SKIP* to continue without verification.`);
    return;
  }

  // Production: call NIMC API to verify NIN
  db.prepare(`UPDATE users SET nin = ?, nin_verified = 1 WHERE phone = ?`).run(input, phone);

  updateData(phone, { regNIN: input });
  setState(phone, STATES.REG_BANK_NAME);
  await sendText(phone, msg('REG_NIN_VERIFIED', lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRATION: Step 3 — Bank name
// ─────────────────────────────────────────────────────────────────────────────
async function handleRegBankName(phone, session, input) {
  const lang = session.lang;
  const bank = BANKS_MAP[input];

  if (!bank) {
    await sendText(phone, `Please reply with a number 1–9.\n\n${msg('REG_NIN_VERIFIED', lang)}`);
    return;
  }

  updateData(phone, { regBankName: bank });
  setState(phone, STATES.REG_BANK_ACCOUNT);
  await sendText(phone, msg('REG_ASK_ACCOUNT_NUMBER', lang, { bank }));
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRATION: Step 4 — Bank account number
// ─────────────────────────────────────────────────────────────────────────────
async function handleRegBankAccount(phone, session, input) {
  const lang     = session.lang;
  const bankName = session.data.regBankName;
  const db       = getDb();

  if (!/^\d{10}$/.test(input)) {
    await sendText(phone, `❌ Account number must be exactly *10 digits*.\n\nPlease try again:`);
    return;
  }

  const bankCode  = paystack.getBankCode(bankName);
  let accountName = session.data.regName;

  if (bankCode) {
    const resolved = await paystack.resolveAccount(input, bankCode);
    if (resolved.success) accountName = resolved.accountName;
  }

  let recipientCode = null;
  if (bankCode) {
    const recipient = await paystack.createTransferRecipient({
      name:          accountName,
      accountNumber: input,
      bankCode,
    });
    if (recipient.success) recipientCode = recipient.recipientCode;
  }

  db.prepare(`
    UPDATE users SET
      bank_name          = ?,
      bank_account       = ?,
      bank_name_verified = ?
    WHERE phone = ?
  `).run(bankName, input, accountName, phone);

  setState(phone, STATES.SELLER_DASHBOARD);
  await sendText(phone, msg('REG_ACCOUNT_CONFIRMED', lang, {
    accountName,
    bank:      bankName,
    accountNo: input,
  }));

  await notifyAdmin(`🆕 New seller registered!\nName: ${session.data.regName}\nPhone: ${phone}\nBank: ${bankName} · ${input}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// POST LISTING: Step 1 — Animal type
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostType(phone, session, input) {
  const lang = session.lang;
  const type = ANIMAL_TYPES[input];

  if (!type) {
    await sendText(phone, `Please reply with a number 1–6.\n\n${msg('POST_PICK_TYPE', lang)}`);
    return;
  }

  updateData(phone, { listingType: type });
  setState(phone, STATES.POST_BREED);
  await sendText(phone, msg('POST_ASK_BREED', lang, { type: ANIMAL_LABEL[type] }));
}

// ─────────────────────────────────────────────────────────────────────────────
// POST LISTING: Step 2 — Breed
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostBreed(phone, session, text) {
  const breed = text?.trim();
  if (!breed || breed.length < 2) {
    await sendText(phone, `Please describe the breed or type.\n\n_Example: Bunaji, White Fulani, Kano Brown, Kalahari Red_`);
    return;
  }
  updateData(phone, { listingBreed: breed });
  setState(phone, STATES.POST_AGE_WEIGHT);
  await sendText(phone, msg('POST_ASK_AGE_WEIGHT', session.lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// POST LISTING: Step 3 — Age and weight
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostAgeWeight(phone, session, text) {
  const { ageText, weightKg } = parseAgeWeight(text || '');
  updateData(phone, { listingAge: ageText, listingWeight: weightKg });
  setState(phone, STATES.POST_PRICE);
  await sendText(phone, msg('POST_ASK_PRICE', session.lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// POST LISTING: Step 4 — Price
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostPrice(phone, session, input) {
  const lang  = session.lang;
  const price = parsePrice(input);

  if (!price || price < 1000) {
    await sendText(phone, `❌ Please enter a valid price in Naira.\n\n_Send numbers only, example: 850000_`);
    return;
  }

  if (price > 50000000) {
    await sendText(phone, `⚠️ That price seems very high (₦${price.toLocaleString()}). Please double-check and resend.`);
    return;
  }

  updateData(phone, { listingPrice: price });
  setState(phone, STATES.POST_LOCATION);
  await sendText(phone, `📍 *Where is the animal located?*\n\nSend your *State and LGA*.\n\n_Example: Kaduna, Samaru_\n_Example: Kano, Fagge_\n_Example: Lagos, Agege_`);
}

// ─────────────────────────────────────────────────────────────────────────────
// POST LISTING: Step 5 — Location
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostLocation(phone, session, text) {
  const parts = (text || '').split(',').map(s => s.trim());
  const state = parts[0] || 'Unknown';
  const lga   = parts[1] || '';

  updateData(phone, { listingState: state, listingLGA: lga });
  setState(phone, STATES.POST_PHOTOS);
  await sendText(phone, msg('POST_ASK_PHOTOS', session.lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// POST LISTING: Step 6 — Photos (also creates the listing when DONE)
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostPhotos(phone, session, text, mediaUrls) {
  const lang     = session.lang;
  const db       = getDb();
  const existing = session.data.listingPhotos || [];

  if (mediaUrls && mediaUrls.length > 0) {
    const updated = [...existing, ...mediaUrls].slice(0, 6);
    updateData(phone, { listingPhotos: updated });
    const count = updated.length;
    await sendText(phone, `📸 *${count} photo${count > 1 ? 's' : ''} received!*\n\nSend more photos, or reply *DONE* to publish your listing.`);
    return;
  }

  const input = (text || '').trim().toUpperCase();
  if (input !== 'DONE' && existing.length === 0) {
    await sendText(phone, `Please send at least one photo of the animal, then reply *DONE*.`);
    return;
  }

  const {
    listingType, listingBreed, listingAge, listingWeight,
    listingPrice, listingState, listingLGA, listingPhotos,
  } = session.data;

  const priceKobo = listingPrice * 100;

  const result = db.prepare(`
    INSERT INTO listings
      (seller_phone, animal_type, breed, age_text, weight_kg, price, location_state, location_lga, photos, listing_ref)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'TEMP')
  `).run(
    phone,
    listingType,
    listingBreed,
    listingAge,
    listingWeight,
    priceKobo,
    listingState,
    listingLGA,
    JSON.stringify(listingPhotos || []),
  );

  const listingRef = generateListingRef(result.lastInsertRowid);
  db.prepare('UPDATE listings SET listing_ref = ? WHERE id = ?').run(listingRef, result.lastInsertRowid);

  setState(phone, STATES.SELLER_DASHBOARD);

  await sendText(phone, msg('POST_LISTING_LIVE', lang, {
    name:     `${listingBreed} ${ANIMAL_LABEL[listingType]}`,
    location: `${listingLGA ? listingLGA + ', ' : ''}${listingState}`,
    age:      listingAge || 'N/A',
    weight:   listingWeight || 'N/A',
    price:    listingPrice.toLocaleString('en-NG'),
    ref:      listingRef,
  }));

  await notifyAdmin(`📋 New listing!\n${listingBreed} ${ANIMAL_LABEL[listingType]}\n₦${listingPrice.toLocaleString()}\n${listingState}\nSeller: ${phone}\nRef: ${listingRef}`);

  // Trigger price alerts for matching subscribers
  try {
    const sharedHandler = require('./shared');
    const freshListing  = db.prepare('SELECT * FROM listings WHERE id = ?').get(result.lastInsertRowid);
    await sharedHandler.triggerPriceAlerts(freshListing);
  } catch (e) {
    console.error('Price alert trigger failed:', e.message);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SELLER DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
async function handleDashboard(phone, session, input) {
  const lang = session.lang;
  const db   = getDb();

  switch (input) {
    case '1': {
      const listings = db.prepare(`
        SELECT * FROM listings WHERE seller_phone = ? ORDER BY created_at DESC LIMIT 8
      `).all(phone);

      if (!listings.length) {
        await sendText(phone, `📋 *You have no listings yet.*\n\nReply *4* to post your first animal.`);
      } else {
        let message = `📋 *Your Listings (${listings.length}):*\n`;
        listings.forEach((l, i) => {
          const price   = (l.price / 100).toLocaleString('en-NG');
          const status  = { active: '🟢 Active', sold: '✅ Sold', suspended: '🔴 Suspended' }[l.status] || l.status;
          const boosted = l.boosted ? ' 🔥Boosted' : '';
          message += `\n${i+1}. ${ANIMAL_EMOJI[l.animal_type]} *${l.breed}* #${l.listing_ref}${boosted}\n   ₦${price} · ${status} · 👁 ${l.views} views`;
        });
        message += `\n\nReply *0* for main menu.`;
        await sendText(phone, message);
      }
      break;
    }

    case '2': {
      const orders = db.prepare(`
        SELECT t.*, l.breed, l.animal_type, l.listing_ref
        FROM transactions t
        JOIN listings l ON t.listing_id = l.id
        WHERE t.seller_phone = ? AND t.status NOT IN ('completed','disputed')
        ORDER BY t.created_at DESC LIMIT 5
      `).all(phone);

      if (!orders.length) {
        await sendText(phone, `📦 *No active orders right now.*\n\nWhen a buyer pays for your animal, you'll see it here.`);
      } else {
        let message = `📦 *Active Orders (${orders.length}):*\n`;
        orders.forEach(o => {
          const amount = (o.animal_price / 100).toLocaleString('en-NG');
          message += `\n• ${o.breed} #${o.listing_ref}\n  ₦${amount} · ${o.status.toUpperCase()}\n  Ref: ${o.txn_ref}`;
        });
        await sendText(phone, message);
      }
      break;
    }

    case '3': {
      // Boost a listing
      const activeListings = db.prepare(`
        SELECT * FROM listings WHERE seller_phone = ? AND status = 'active' ORDER BY created_at DESC LIMIT 5
      `).all(phone);

      if (!activeListings.length) {
        await sendText(phone, `📣 *Boost Listings*\n\nYou have no active listings to boost.\n\nReply *4* to post a listing first.`);
        return;
      }

      let message = `🔥 *Boost a Listing*\n\nBoosted listings appear at the *TOP of search results* and get 3x more views!\n\nSelect a listing:\n`;
      activeListings.forEach((l, i) => {
        const price = (l.price / 100).toLocaleString('en-NG');
        message += `\n*${i+1}.* ${ANIMAL_EMOJI[l.animal_type]} ${l.breed} — ₦${price} (#${l.listing_ref})`;
      });

      updateData(phone, { boostListings: activeListings.map(l => l.id) });
      setState(phone, STATES.BOOST_PICK_LISTING);
      await sendText(phone, message);
      break;
    }

    case '4':
    case 'POST': {
      const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
      if (!user || !user.bank_account) {
        setState(phone, STATES.REG_NAME);
        await sendText(phone, msg('REG_WELCOME', lang));
        return;
      }
      setState(phone, STATES.POST_ANIMAL_TYPE);
      await sendText(phone, msg('POST_PICK_TYPE', lang));
      break;
    }

    case '5':
    case 'MENU':
      setState(phone, STATES.MAIN_MENU);
      await sendText(phone, msg('MAIN_MENU', lang));
      break;

    case '6': {
      // Earnings summary
      const sales  = db.prepare("SELECT COUNT(*) as c, SUM(animal_price) as s FROM transactions WHERE seller_phone = ? AND status = 'completed'").get(phone);
      const pend   = db.prepare("SELECT COUNT(*) as c, SUM(animal_price) as s FROM transactions WHERE seller_phone = ? AND status = 'funds_held'").get(phone);
      const earned = ((sales.s || 0) / 100).toLocaleString('en-NG');
      const pending = ((pend.s || 0) / 100).toLocaleString('en-NG');

      await sendText(phone, `💰 *Your Earnings*\n\n✅ Paid out: ₦${earned} (${sales.c} sales)\n⏳ In escrow: ₦${pending} (${pend.c} pending)\n\nReply *0* for main menu.`);
      break;
    }

    default: {
      const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
      if (!user) {
        setState(phone, STATES.MAIN_MENU);
        await sendText(phone, msg('MAIN_MENU', lang));
        return;
      }

      const listings = db.prepare("SELECT COUNT(*) as c FROM listings WHERE seller_phone = ? AND status = 'active'").get(phone);
      const sales    = db.prepare("SELECT COUNT(*) as c FROM transactions WHERE seller_phone = ? AND status = 'completed'").get(phone);
      const earned   = db.prepare("SELECT SUM(animal_price) as s FROM transactions WHERE seller_phone = ? AND status = 'completed'").get(phone);

      await sendText(phone, msg('SELLER_DASHBOARD', lang, {
        name:           user.name,
        verified:       user.nin_verified,
        rating:         calcRating(user.rating_sum, user.rating_count),
        reviews:        user.rating_count,
        activeListings: listings.c,
        totalSales:     sales.c,
        totalEarned:    ((earned.s || 0) / 100).toLocaleString('en-NG'),
      }));
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BOOST: Pick listing to boost
// ─────────────────────────────────────────────────────────────────────────────
async function handleBoostPickListing(phone, session, input) {
  const lang        = session.lang;
  const listingIds  = session.data.boostListings || [];
  const idx         = parseInt(input) - 1;
  const db          = getDb();

  if (isNaN(idx) || idx < 0 || idx >= listingIds.length) {
    await sendText(phone, `Please reply with a number 1–${listingIds.length}.`);
    return;
  }

  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingIds[idx]);
  if (!listing) {
    setState(phone, STATES.SELLER_DASHBOARD);
    await sendText(phone, `Listing not found. Reply *0* for dashboard.`);
    return;
  }

  updateData(phone, { boostListingId: listing.id, boostListingRef: listing.listing_ref });
  setState(phone, STATES.BOOST_PICK_DURATION);

  const tiers = Object.entries(BOOST_TIERS).map(([k, t]) => `*${k}.* ${t.label}`).join('\n');
  await sendText(phone, `🔥 *Boost "${listing.breed}"*\n\nChoose a boost duration:\n\n${tiers}\n\nBoosted listings appear first in all search results.`);
}

// ─────────────────────────────────────────────────────────────────────────────
// BOOST: Pick duration
// ─────────────────────────────────────────────────────────────────────────────
async function handleBoostPickDuration(phone, session, input) {
  const lang  = session.lang;
  const tier  = BOOST_TIERS[input];
  const db    = getDb();

  if (!tier) {
    await sendText(phone, `Please reply with 1, 2, 3, or 4.`);
    return;
  }

  const { boostListingId, boostListingRef } = session.data;
  updateData(phone, { boostTier: input, boostPrice: tier.price, boostDays: tier.days });
  setState(phone, STATES.BOOST_CONFIRM_PAY);

  await sendText(phone, `🔥 *Confirm Boost Payment*\n\n📋 Listing: #${boostListingRef}\n📅 Duration: ${tier.days} days\n💰 Cost: ₦${tier.price.toLocaleString()}\n\nPay ₦${tier.price.toLocaleString()} to:\n🏦 *${process.env.ESCROW_BANK_NAME}*\n🔢 *${process.env.ESCROW_ACCOUNT_NUMBER}*\n👤 *${process.env.ESCROW_ACCOUNT_NAME}*\n\nUse reference: *BOOST-${boostListingRef}*\n\nOnce paid, reply *PAID* to activate your boost.`);
}

// ─────────────────────────────────────────────────────────────────────────────
// BOOST: Confirm payment
// ─────────────────────────────────────────────────────────────────────────────
async function handleBoostConfirmPay(phone, session, input) {
  const lang = session.lang;

  if (input !== 'PAID') {
    await sendText(phone, `Reply *PAID* after completing the transfer, or *0* to cancel.`);
    return;
  }

  const { boostListingId, boostListingRef, boostPrice, boostDays } = session.data;
  const db = getDb();

  // Record boost purchase
  const expiresAt = daysFromNow(boostDays);
  db.prepare(`
    INSERT INTO boost_purchases (listing_ref, seller_phone, amount, duration_days, status, expires_at)
    VALUES (?, ?, ?, ?, 'active', ?)
  `).run(boostListingRef, phone, boostPrice * 100, boostDays, expiresAt);

  // Mark listing as boosted
  db.prepare('UPDATE listings SET boosted = 1, boost_expires = ? WHERE id = ?').run(expiresAt, boostListingId);

  setState(phone, STATES.SELLER_DASHBOARD);
  await sendText(phone, `✅ *Boost Activated!*\n\n🔥 *#${boostListingRef}* is now featured at the top of search results!\n\n📅 Active for: ${boostDays} days\n💰 Paid: ₦${boostPrice.toLocaleString()}\n\nYou will receive more enquiries now. Good luck! 🎉`);

  await notifyAdmin(`🔥 Boost payment!\nListing: ${boostListingRef}\nSeller: ${phone}\nDuration: ${boostDays} days\nAmount: ₦${boostPrice.toLocaleString()}`);
}

module.exports = {
  handleRegName,
  handleRegNIN,
  handleRegBankName,
  handleRegBankAccount,
  handlePostType,
  handlePostBreed,
  handlePostAgeWeight,
  handlePostPrice,
  handlePostLocation,
  handlePostPhotos,
  handleDashboard,
  handleBoostPickListing,
  handleBoostPickDuration,
  handleBoostConfirmPay,
};
