// services/paystack.js
// Handles all payment operations through Paystack
// Paystack is Nigeria's most trusted payment gateway
// Docs: https://paystack.com/docs/api

const axios = require('axios');

const PAYSTACK_BASE = 'https://api.paystack.co';

function headers() {
  return {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// VERIFY PAYMENT
// Called after buyer says "PAID" — checks if Paystack received the transfer
// ─────────────────────────────────────────────────────────────────────────────
async function verifyPayment(reference) {
  try {
    const res = await axios.get(
      `${PAYSTACK_BASE}/transaction/verify/${reference}`,
      { headers: headers() }
    );

    const { status, data } = res.data;
    if (!status) return { success: false, message: 'Paystack error' };

    return {
      success:   data.status === 'success',
      amount:    data.amount,           // in kobo
      reference: data.reference,
      channel:   data.channel,          // bank_transfer, card, ussd etc
      paidAt:    data.paid_at,
      raw:       data,
    };
  } catch (err) {
    console.error('Paystack verify error:', err.response?.data || err.message);
    return { success: false, message: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TRANSFER FUNDS TO SELLER
// Called when buyer confirms receipt — releases escrow to seller
// ─────────────────────────────────────────────────────────────────────────────
async function transferToSeller(params) {
  // params: { amount (kobo), recipientCode, reason, reference }

  try {
    const res = await axios.post(
      `${PAYSTACK_BASE}/transfer`,
      {
        source:    'balance',
        amount:    params.amount,
        recipient: params.recipientCode,
        reason:    params.reason || 'NaijaStock livestock sale proceeds',
        reference: params.reference,
      },
      { headers: headers() }
    );

    return {
      success:       res.data.status,
      transferCode:  res.data.data?.transfer_code,
      status:        res.data.data?.status,
    };
  } catch (err) {
    console.error('Paystack transfer error:', err.response?.data || err.message);
    return { success: false, message: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CREATE TRANSFER RECIPIENT
// Must be done once per seller before you can send them money
// ─────────────────────────────────────────────────────────────────────────────
async function createTransferRecipient(params) {
  // params: { name, accountNumber, bankCode }

  try {
    const res = await axios.post(
      `${PAYSTACK_BASE}/transferrecipient`,
      {
        type:           'nuban',
        name:           params.name,
        account_number: params.accountNumber,
        bank_code:      params.bankCode,
        currency:       'NGN',
      },
      { headers: headers() }
    );

    return {
      success:        res.data.status,
      recipientCode:  res.data.data?.recipient_code,
      accountName:    res.data.data?.details?.account_name,
    };
  } catch (err) {
    console.error('Paystack create recipient error:', err.response?.data || err.message);
    return { success: false, message: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// RESOLVE BANK ACCOUNT
// Verifies account number and returns the registered name
// Great for showing users their account name before saving
// ─────────────────────────────────────────────────────────────────────────────
async function resolveAccount(accountNumber, bankCode) {
  try {
    const res = await axios.get(
      `${PAYSTACK_BASE}/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
      { headers: headers() }
    );

    return {
      success:     res.data.status,
      accountName: res.data.data?.account_name,
      accountNo:   res.data.data?.account_number,
    };
  } catch (err) {
    console.error('Paystack resolve error:', err.response?.data || err.message);
    return { success: false, message: 'Could not verify account number' };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LIST BANKS
// Returns all Nigerian banks with their codes
// ─────────────────────────────────────────────────────────────────────────────
async function listBanks() {
  try {
    const res = await axios.get(
      `${PAYSTACK_BASE}/bank?currency=NGN`,
      { headers: headers() }
    );
    return res.data.data || [];
  } catch (err) {
    console.error('Paystack list banks error:', err.message);
    return [];
  }
}

// Common Nigerian banks hardcoded for speed (avoid API call every time)
const COMMON_BANKS = {
  'GTBank':       '058',
  'Access Bank':  '044',
  'First Bank':   '011',
  'UBA':          '033',
  'Zenith Bank':  '057',
  'OPay':         '304',
  'Kuda':         '090267',
  'Moniepoint':   '50515',
  'Palmpay':      '999991',
  'Sterling':     '232',
  'Wema/ALAT':    '035',
};

function getBankCode(bankName) {
  return COMMON_BANKS[bankName] || null;
}

module.exports = {
  verifyPayment,
  transferToSeller,
  createTransferRecipient,
  resolveAccount,
  listBanks,
  getBankCode,
  COMMON_BANKS,
};
