// bot/handlers/buyer.js
// Handles all buyer interactions:
//   Search → Pick type → Pick state → View results → View detail → Buy → Escrow → Logistics

const { STATES, setState, updateData, getSession } = require('../session');
const { sendText, notifyAdmin }                     = require('../../services/whatsapp');
const { msg }                                       = require('../messages');
const { getDb }                                     = require('../../db/database');
const paystack                                      = require('../../services/paystack');
const logisticsHandler                              = require('./logistics');
const {
  ANIMAL_TYPES, ANIMAL_EMOJI, ANIMAL_LABEL,
  STATES_MAP, calculateFees, generateTxnRef,
  generatePaymentRef, daysFromNow, hoursFromNow,
  formatDate, nowUnix,
} = require('../../utils/helpers');

const DELIVERY_DAYS  = parseInt(process.env.SELLER_DELIVERY_DAYS  || '3');
const INSPECT_HOURS  = parseInt(process.env.BUYER_INSPECTION_HOURS || '48');

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1: Pick animal type
// ─────────────────────────────────────────────────────────────────────────────
async function handlePickType(phone, session, input) {
  const lang = session.lang;
  const type = ANIMAL_TYPES[input];

  if (!type) {
    await sendText(phone, `Please reply with a number 1–6.\n\n${msg('SEARCH_PICK_TYPE', lang)}`);
    return;
  }

  updateData(phone, { searchType: type });
  setState(phone, STATES.SEARCH_PICK_STATE);
  await sendText(phone, msg('SEARCH_PICK_STATE', lang));
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2: Pick state
// ─────────────────────────────────────────────────────────────────────────────
async function handlePickState(phone, session, input) {
  const lang       = session.lang;
  const searchType = session.data.searchType;
  const stateName  = STATES_MAP[input];

  if (!stateName) {
    await sendText(phone, `Please reply with a number 1–12, or 13 for anywhere.\n\n${msg('SEARCH_PICK_STATE', lang)}`);
    return;
  }

  const db = getDb();
  let listings;

  if (stateName === 'any') {
    listings = db.prepare(`
      SELECT l.*, u.name as seller_name, u.nin_verified, u.rating_sum, u.rating_count
      FROM listings l
      JOIN users u ON l.seller_phone = u.phone
      WHERE l.animal_type = ? AND l.status = 'active'
      ORDER BY u.nin_verified DESC, l.boosted DESC, l.created_at DESC
      LIMIT 10
    `).all(searchType);
  } else {
    listings = db.prepare(`
      SELECT l.*, u.name as seller_name, u.nin_verified, u.rating_sum, u.rating_count
      FROM listings l
      JOIN users u ON l.seller_phone = u.phone
      WHERE l.animal_type = ? AND l.location_state = ? AND l.status = 'active'
      ORDER BY u.nin_verified DESC, l.boosted DESC, l.created_at DESC
      LIMIT 10
    `).all(searchType, stateName);
  }

  if (!listings.length) {
    await sendText(phone, msg('NO_LISTINGS_FOUND', lang, {
      type:  ANIMAL_LABEL[searchType],
      state: stateName === 'any' ? 'Nigeria' : stateName,
    }));
    return;
  }

  updateData(phone, {
    searchState:   stateName,
    searchResults: listings.map(l => l.id),
    searchPage:    0,
  });
  setState(phone, STATES.SEARCH_VIEW_RESULTS);

  const displayState = stateName === 'any' ? 'Nigeria' : stateName;
  let message = msg('LISTING_RESULTS_HEADER', lang, {
    count: listings.length,
    type:  ANIMAL_LABEL[searchType],
    state: displayState,
  });

  listings.slice(0, 3).forEach((l, i) => {
    const rating  = l.rating_count > 0 ? (l.rating_sum / l.rating_count).toFixed(1) : 'New';
    const price   = (l.price / 100).toLocaleString('en-NG');
    const boosted = l.boosted ? ' 🔥' : '';
    message += `\n\n*${i + 1}.* ${ANIMAL_EMOJI[l.animal_type]} ${l.breed || l.animal_type}${boosted}`;
    message += `\n    📍 ${l.location_lga || ''}, ${l.location_state}`;
    message += `\n    ⚖️ ${l.age_text || 'N/A'} · ${l.weight_kg ? `~${l.weight_kg}kg` : 'N/A'}`;
    message += `\n    💰 *₦${price}*`;
    if (l.nin_verified) message += `  ✅ Verified`;
    message += `\n    ⭐ ${rating}`;
  });

  message += `\n\n${msg('LISTING_RESULTS_FOOTER', lang)}`;
  await sendText(phone, message);
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 3: View results — user picks a listing number
// ─────────────────────────────────────────────────────────────────────────────
async function handleViewResults(phone, session, input) {
  const lang    = session.lang;
  const results = session.data.searchResults || [];

  if (input === 'MORE') {
    const page     = (session.data.searchPage || 0) + 1;
    const start    = page * 3;
    const slice    = results.slice(start, start + 3);
    if (!slice.length) {
      await sendText(phone, `No more listings available. Reply *0* for main menu.`);
      return;
    }
    updateData(phone, { searchPage: page });

    const db = getDb();
    let message = `📋 *More listings (${start + 1}–${start + slice.length}):*`;
    for (const [i, id] of slice.entries()) {
      const l = db.prepare('SELECT l.*, u.nin_verified, u.rating_sum, u.rating_count FROM listings l JOIN users u ON l.seller_phone = u.phone WHERE l.id = ?').get(id);
      if (!l) continue;
      const price  = (l.price / 100).toLocaleString('en-NG');
      const rating = l.rating_count > 0 ? (l.rating_sum / l.rating_count).toFixed(1) : 'New';
      message += `\n\n*${start + i + 1}.* ${ANIMAL_EMOJI[l.animal_type]} ${l.breed || l.animal_type}`;
      message += `\n    📍 ${l.location_lga || ''}, ${l.location_state}`;
      message += `\n    💰 *₦${price}*  ⭐ ${rating}${l.nin_verified ? '  ✅' : ''}`;
    }
    message += `\n\nReply a number to view details, or *MORE* for more.`;
    await sendText(phone, message);
    return;
  }

  const idx = parseInt(input) - 1;
  if (isNaN(idx) || idx < 0 || idx >= results.length) {
    await sendText(phone, `Please reply with a number 1–${Math.min(results.length, 3)}, or *MORE* for more listings.`);
    return;
  }

  const db      = getDb();
  const listing = db.prepare(`
    SELECT l.*, u.name as seller_name, u.nin_verified, u.rating_sum, u.rating_count, u.phone as seller_phone
    FROM listings l
    JOIN users u ON l.seller_phone = u.phone
    WHERE l.id = ?
  `).get(results[idx]);

  if (!listing) {
    await sendText(phone, `Sorry, that listing is no longer available.\n\n${msg('MAIN_MENU', lang)}`);
    return;
  }

  db.prepare('UPDATE listings SET views = views + 1 WHERE id = ?').run(listing.id);
  updateData(phone, { viewingListingId: listing.id });
  setState(phone, STATES.SEARCH_VIEW_DETAIL);

  const rating    = listing.rating_count > 0
    ? `${(listing.rating_sum / listing.rating_count).toFixed(1)}`
    : 'No ratings yet';
  const price     = (listing.price / 100).toLocaleString('en-NG');
  const photoCount = JSON.parse(listing.photos || '[]').length;

  await sendText(phone, msg('LISTING_DETAIL', lang, {
    name:         `${listing.breed || ''} ${ANIMAL_LABEL[listing.animal_type]}`.trim(),
    ref:          listing.listing_ref,
    verified:     listing.nin_verified,
    lga:          listing.location_lga || 'N/A',
    state:        listing.location_state,
    weight:       listing.weight_kg || 'N/A',
    age:          listing.age_text || 'N/A',
    price,
    sellerName:   listing.seller_name,
    rating,
    reviews:      listing.rating_count,
    responseTime: 'under 1 hour',
    photoCount:   photoCount || 'No',
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 4: Viewing detail — pick action
// ─────────────────────────────────────────────────────────────────────────────
async function handleViewDetail(phone, session, input) {
  const lang      = session.lang;
  const listingId = session.data.viewingListingId;
  const db        = getDb();

  const listing = db.prepare(`
    SELECT l.*, u.name as seller_name, u.nin_verified, u.phone as s_phone
    FROM listings l JOIN users u ON l.seller_phone = u.phone
    WHERE l.id = ?
  `).get(listingId);

  if (!listing) {
    setState(phone, STATES.MAIN_MENU);
    await sendText(phone, msg('MAIN_MENU', lang));
    return;
  }

  switch (input) {
    case '1': {
      const fees   = calculateFees(listing.price / 100);
      const txnRef = generateTxnRef();

      updateData(phone, {
        buyListingId:   listing.id,
        buySellerPhone: listing.s_phone,
        buyTxnRef:      txnRef,
        buyFees:        fees,
      });
      setState(phone, STATES.BUY_CONFIRM);

      await sendText(phone, msg('ESCROW_INTRO', lang, {
        animalPrice:  fees.animalNaira,
        fee:          fees.platformNaira,
        transferFee:  fees.transferNaira,
        total:        fees.totalNaira,
        inspectHours: INSPECT_HOURS,
      }));
      break;
    }

    case '2': {
      const seller   = db.prepare('SELECT * FROM users WHERE phone = ?').get(listing.seller_phone);
      const sellerWA = seller?.whatsapp || listing.s_phone;
      await sendText(phone, `💬 *Contact Seller Directly*\n\nSeller: ${listing.seller_name}\nWhatsApp: wa.me/${sellerWA.replace('+', '')}\n\n⚠️ _NaijaStock recommends paying via escrow for safety. Direct transfers are at your own risk._`);
      break;
    }

    case '3': {
      await sendText(listing.s_phone, `📸 *A buyer is requesting more photos of your listing*\n\n🐄 ${listing.breed} (#${listing.listing_ref})\n\nPlease send extra photos here so we can forward them.`);
      await sendText(phone, `✅ *Photo request sent!* The seller will respond shortly.`);
      break;
    }

    case '4':
      setState(phone, STATES.SEARCH_VIEW_RESULTS);
      await sendText(phone, `← Returning to results.\n\nReply 1–3 to view, or *MORE* for more listings.`);
      break;

    case '5':
      setState(phone, STATES.MAIN_MENU);
      await sendText(phone, msg('MAIN_MENU', lang));
      break;

    default:
      await sendText(phone, `Please reply with 1, 2, 3, 4, or 5.`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 5: Buyer confirms escrow payment
// ─────────────────────────────────────────────────────────────────────────────
async function handleBuyConfirm(phone, session, input) {
  const lang                   = session.lang;
  const { buyTxnRef, buyFees } = session.data;

  if (input === '2') {
    setState(phone, STATES.SEARCH_VIEW_DETAIL);
    await sendText(phone, `← Returning to listing.`);
    return;
  }

  if (input !== '1') {
    await sendText(phone, `Please reply *1* to proceed or *2* to go back.`);
    return;
  }

  setState(phone, STATES.BUY_AWAITING_PAYMENT);

  await sendText(phone, msg('PAYMENT_DETAILS', lang, {
    bankName:    process.env.ESCROW_BANK_NAME,
    accountNo:   process.env.ESCROW_ACCOUNT_NUMBER,
    accountName: process.env.ESCROW_ACCOUNT_NAME,
    total:       buyFees.totalNaira,
    ref:         buyTxnRef,
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 6: Buyer says "PAID"
// ─────────────────────────────────────────────────────────────────────────────
async function handleAwaitingPayment(phone, session, input) {
  const lang                                                  = session.lang;
  const { buyListingId, buySellerPhone, buyTxnRef, buyFees }  = session.data;

  if (input !== 'PAID' && input !== '1') {
    await sendText(phone, `Reply *PAID* once you have completed the transfer.\n\nRef to use: *${buyTxnRef}*`);
    return;
  }

  await sendText(phone, msg('PAYMENT_VERIFYING', lang));

  // Production: verify via Paystack webhook
  // const verification = await paystack.verifyPayment(buyTxnRef);
  // if (!verification.success) { ...handle fail... return; }

  const db    = getDb();
  const buyer  = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
  const seller = db.prepare('SELECT * FROM users WHERE phone = ?').get(buySellerPhone);

  db.prepare(`
    INSERT INTO transactions
      (txn_ref, listing_id, buyer_phone, seller_phone, animal_price, platform_fee, transfer_fee, total_paid, status, paystack_ref, delivery_deadline, inspect_deadline)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'funds_held', ?, ?, ?)
  `).run(
    buyTxnRef,
    buyListingId,
    phone,
    buySellerPhone,
    buyFees.animalKobo,
    buyFees.platformKobo,
    buyFees.transferKobo,
    buyFees.totalKobo,
    generatePaymentRef(buyTxnRef),
    daysFromNow(DELIVERY_DAYS),
    hoursFromNow(INSPECT_HOURS + DELIVERY_DAYS * 24),
  );

  db.prepare("UPDATE listings SET status = 'sold' WHERE id = ?").run(buyListingId);

  updateData(phone, { activeTxnRef: buyTxnRef });
  setState(phone, STATES.BUY_INSPECT_CONFIRM);

  // Notify buyer — ask if they want logistics arranged
  await sendText(phone, msg('PAYMENT_CONFIRMED', lang, {
    total:        buyFees.totalNaira,
    sellerName:   seller?.name || 'the seller',
    txnRef:       buyTxnRef,
    deliveryDays: DELIVERY_DAYS,
  }));

  // Notify seller
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(buyListingId);
  await sendText(buySellerPhone, msg('SELLER_BUYER_ALERT', seller?.lang || 'en', {
    listingName:  listing?.breed || 'your animal',
    ref:          listing?.listing_ref,
    buyerName:    buyer?.name || 'A buyer',
    buyerState:   buyer?.state || 'Unknown',
    amount:       buyFees.totalNaira,
    sellerAmount: buyFees.sellerNaira,
    txnRef:       buyTxnRef,
    days:         DELIVERY_DAYS,
  }));

  await notifyAdmin(`New escrow transaction!\nRef: ${buyTxnRef}\nAmount: ₦${buyFees.totalNaira}\nBuyer: ${phone}\nSeller: ${buySellerPhone}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGISTICS: Buyer chooses delivery option after payment
// ─────────────────────────────────────────────────────────────────────────────
async function handlePostPaymentLogistics(phone, session, input) {
  const lang   = session.lang;
  const txnRef = session.data.activeTxnRef;

  switch (input) {
    case '1':
    case 'DELIVERY':
      // Ask for delivery state
      setState(phone, STATES.LOGISTICS_REQUEST_TYPE);
      await sendText(phone, `📦 *Arrange Delivery*\n\nWhich state should we deliver the animal to?\n\n_Example: Lagos, Abuja, Ibadan, Port Harcourt_\n\nSend your *state name* now:`);
      break;

    case '2':
    case 'NOLOGISTICS':
      setState(phone, STATES.BUY_INSPECT_CONFIRM);
      await sendText(phone, `✅ Understood! You'll arrange transport yourself.\n\nReply *1* once you receive and inspect the animal to release payment, or *2* if there's a problem.\n\nRef: *${txnRef}*`);
      break;

    case '3':
    case 'STATUS': {
      const db  = getDb();
      const job = db.prepare('SELECT * FROM delivery_jobs WHERE txn_ref = ?').get(txnRef);
      if (!job) {
        await sendText(phone, `No logistics job found for this transaction.\n\nRef: *${txnRef}*`);
      } else {
        const statusEmoji = {
          open:        '⏳',
          assigned:    '🚗',
          picked_up:   '📦',
          in_transit:  '🚛',
          delivered:   '✅',
        };
        await sendText(phone, `🚚 *Delivery Status*\n\nJob: *${job.job_ref}*\nStatus: ${statusEmoji[job.status] || '❓'} ${job.status.replace('_', ' ').toUpperCase()}\nPickup: ${job.pickup_state}\nDelivery: ${job.delivery_state}\nQuoted: ₦${(job.quoted_price / 100).toLocaleString('en-NG')}\n\nYour delivery code (show on arrival): *${job.delivery_code}*`);
      }
      break;
    }

    default:
      await sendText(phone, `Please reply:\n*1* — Arrange delivery\n*2* — No logistics needed\n*3* — Check delivery status`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGISTICS: Buyer provides delivery address
// ─────────────────────────────────────────────────────────────────────────────
async function handleLogisticsAddress(phone, session, text) {
  const lang   = session.lang;
  const txnRef = session.data.activeTxnRef;
  const db     = getDb();

  // First reply = delivery state
  if (!session.data.logisticsDeliveryState) {
    const stateName = text.trim();
    if (!stateName || stateName.length < 2) {
      await sendText(phone, `Please send a valid state name.\n\n_Example: Lagos_`);
      return;
    }
    updateData(phone, { logisticsDeliveryState: stateName });
    await sendText(phone, `📍 Got it — delivering to *${stateName}*.\n\nNow send your *full delivery address* including street name, area and LGA:\n\n_Example: 12 Adeniran Ogunsanya, Surulere, Lagos_`);
    return;
  }

  // Second reply = full address
  const address = text.trim();
  if (!address || address.length < 10) {
    await sendText(phone, `Please send a more complete address so the rider can locate you.\n\n_Example: 12 Adeniran Ogunsanya, Surulere, Lagos_`);
    return;
  }

  const txn = db.prepare('SELECT * FROM transactions WHERE txn_ref = ?').get(txnRef);
  if (!txn) {
    await sendText(phone, `❌ Transaction not found. Please contact support.`);
    return;
  }

  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(txn.listing_id);
  const buyer   = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
  const seller  = db.prepare('SELECT * FROM users WHERE phone = ?').get(txn.seller_phone);

  const deliveryState = session.data.logisticsDeliveryState;

  try {
    const result = await logisticsHandler.createDeliveryJob(
      txnRef, listing, buyer, seller, deliveryState, address
    );

    // Clear logistics state data
    updateData(phone, { logisticsDeliveryState: null });
    setState(phone, STATES.BUY_INSPECT_CONFIRM);

    await sendText(phone, `✅ *Delivery Arranged!*\n\n📦 Job Ref: *${result.jobRef}*\n📍 Delivering to: ${deliveryState}\n   ${address}\n💰 Estimated cost: ₦${result.quotedPrice.toLocaleString('en-NG')}\n👥 Notified: ${result.providersNotified} available riders/trucks\n\n🔑 *Delivery code* (share with rider on arrival): *${result.deliveryCode}*\n\nA logistics provider will accept and contact you soon.\n\nReply *1* once you receive and inspect the animal to release payment, or *2* to raise a dispute.`);
  } catch (err) {
    console.error('Logistics job creation failed:', err.message);
    await sendText(phone, `⚠️ Could not find an available provider right now.\n\nPlease try again later, or contact support.\n\nRef: *${txnRef}*`);
    setState(phone, STATES.BUY_INSPECT_CONFIRM);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 7: Buyer confirms receipt or disputes
// ─────────────────────────────────────────────────────────────────────────────
async function handleInspectConfirm(phone, session, input) {
  const lang   = session.lang;
  const txnRef = session.data.activeTxnRef;
  const db     = getDb();

  const txn = db.prepare('SELECT * FROM transactions WHERE txn_ref = ?').get(txnRef);
  if (!txn) {
    setState(phone, STATES.MAIN_MENU);
    await sendText(phone, msg('MAIN_MENU', lang));
    return;
  }

  switch (input) {
    case '1': {
      // Release funds to seller
      db.prepare(`
        UPDATE transactions SET status = 'completed', completed_at = ? WHERE txn_ref = ?
      `).run(nowUnix(), txnRef);

      const seller       = db.prepare('SELECT * FROM users WHERE phone = ?').get(txn.seller_phone);
      const sellerAmount = (txn.animal_price / 100).toLocaleString('en-NG');

      // Close any associated delivery job
      const job = db.prepare('SELECT * FROM delivery_jobs WHERE txn_ref = ?').get(txnRef);
      if (job && job.status !== 'delivered') {
        db.prepare("UPDATE delivery_jobs SET status = 'delivered' WHERE txn_ref = ?").run(txnRef);
      }

      updateData(phone, { txnRef, revieweePhone: txn.seller_phone });
      setState(phone, STATES.REVIEW_RATING);

      await sendText(phone, msg('FUNDS_RELEASED', lang, {
        sellerAmount,
        sellerName: seller?.name || 'the seller',
        txnRef,
        date:       formatDate(nowUnix()),
      }));

      // Production: call paystack.transferToSeller() here
      await sendText(txn.seller_phone, `🎉 *Payment Released!*\n\n✅ ₦${sellerAmount} is being sent to your *${seller?.bank_name} account*.\n\nTransaction: *${txnRef}*\n\nThank you for selling on NaijaStock! 🐄`);
      break;
    }

    case '2': {
      updateData(phone, { activeTxnRef: txnRef });
      setState(phone, STATES.BUY_DISPUTE);
      db.prepare("UPDATE transactions SET status = 'disputed' WHERE txn_ref = ?").run(txnRef);

      await sendText(phone, msg('DISPUTE_OPENED', lang, { txnRef }));
      await notifyAdmin(`⚠️ DISPUTE OPENED\nRef: ${txnRef}\nBuyer: ${phone}\nSeller: ${txn.seller_phone}`);
      break;
    }

    case '3':
      await sendText(phone, `⏳ Understood. When you receive the animal, reply *1* to release payment or *2* to raise a dispute.\n\nRef: *${txnRef}*`);
      break;

    case 'DELIVERY':
    case 'LOGISTICS':
      setState(phone, STATES.LOGISTICS_REQUEST_TYPE);
      await sendText(phone, `📦 *Arrange Delivery*\n\nWhich state should we deliver the animal to?\n\nSend state name:`);
      break;

    default:
      await sendText(phone, msg('CONFIRM_RECEIPT_PROMPT', lang, {
        txnRef,
        sellerName: 'the seller',
      }));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DISPUTE HANDLING
// ─────────────────────────────────────────────────────────────────────────────
async function handleDispute(phone, session, input) {
  const lang    = session.lang;
  const txnRef  = session.data.activeTxnRef;
  const reasons = {
    '1': 'Animal does not match description',
    '2': 'Animal is sick or injured',
    '3': 'Animal weight is significantly different',
    '4': 'Seller is not responding',
    '5': 'Logistics provider issue',
    '6': 'Other problem',
  };

  const reason = reasons[input];
  if (!reason) {
    await sendText(phone, `Please reply with a number 1–6.\n\n${Object.entries(reasons).map(([k,v]) => `*${k}.* ${v}`).join('\n')}`);
    return;
  }

  const db = getDb();
  db.prepare("UPDATE transactions SET dispute_reason = ? WHERE txn_ref = ?").run(reason, txnRef);

  setState(phone, STATES.MAIN_MENU);
  await notifyAdmin(`⚠️ Dispute reason: ${reason}\nRef: ${txnRef}\nBuyer: ${phone}`);

  await sendText(phone, `✅ *Dispute recorded: "${reason}"*\n\nOur support team will contact you on this WhatsApp number within *2 hours.*\n\n📞 Support: +234 812 345 6789\n\nYour money remains safely locked in escrow.\n\nRef: *${txnRef}*`);
}

module.exports = {
  handlePickType,
  handlePickState,
  handleViewResults,
  handleViewDetail,
  handleBuyConfirm,
  handleAwaitingPayment,
  handlePostPaymentLogistics,
  handleLogisticsAddress,
  handleInspectConfirm,
  handleDispute,
};
