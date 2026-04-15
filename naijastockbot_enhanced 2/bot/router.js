// bot/router.js
// Routes every incoming WhatsApp message to the correct handler.

const { STATES, getSession, setState, resetSession } = require('./session');
const { sendText }          = require('../services/whatsapp');
const { msg }               = require('./messages');
const buyerHandler          = require('./handlers/buyer');
const sellerHandler         = require('./handlers/seller');
const sharedHandler         = require('./handlers/shared');
const logisticsHandler      = require('./handlers/logistics');

// ─────────────────────────────────────────────────────────────────────────────
async function handleMessage(phone, text, mediaUrls = []) {
  const session = getSession(phone);
  const input   = (text || '').trim().toUpperCase();
  const raw     = (text || '').trim();

  console.log(`📩 [${phone}] state=${session.state} input="${text}"`);

  // ── Global shortcuts (work from any state) ───────────────────────────────
  if (input === 'MENU' || input === '0') {
    resetSession(phone);
    await sendText(phone, msg('MAIN_MENU', session.lang));
    return;
  }
  if (input === 'HELP') {
    await sendText(phone, msg('HELP', session.lang));
    return;
  }
  if (input === 'CANCEL') {
    resetSession(phone);
    await sendText(phone, `✅ Cancelled.\n\n${msg('MAIN_MENU', session.lang)}`);
    return;
  }
  if (input === 'STATUS') {
    await sharedHandler.handleMainMenu(phone, { ...session, state: STATES.MAIN_MENU }, '4');
    return;
  }
  if (input === 'DASHBOARD' || input === 'DASH') {
    await sharedHandler.handleMainMenu(phone, { ...session, state: STATES.MAIN_MENU }, '2');
    return;
  }
  if (input === 'LOGDASH') {
    await logisticsHandler.handleDashboard(phone, session, 'LOGDASH');
    return;
  }
  if (input === 'ALERTS' || input === 'NEWALERT') {
    setState(phone, STATES.ALERT_PICK_TYPE);
    await sendText(phone, msg('ALERT_SETUP', session.lang));
    return;
  }
  if (input === 'DELALERTS') {
    const { getDb } = require('../db/database');
    getDb().prepare(`UPDATE price_alerts SET is_active = 0 WHERE phone = ?`).run(phone);
    await sendText(phone, `✅ All price alerts deleted.\n\nReply *MENU* to go back.`);
    return;
  }
  // Driver job commands: ACCEPT DL-..., PASS DL-..., COLLECTED DL-..., DELIVERED DL-...
  if (/^(ACCEPT|PASS|COLLECTED|DELIVERED)\s+DL-/i.test(raw)) {
    await logisticsHandler.handleJobCommand(phone, session, raw);
    return;
  }
  // View listing shortcut: VIEW NS-XXXX
  if (/^VIEW\s+NS-/i.test(raw)) {
    const ref = raw.split(/\s+/)[1];
    const { getDb } = require('../db/database');
    const listing = getDb().prepare(`
      SELECT l.*, u.name as seller_name, u.nin_verified, u.rating_sum, u.rating_count
      FROM listings l JOIN users u ON l.seller_phone = u.phone
      WHERE l.listing_ref = ? AND l.status = 'active'
    `).get(ref?.toUpperCase());
    if (listing) {
      const { updateData } = require('./session');
      updateData(phone, { selectedListingId: listing.id, searchResults: [listing.id] });
      setState(phone, STATES.SEARCH_VIEW_DETAIL);
      await buyerHandler.handleViewDetail(phone, getSession(phone), '1');
    } else {
      await sendText(phone, `❌ Listing *${ref}* not found or no longer active.\n\nReply *MENU* to search for animals.`);
    }
    return;
  }

  // ── Route by state ───────────────────────────────────────────────────────
  switch (session.state) {

    case STATES.PICK_LANGUAGE:
      return sharedHandler.handleLanguagePick(phone, session, input);

    case STATES.MAIN_MENU:
      return sharedHandler.handleMainMenu(phone, session, input);

    // ── Buyer ────────────────────────────────────────────────────────────
    case STATES.SEARCH_PICK_TYPE:
      return buyerHandler.handlePickType(phone, session, input);
    case STATES.SEARCH_PICK_STATE:
      return buyerHandler.handlePickState(phone, session, input);
    case STATES.SEARCH_VIEW_RESULTS:
      return buyerHandler.handleViewResults(phone, session, input);
    case STATES.SEARCH_VIEW_DETAIL:
      return buyerHandler.handleViewDetail(phone, session, input);
    case STATES.BUY_CONFIRM:
      return buyerHandler.handleBuyConfirm(phone, session, input);
    case STATES.BUY_AWAITING_PAYMENT:
      return buyerHandler.handleAwaitingPayment(phone, session, input);
    case STATES.BUY_INSPECT_CONFIRM:
      return buyerHandler.handleInspectConfirm(phone, session, input);
    case STATES.BUY_DISPUTE:
      return buyerHandler.handleDispute(phone, session, input);

    // ── Buyer: Post-payment logistics choice ────────────────────────────
    case STATES.LOGISTICS_REQUEST_TYPE:
      return buyerHandler.handlePostPaymentLogistics(phone, session, input);
    case STATES.LOGISTICS_REQUEST_ADDRESS:
      return buyerHandler.handleLogisticsAddress(phone, session, raw);

    // ── Price alerts ─────────────────────────────────────────────────────
    case STATES.ALERT_PICK_TYPE:
      return sharedHandler.handleAlertPickType(phone, session, input);
    case STATES.ALERT_SET_PRICE:
      return sharedHandler.handleAlertSetPrice(phone, session, input);

    // ── Seller: Registration ─────────────────────────────────────────────
    case STATES.REG_NAME:
      return sellerHandler.handleRegName(phone, session, raw);
    case STATES.REG_NIN:
      return sellerHandler.handleRegNIN(phone, session, input);
    case STATES.REG_BANK_NAME:
      return sellerHandler.handleRegBankName(phone, session, input);
    case STATES.REG_BANK_ACCOUNT:
      return sellerHandler.handleRegBankAccount(phone, session, input);

    // ── Seller: Post listing ─────────────────────────────────────────────
    case STATES.POST_ANIMAL_TYPE:
      return sellerHandler.handlePostType(phone, session, input);
    case STATES.POST_BREED:
      return sellerHandler.handlePostBreed(phone, session, raw);
    case STATES.POST_AGE_WEIGHT:
      return sellerHandler.handlePostAgeWeight(phone, session, raw);
    case STATES.POST_PRICE:
      return sellerHandler.handlePostPrice(phone, session, input);
    case STATES.POST_LOCATION:
      return sellerHandler.handlePostLocation(phone, session, raw);
    case STATES.POST_PHOTOS:
      return sellerHandler.handlePostPhotos(phone, session, raw, mediaUrls);

    // ── Seller: Dashboard ────────────────────────────────────────────────
    case STATES.SELLER_DASHBOARD:
      return sellerHandler.handleDashboard(phone, session, input);

    // ── Seller: Boost ─────────────────────────────────────────────────────
    case STATES.BOOST_PICK_LISTING:
      return sellerHandler.handleBoostPickListing(phone, session, input);
    case STATES.BOOST_PICK_DURATION:
      return sellerHandler.handleBoostPickDuration(phone, session, input);
    case STATES.BOOST_CONFIRM_PAY:
      return sellerHandler.handleBoostConfirmPay(phone, session, input);

    // ── Logistics: Registration ──────────────────────────────────────────
    case STATES.LOG_REG_NAME:
      return logisticsHandler.handleRegName(phone, session, raw);
    case STATES.LOG_REG_TYPE:
      return logisticsHandler.handleRegType(phone, session, input);
    case STATES.LOG_REG_STATE:
      return logisticsHandler.handleRegState(phone, session, raw);
    case STATES.LOG_REG_SERVICE_STATES:
      return logisticsHandler.handleRegServiceStates(phone, session, raw);
    case STATES.LOG_REG_VEHICLE:
      return logisticsHandler.handleRegVehicle(phone, session, raw);
    case STATES.LOG_REG_MIN_CHARGE:
      return logisticsHandler.handleRegMinCharge(phone, session, input);
    case STATES.LOG_REG_NIN:
      return logisticsHandler.handleRegNIN(phone, session, input);
    case STATES.LOG_REG_BANK:
      return logisticsHandler.handleRegBank(phone, session, input);
    case STATES.LOG_REG_ACCOUNT:
      return logisticsHandler.handleRegAccount(phone, session, input);

    // ── Logistics: Dashboard & job actions ───────────────────────────────
    case STATES.LOG_DASHBOARD:
      return logisticsHandler.handleDashboard(phone, session, input);
    case STATES.LOG_ENTER_PICKUP_CODE:
      return logisticsHandler.handlePickupCode(phone, session, input);
    case STATES.LOG_ENTER_DELIVERY_CODE:
      return logisticsHandler.handleDeliveryCode(phone, session, input);

    // ── Review ───────────────────────────────────────────────────────────
    case STATES.REVIEW_RATING:
      return sharedHandler.handleReviewRating(phone, session, input);
    case STATES.REVIEW_COMMENT:
      return sharedHandler.handleReviewComment(phone, session, raw);

    // ── Fallback ─────────────────────────────────────────────────────────
    default:
      console.warn(`Unknown state: ${session.state} for ${phone}`);
      resetSession(phone);
      await sendText(phone, msg('MAIN_MENU', session.lang));
  }
}

module.exports = { handleMessage };
