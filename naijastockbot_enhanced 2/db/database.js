// db/database.js
// SQLite database. Swap for PostgreSQL when you scale.

const Database = require('better-sqlite3');
const path     = require('path');

const DB_PATH = path.join(__dirname, '../naijastockbot.db');
let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      phone       TEXT PRIMARY KEY,
      state       TEXT NOT NULL DEFAULT 'MAIN_MENU',
      data        TEXT DEFAULT '{}',
      lang        TEXT DEFAULT 'en',
      updated_at  INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      phone              TEXT UNIQUE NOT NULL,
      name               TEXT,
      state              TEXT,
      lga                TEXT,
      lang               TEXT DEFAULT 'en',
      role               TEXT DEFAULT 'buyer',
      nin                TEXT,
      nin_verified       INTEGER DEFAULT 0,
      bank_name          TEXT,
      bank_account       TEXT,
      bank_name_verified TEXT,
      rating_sum         REAL DEFAULT 0,
      rating_count       INTEGER DEFAULT 0,
      is_active          INTEGER DEFAULT 1,
      joined_at          INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS listings (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_ref    TEXT UNIQUE NOT NULL,
      seller_phone   TEXT NOT NULL,
      animal_type    TEXT NOT NULL,
      breed          TEXT,
      age_text       TEXT,
      weight_kg      REAL,
      price          INTEGER NOT NULL,
      location_state TEXT,
      location_lga   TEXT,
      description    TEXT,
      photos         TEXT DEFAULT '[]',
      status         TEXT DEFAULT 'active',
      views          INTEGER DEFAULT 0,
      boosted        INTEGER DEFAULT 0,
      boost_expires  INTEGER DEFAULT 0,
      created_at     INTEGER DEFAULT (strftime('%s','now')),
      sold_at        INTEGER,
      FOREIGN KEY (seller_phone) REFERENCES users(phone)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      txn_ref           TEXT UNIQUE NOT NULL,
      listing_id        INTEGER NOT NULL,
      buyer_phone       TEXT NOT NULL,
      seller_phone      TEXT NOT NULL,
      animal_price      INTEGER NOT NULL,
      platform_fee      INTEGER NOT NULL,
      transfer_fee      INTEGER NOT NULL,
      total_paid        INTEGER NOT NULL,
      status            TEXT DEFAULT 'pending',
      paystack_ref      TEXT,
      paystack_status   TEXT,
      delivery_deadline INTEGER,
      inspect_deadline  INTEGER,
      dispute_reason    TEXT,
      logistics_job_id  INTEGER,
      created_at        INTEGER DEFAULT (strftime('%s','now')),
      paid_at           INTEGER,
      delivered_at      INTEGER,
      completed_at      INTEGER,
      FOREIGN KEY (listing_id) REFERENCES listings(id),
      FOREIGN KEY (buyer_phone) REFERENCES users(phone),
      FOREIGN KEY (seller_phone) REFERENCES users(phone)
    );

    CREATE TABLE IF NOT EXISTS logistics_providers (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      phone            TEXT UNIQUE NOT NULL,
      name             TEXT NOT NULL,
      provider_type    TEXT NOT NULL,
      vehicle_reg      TEXT,
      capacity_kg      INTEGER,
      base_state       TEXT NOT NULL,
      service_states   TEXT DEFAULT '[]',
      nin              TEXT,
      nin_verified     INTEGER DEFAULT 0,
      bank_name        TEXT,
      bank_account     TEXT,
      bank_verified    TEXT,
      price_per_km     INTEGER DEFAULT 0,
      min_charge       INTEGER DEFAULT 0,
      is_available     INTEGER DEFAULT 1,
      is_active        INTEGER DEFAULT 1,
      rating_sum       REAL DEFAULT 0,
      rating_count     INTEGER DEFAULT 0,
      total_deliveries INTEGER DEFAULT 0,
      joined_at        INTEGER DEFAULT (strftime('%s','now')),
      FOREIGN KEY (phone) REFERENCES users(phone)
    );

    CREATE TABLE IF NOT EXISTS delivery_jobs (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      job_ref              TEXT UNIQUE NOT NULL,
      txn_ref              TEXT NOT NULL,
      buyer_phone          TEXT NOT NULL,
      seller_phone         TEXT NOT NULL,
      pickup_state         TEXT NOT NULL,
      pickup_lga           TEXT,
      pickup_address       TEXT,
      delivery_state       TEXT NOT NULL,
      delivery_lga         TEXT,
      delivery_address     TEXT,
      animal_type          TEXT NOT NULL,
      animal_weight_kg     REAL,
      quantity             INTEGER DEFAULT 1,
      provider_type_needed TEXT,
      status               TEXT DEFAULT 'open',
      provider_phone       TEXT,
      quoted_price         INTEGER DEFAULT 0,
      payment_status       TEXT DEFAULT 'pending',
      pickup_code          TEXT,
      delivery_code        TEXT,
      special_notes        TEXT,
      created_at           INTEGER DEFAULT (strftime('%s','now')),
      assigned_at          INTEGER,
      picked_up_at         INTEGER,
      delivered_at         INTEGER,
      FOREIGN KEY (txn_ref) REFERENCES transactions(txn_ref),
      FOREIGN KEY (buyer_phone) REFERENCES users(phone),
      FOREIGN KEY (seller_phone) REFERENCES users(phone)
    );

    CREATE TABLE IF NOT EXISTS price_alerts (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      phone          TEXT NOT NULL,
      animal_type    TEXT NOT NULL,
      max_price      INTEGER,
      location_state TEXT,
      is_active      INTEGER DEFAULT 1,
      notified_count INTEGER DEFAULT 0,
      created_at     INTEGER DEFAULT (strftime('%s','now')),
      FOREIGN KEY (phone) REFERENCES users(phone)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      txn_ref        TEXT NOT NULL,
      reviewer_phone TEXT NOT NULL,
      reviewee_phone TEXT NOT NULL,
      rating         INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment        TEXT,
      created_at     INTEGER DEFAULT (strftime('%s','now')),
      UNIQUE(txn_ref, reviewer_phone)
    );

    CREATE TABLE IF NOT EXISTS boost_purchases (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_ref   TEXT NOT NULL,
      seller_phone  TEXT NOT NULL,
      amount_naira  INTEGER NOT NULL,
      duration_days INTEGER NOT NULL,
      paystack_ref  TEXT,
      status        TEXT DEFAULT 'pending',
      created_at    INTEGER DEFAULT (strftime('%s','now')),
      expires_at    INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_listings_type    ON listings(animal_type, status);
    CREATE INDEX IF NOT EXISTS idx_listings_state   ON listings(location_state, status);
    CREATE INDEX IF NOT EXISTS idx_listings_seller  ON listings(seller_phone);
    CREATE INDEX IF NOT EXISTS idx_txns_buyer       ON transactions(buyer_phone);
    CREATE INDEX IF NOT EXISTS idx_txns_seller      ON transactions(seller_phone);
    CREATE INDEX IF NOT EXISTS idx_txns_status      ON transactions(status);
    CREATE INDEX IF NOT EXISTS idx_logistics_state  ON logistics_providers(base_state, is_active);
    CREATE INDEX IF NOT EXISTS idx_logistics_type   ON logistics_providers(provider_type, is_active);
    CREATE INDEX IF NOT EXISTS idx_jobs_status      ON delivery_jobs(status);
    CREATE INDEX IF NOT EXISTS idx_jobs_provider    ON delivery_jobs(provider_phone);
    CREATE INDEX IF NOT EXISTS idx_alerts_type      ON price_alerts(animal_type, is_active);
  `);
  console.log('✅ Database schema ready');
}

module.exports = { getDb };
