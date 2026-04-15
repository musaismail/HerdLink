// utils/helpers.js

// ─────────────────────────────────────────────────────────────────────────────
// REFERENCE NUMBER GENERATORS
// ─────────────────────────────────────────────────────────────────────────────
function generateListingRef(id) {
  // NS-0042 style
  return `NS-${String(id).padStart(4, '0')}`;
}

function generateTxnRef() {
  // NS-2026-04841 style
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `NS-${year}-${rand}`;
}

function generatePaymentRef(txnRef) {
  // For Paystack reference — must be unique per payment attempt
  return `${txnRef}-${Date.now()}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// FEE CALCULATOR
// All amounts stored in KOBO (Naira × 100) to avoid floating point issues
// ─────────────────────────────────────────────────────────────────────────────
function calculateFees(animalPriceNaira) {
  const feePercent   = parseFloat(process.env.PLATFORM_FEE_PERCENT || '2.5');
  const transferFee  = parseInt(process.env.TRANSFER_FEE || '100');

  const animalKobo   = Math.round(animalPriceNaira * 100);
  const platformKobo = Math.round(animalKobo * (feePercent / 100));
  const transferKobo = transferFee * 100;
  const totalKobo    = animalKobo + platformKobo + transferKobo;

  return {
    animalKobo,
    platformKobo,
    transferKobo,
    totalKobo,
    // Naira display strings
    animalNaira:    formatAmount(animalKobo),
    platformNaira:  formatAmount(platformKobo),
    transferNaira:  formatAmount(transferKobo),
    totalNaira:     formatAmount(totalKobo),
    sellerNaira:    formatAmount(animalKobo),  // Seller gets full animal price
  };
}

function formatAmount(kobo) {
  return (kobo / 100).toLocaleString('en-NG');
}

function koboToNaira(kobo) {
  return kobo / 100;
}

function nairaToKobo(naira) {
  return Math.round(naira * 100);
}

// ─────────────────────────────────────────────────────────────────────────────
// ANIMAL TYPE MAP
// ─────────────────────────────────────────────────────────────────────────────
const ANIMAL_TYPES = {
  '1': 'cattle',
  '2': 'goat',
  '3': 'ram',
  '4': 'sheep',
  '5': 'camel',
  '6': 'poultry',
};

const ANIMAL_EMOJI = {
  cattle:  '🐄',
  goat:    '🐐',
  ram:     '🐏',
  sheep:   '🐑',
  camel:   '🐪',
  poultry: '🐓',
};

const ANIMAL_LABEL = {
  cattle:  'Cattle / Bull',
  goat:    'Goat',
  ram:     'Ram',
  sheep:   'Sheep',
  camel:   'Camel',
  poultry: 'Poultry',
};

// ─────────────────────────────────────────────────────────────────────────────
// STATE MAP
// ─────────────────────────────────────────────────────────────────────────────
const STATES_MAP = {
  '1':  'Kaduna',
  '2':  'Kano',
  '3':  'Sokoto',
  '4':  'Katsina',
  '5':  'Zamfara',
  '6':  'Kebbi',
  '7':  'Niger',
  '8':  'Borno',
  '9':  'Lagos',
  '10': 'Abuja',
  '11': 'Oyo',
  '12': 'Rivers',
  '13': 'any',
};

// ─────────────────────────────────────────────────────────────────────────────
// BANK MAP
// ─────────────────────────────────────────────────────────────────────────────
const BANKS_MAP = {
  '1': 'GTBank',
  '2': 'Access Bank',
  '3': 'First Bank',
  '4': 'UBA',
  '5': 'Zenith Bank',
  '6': 'OPay',
  '7': 'Kuda',
  '8': 'Moniepoint',
  '9': 'Other',
};

// ─────────────────────────────────────────────────────────────────────────────
// PARSE PRICE
// Accepts "850,000" or "850000" or "₦850000" → 850000
// ─────────────────────────────────────────────────────────────────────────────
function parsePrice(text) {
  const cleaned = text.replace(/[₦,\s]/g, '');
  const num = parseInt(cleaned);
  if (isNaN(num) || num <= 0) return null;
  return num;
}

// ─────────────────────────────────────────────────────────────────────────────
// PARSE AGE + WEIGHT from text like "3 years, 280kg"
// ─────────────────────────────────────────────────────────────────────────────
function parseAgeWeight(text) {
  const ageMatch    = text.match(/(\d+)\s*(year|yr|shekara)/i);
  const weightMatch = text.match(/(\d+)\s*(kg|kilo)/i);

  return {
    ageText:  ageMatch    ? `${ageMatch[1]} years`     : text.split(',')[0]?.trim() || text,
    weightKg: weightMatch ? parseFloat(weightMatch[1]) : null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// SELLER RATING
// ─────────────────────────────────────────────────────────────────────────────
function calcRating(sum, count) {
  if (!count) return 'No ratings yet';
  return (sum / count).toFixed(1) + ' ⭐';
}

// ─────────────────────────────────────────────────────────────────────────────
// DATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function nowUnix() {
  return Math.floor(Date.now() / 1000);
}

function daysFromNow(days) {
  return nowUnix() + (days * 86400);
}

function hoursFromNow(hours) {
  return nowUnix() + (hours * 3600);
}

function formatDate(unixTimestamp) {
  return new Date(unixTimestamp * 1000).toLocaleDateString('en-NG', {
    day:   'numeric',
    month: 'long',
    year:  'numeric',
  });
}

module.exports = {
  generateListingRef,
  generateTxnRef,
  generatePaymentRef,
  calculateFees,
  formatAmount,
  koboToNaira,
  nairaToKobo,
  ANIMAL_TYPES,
  ANIMAL_EMOJI,
  ANIMAL_LABEL,
  STATES_MAP,
  BANKS_MAP,
  parsePrice,
  parseAgeWeight,
  calcRating,
  nowUnix,
  daysFromNow,
  hoursFromNow,
  formatDate,
};
