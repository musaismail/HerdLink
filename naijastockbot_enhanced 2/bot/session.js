// bot/session.js

const { getDb } = require('../db/database');

const STATES = {
  // General
  MAIN_MENU:              'MAIN_MENU',
  PICK_LANGUAGE:          'PICK_LANGUAGE',

  // Buyer: Search
  SEARCH_PICK_TYPE:       'SEARCH_PICK_TYPE',
  SEARCH_PICK_STATE:      'SEARCH_PICK_STATE',
  SEARCH_VIEW_RESULTS:    'SEARCH_VIEW_RESULTS',
  SEARCH_VIEW_DETAIL:     'SEARCH_VIEW_DETAIL',

  // Buyer: Purchase / Escrow
  BUY_CONFIRM:            'BUY_CONFIRM',
  BUY_AWAITING_PAYMENT:   'BUY_AWAITING_PAYMENT',
  BUY_INSPECT_CONFIRM:    'BUY_INSPECT_CONFIRM',
  BUY_DISPUTE:            'BUY_DISPUTE',

  // Buyer: Price Alert setup
  ALERT_PICK_TYPE:        'ALERT_PICK_TYPE',
  ALERT_PICK_STATE:       'ALERT_PICK_STATE',
  ALERT_SET_PRICE:        'ALERT_SET_PRICE',

  // Buyer: Request Logistics after payment
  LOGISTICS_REQUEST_TYPE: 'LOGISTICS_REQUEST_TYPE',
  LOGISTICS_REQUEST_ADDRESS: 'LOGISTICS_REQUEST_ADDRESS',

  // Seller: Registration
  REG_NAME:               'REG_NAME',
  REG_NIN:                'REG_NIN',
  REG_BANK_NAME:          'REG_BANK_NAME',
  REG_BANK_ACCOUNT:       'REG_BANK_ACCOUNT',

  // Seller: Post Listing
  POST_ANIMAL_TYPE:       'POST_ANIMAL_TYPE',
  POST_BREED:             'POST_BREED',
  POST_AGE_WEIGHT:        'POST_AGE_WEIGHT',
  POST_PRICE:             'POST_PRICE',
  POST_LOCATION:          'POST_LOCATION',
  POST_PHOTOS:            'POST_PHOTOS',

  // Seller: Dashboard
  SELLER_DASHBOARD:       'SELLER_DASHBOARD',
  SELLER_MY_LISTINGS:     'SELLER_MY_LISTINGS',

  // ── LOGISTICS PROVIDER registration ──────────────────────────────────────
  LOG_REG_NAME:           'LOG_REG_NAME',
  LOG_REG_TYPE:           'LOG_REG_TYPE',
  LOG_REG_STATE:          'LOG_REG_STATE',
  LOG_REG_SERVICE_STATES: 'LOG_REG_SERVICE_STATES',
  LOG_REG_VEHICLE:        'LOG_REG_VEHICLE',
  LOG_REG_CAPACITY:       'LOG_REG_CAPACITY',
  LOG_REG_MIN_CHARGE:     'LOG_REG_MIN_CHARGE',
  LOG_REG_NIN:            'LOG_REG_NIN',
  LOG_REG_BANK:           'LOG_REG_BANK',
  LOG_REG_ACCOUNT:        'LOG_REG_ACCOUNT',

  // ── LOGISTICS PROVIDER dashboard & job handling ───────────────────────────
  // Boost
  BOOST_PICK_LISTING:     'BOOST_PICK_LISTING',
  BOOST_PICK_DURATION:    'BOOST_PICK_DURATION',
  BOOST_CONFIRM_PAY:      'BOOST_CONFIRM_PAY',

  LOG_DASHBOARD:          'LOG_DASHBOARD',
  LOG_JOB_RESPOND:        'LOG_JOB_RESPOND',
  LOG_CONFIRM_PICKUP:     'LOG_CONFIRM_PICKUP',
  LOG_CONFIRM_DELIVERY:   'LOG_CONFIRM_DELIVERY',
  LOG_ENTER_PICKUP_CODE:  'LOG_ENTER_PICKUP_CODE',
  LOG_ENTER_DELIVERY_CODE:'LOG_ENTER_DELIVERY_CODE',

  // Review
  REVIEW_RATING:          'REVIEW_RATING',
  REVIEW_COMMENT:         'REVIEW_COMMENT',
};

function getSession(phone) {
  const db  = getDb();
  const row = db.prepare('SELECT * FROM sessions WHERE phone = ?').get(phone);
  if (!row) {
    db.prepare(`
      INSERT INTO sessions (phone, state, data, lang)
      VALUES (?, ?, '{}', 'en')
    `).run(phone, STATES.PICK_LANGUAGE);
    return { phone, state: STATES.PICK_LANGUAGE, data: {}, lang: 'en' };
  }
  return { phone: row.phone, state: row.state, data: JSON.parse(row.data || '{}'), lang: row.lang };
}

function setState(phone, state, data = null) {
  const db      = getDb();
  const session = getSession(phone);
  const newData = data !== null ? data : session.data;
  db.prepare(`
    INSERT INTO sessions (phone, state, data, lang, updated_at)
    VALUES (?, ?, ?, ?, strftime('%s','now'))
    ON CONFLICT(phone) DO UPDATE SET
      state      = excluded.state,
      data       = excluded.data,
      updated_at = excluded.updated_at
  `).run(phone, state, JSON.stringify(newData), session.lang);
}

function updateData(phone, updates) {
  const session = getSession(phone);
  const merged  = { ...session.data, ...updates };
  setState(phone, session.state, merged);
  return merged;
}

function setLanguage(phone, lang) {
  const db = getDb();
  db.prepare(`UPDATE sessions SET lang = ?, updated_at = strftime('%s','now') WHERE phone = ?`).run(lang, phone);
}

function resetSession(phone) {
  setState(phone, STATES.MAIN_MENU, {});
}

module.exports = { STATES, getSession, setState, updateData, setLanguage, resetSession };
