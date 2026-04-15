// bot/handlers/logistics.js
// Full logistics provider registration, job matching, pickup/delivery confirmation

const { STATES, setState, updateData, getSession } = require('../session');
const { sendText, notifyAdmin }                     = require('../../services/whatsapp');
const { msg }                                       = require('../messages');
const { getDb }                                     = require('../../db/database');
const { BANKS_MAP, calcRating, nowUnix }            = require('../../utils/helpers');

const VEHICLE_TYPES = {
  '1': { label: 'Motorcycle',       capacity: 50,   type: 'motorcycle' },
  '2': { label: 'Keke/Tricycle',    capacity: 150,  type: 'keke' },
  '3': { label: 'GIG Courier',      capacity: 100,  type: 'gig_courier' },
  '4': { label: 'Pickup Truck',     capacity: 500,  type: 'pickup_truck' },
  '5': { label: 'Cattle Truck',     capacity: 5000, type: 'cattle_truck' },
  '6': { label: 'Refrigerated Van', capacity: 800,  type: 'refrigerated_van' },
};

// Determine best provider type for an animal
function getNeededProviderType(animalType, weightKg) {
  if (animalType === 'poultry')        return 'motorcycle';
  if (weightKg <= 50)                  return 'motorcycle';
  if (weightKg <= 150)                 return 'keke';
  if (weightKg <= 500)                 return 'pickup_truck';
  return 'cattle_truck';
}

// Generate delivery job reference
function generateJobRef() {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `DL-${year}-${rand}`;
}

// Generate 4-digit verification code
function generateCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// Estimate logistics price based on animal type and states
function estimatePrice(providerType, pickupState, deliveryState) {
  const sameState   = pickupState === deliveryState;
  const baseRates = {
    motorcycle:       { local: 800,  inter: 2500 },
    keke:             { local: 1500, inter: 4000 },
    gig_courier:      { local: 2000, inter: 5000 },
    pickup_truck:     { local: 5000, inter: 15000 },
    cattle_truck:     { local: 15000, inter: 50000 },
    refrigerated_van: { local: 10000, inter: 30000 },
  };
  const rate = baseRates[providerType] || { local: 3000, inter: 10000 };
  return sameState ? rate.local : rate.inter;
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRATION FLOW
// ─────────────────────────────────────────────────────────────────────────────

async function handleRegName(phone, session, text) {
  const name = text?.trim();
  const lang = session.lang;
  if (!name || name.length < 3) {
    await sendText(phone, `Please send your full name (at least 3 characters).`);
    return;
  }
  const db = getDb();
  db.prepare(`
    INSERT INTO users (phone, name, role, lang)
    VALUES (?, ?, 'logistics', ?)
    ON CONFLICT(phone) DO UPDATE SET
      name = excluded.name,
      role = CASE
        WHEN role IN ('buyer','seller','both') THEN 'all'
        ELSE 'logistics'
      END
  `).run(phone, name, lang);

  updateData(phone, { logName: name });
  setState(phone, STATES.LOG_REG_TYPE);
  await sendText(phone, msg('LOG_REG_PICK_TYPE', lang));
}

async function handleRegType(phone, session, input) {
  const lang    = session.lang;
  const vehicle = VEHICLE_TYPES[input];
  if (!vehicle) {
    await sendText(phone, `Please reply with a number 1–6.\n\n${msg('LOG_REG_PICK_TYPE', lang)}`);
    return;
  }
  updateData(phone, { logVehicle: vehicle });
  setState(phone, STATES.LOG_REG_STATE);
  await sendText(phone, msg('LOG_REG_BASE_STATE', lang));
}

async function handleRegState(phone, session, text) {
  const lang  = session.lang;
  const state = text?.trim();
  if (!state || state.length < 3) {
    await sendText(phone, `Please send a valid state name.\n_Example: Kaduna_`);
    return;
  }
  updateData(phone, { logBaseState: state });
  setState(phone, STATES.LOG_REG_SERVICE_STATES);
  await sendText(phone, msg('LOG_REG_SERVICE_STATES', lang));
}

async function handleRegServiceStates(phone, session, text) {
  const lang   = session.lang;
  const input  = text?.trim().toUpperCase();
  let serviceStates;
  if (input === 'ALL') {
    serviceStates = ['ALL NIGERIA'];
  } else {
    serviceStates = text.split(',').map(s => s.trim()).filter(Boolean);
    if (!serviceStates.length) {
      await sendText(phone, `Please send at least one state.\n_Example: Kaduna, Kano, Abuja_`);
      return;
    }
  }
  updateData(phone, { logServiceStates: serviceStates });
  setState(phone, STATES.LOG_REG_VEHICLE);
  await sendText(phone, msg('LOG_REG_VEHICLE_REG', lang));
}

async function handleRegVehicle(phone, session, text) {
  const lang      = session.lang;
  const vehicleReg = text?.trim().toUpperCase() === 'SKIP' ? null : text?.trim();
  updateData(phone, { logVehicleReg: vehicleReg });
  setState(phone, STATES.LOG_REG_MIN_CHARGE);
  await sendText(phone, msg('LOG_REG_MIN_CHARGE', lang));
}

async function handleRegMinCharge(phone, session, input) {
  const lang  = session.lang;
  const price = parseInt(input.replace(/[₦,\s]/g, ''));
  if (isNaN(price) || price < 0) {
    await sendText(phone, `Please send a valid number.\n_Example: 3000_`);
    return;
  }
  updateData(phone, { logMinCharge: price });
  setState(phone, STATES.LOG_REG_NIN);
  await sendText(phone, msg('LOG_REG_NIN', lang));
}

async function handleRegNIN(phone, session, input) {
  const lang = session.lang;
  const db   = getDb();

  let ninVerified = 0;
  if (input !== 'SKIP') {
    if (!/^\d{11}$/.test(input)) {
      await sendText(phone, `❌ NIN must be exactly 11 digits. Try again or reply *SKIP*.`);
      return;
    }
    db.prepare(`UPDATE users SET nin = ?, nin_verified = 1 WHERE phone = ?`).run(input, phone);
    ninVerified = 1;
  }
  updateData(phone, { logNin: input, logNinVerified: ninVerified });
  setState(phone, STATES.LOG_REG_BANK);
  await sendText(phone, msg('LOG_REG_BANK', lang));
}

async function handleRegBank(phone, session, input) {
  const lang = session.lang;
  const bank = BANKS_MAP[input];
  if (!bank) {
    await sendText(phone, `Please reply with a number 1–9.`);
    return;
  }
  updateData(phone, { logBank: bank });
  setState(phone, STATES.LOG_REG_ACCOUNT);
  await sendText(phone, `Please send your *10-digit ${bank} account number*:`);
}

async function handleRegAccount(phone, session, input) {
  const lang = session.lang;
  const db   = getDb();

  if (!/^\d{10}$/.test(input)) {
    await sendText(phone, `❌ Account number must be exactly 10 digits. Please try again.`);
    return;
  }

  const { logName, logVehicle, logBaseState, logServiceStates,
          logVehicleReg, logMinCharge, logBank, logNinVerified } = session.data;

  // Insert / update logistics provider record
  db.prepare(`
    INSERT INTO logistics_providers
      (phone, name, provider_type, vehicle_reg, capacity_kg, base_state,
       service_states, nin_verified, bank_name, bank_account, min_charge, is_available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(phone) DO UPDATE SET
      name          = excluded.name,
      provider_type = excluded.provider_type,
      vehicle_reg   = excluded.vehicle_reg,
      capacity_kg   = excluded.capacity_kg,
      base_state    = excluded.base_state,
      service_states= excluded.service_states,
      bank_name     = excluded.bank_name,
      bank_account  = excluded.bank_account,
      min_charge    = excluded.min_charge
  `).run(
    phone, logName, logVehicle.type, logVehicleReg, logVehicle.capacity,
    logBaseState, JSON.stringify(logServiceStates || []), logNinVerified || 0,
    logBank, input, logMinCharge || 0
  );

  setState(phone, STATES.MAIN_MENU);
  await sendText(phone, msg('LOG_REG_COMPLETE', lang, {
    name:          logName,
    vehicleType:   logVehicle.label,
    baseState:     logBaseState,
    serviceStates: (logServiceStates || []).join(', '),
    minCharge:     (logMinCharge || 0).toLocaleString(),
  }));

  await notifyAdmin(`🚛 New logistics provider!\n${logName} (${logVehicle.label})\nBase: ${logBaseState}\nPhone: ${phone}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// DRIVER DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────

async function handleDashboard(phone, session, input) {
  const db   = getDb();
  const lang = session.lang;

  const provider = db.prepare('SELECT * FROM logistics_providers WHERE phone = ?').get(phone);
  if (!provider) {
    setState(phone, STATES.LOG_REG_NAME);
    await sendText(phone, msg('LOG_REG_WELCOME', lang));
    return;
  }

  const activeJobs   = db.prepare(`SELECT COUNT(*) as c FROM delivery_jobs WHERE provider_phone = ? AND status IN ('assigned','picked_up','in_transit')`).get(phone);
  const totalEarned  = db.prepare(`SELECT SUM(quoted_price) as s FROM delivery_jobs WHERE provider_phone = ? AND status = 'delivered'`).get(phone);
  const rating       = calcRating(provider.rating_sum, provider.rating_count);

  const data = {
    name:            provider.name,
    vehicleType:     provider.provider_type.replace(/_/g, ' '),
    baseState:       provider.base_state,
    available:       provider.is_available,
    rating,
    totalDeliveries: provider.total_deliveries,
    totalEarned:     ((totalEarned.s || 0)).toLocaleString('en-NG'),
    activeJobs:      activeJobs.c,
  };

  if (!input || input === 'LOGDASH') {
    setState(phone, STATES.LOG_DASHBOARD);
    await sendText(phone, msg('LOG_DASHBOARD', lang, data));
    return;
  }

  switch (input) {
    case '1': {
      // Toggle availability
      const newAvail = provider.is_available ? 0 : 1;
      db.prepare(`UPDATE logistics_providers SET is_available = ? WHERE phone = ?`).run(newAvail, phone);
      await sendText(phone, `${newAvail ? '🟢 You are now *ONLINE* — you will receive job alerts.' : '🔴 You are now *OFFLINE* — no job alerts until you go online.'}`);
      setState(phone, STATES.MAIN_MENU);
      break;
    }
    case '2': {
      // Active jobs
      const jobs = db.prepare(`
        SELECT * FROM delivery_jobs
        WHERE provider_phone = ? AND status IN ('assigned','picked_up','in_transit')
        ORDER BY created_at DESC LIMIT 5
      `).all(phone);
      if (!jobs.length) {
        await sendText(phone, `📦 No active jobs right now.\n\nReply *LOGDASH* for your dashboard.`);
      } else {
        let msg2 = `📦 *Active Jobs:*\n━━━━━━━━━━━━━━━\n`;
        jobs.forEach(j => {
          msg2 += `🆔 *${j.job_ref}*\n🐄 ${j.animal_type}\n📍 ${j.pickup_state} → ${j.delivery_state}\nStatus: ${j.status}\n━━━━━━━━━━━━━━━\n`;
        });
        await sendText(phone, msg2);
      }
      setState(phone, STATES.MAIN_MENU);
      break;
    }
    case '3': {
      // History
      const done = db.prepare(`
        SELECT * FROM delivery_jobs WHERE provider_phone = ? AND status = 'delivered'
        ORDER BY delivered_at DESC LIMIT 10
      `).all(phone);
      if (!done.length) {
        await sendText(phone, `📜 No completed deliveries yet.`);
      } else {
        let hist = `📜 *Last ${done.length} deliveries:*\n━━━━━━━━━━━━━━━\n`;
        done.forEach(j => {
          hist += `🆔 ${j.job_ref} | ${j.animal_type}\n${j.pickup_state} → ${j.delivery_state} | ₦${j.quoted_price.toLocaleString()}\n`;
        });
        await sendText(phone, hist);
      }
      setState(phone, STATES.MAIN_MENU);
      break;
    }
    case '5':
      setState(phone, STATES.MAIN_MENU);
      break;
    default:
      await sendText(phone, msg('LOG_DASHBOARD', lang, data));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// JOB COMMANDS: ACCEPT <ref> | PASS <ref> | COLLECTED <ref> | DELIVERED <ref>
// ─────────────────────────────────────────────────────────────────────────────

async function handleJobCommand(phone, session, rawInput) {
  const db   = getDb();
  const lang = session.lang;

  const parts  = rawInput.trim().split(/\s+/);
  const cmd    = parts[0]?.toUpperCase();
  const jobRef = parts[1]?.toUpperCase();

  if (!jobRef) {
    await sendText(phone, `Please include the job reference.\n_Example: ACCEPT DL-2026-12345_`);
    return;
  }

  const job = db.prepare('SELECT * FROM delivery_jobs WHERE job_ref = ?').get(jobRef);
  if (!job) {
    await sendText(phone, `❌ Job *${jobRef}* not found.`);
    return;
  }

  switch (cmd) {
    case 'ACCEPT': {
      if (job.status !== 'open') {
        await sendText(phone, `⚠️ Job *${jobRef}* is no longer available (${job.status}).`);
        return;
      }
      db.prepare(`
        UPDATE delivery_jobs
        SET status = 'assigned', provider_phone = ?, assigned_at = ?
        WHERE job_ref = ?
      `).run(phone, nowUnix(), jobRef);

      await sendText(phone, msg('LOG_JOB_ACCEPTED', lang, {
        jobRef,
        sellerPhone: job.seller_phone,
        pickupAddress: job.pickup_address,
        pickupState: job.pickup_state,
        pickupCode: job.pickup_code,
      }));

      // Notify seller
      await sendText(job.seller_phone, `🚛 *A driver has been assigned!*\n\nJob: *${jobRef}*\nDriver will contact you shortly.\n\n*Give the driver this pickup code to confirm collection:*\n🔑 *${job.pickup_code}*`);
      // Notify buyer
      await sendText(job.buyer_phone,  `🚛 *Driver assigned for your livestock!*\n\nJob: *${jobRef}*\nPickup from seller has started.\n\n*Your delivery code (give to driver on arrival):*\n🔑 *${job.delivery_code}*`);
      break;
    }

    case 'PASS': {
      // Just acknowledge — job remains open for others
      await sendText(phone, `Okay, job *${jobRef}* skipped. You'll get more alerts soon.`);
      break;
    }

    case 'COLLECTED': {
      if (job.status !== 'assigned') {
        await sendText(phone, `⚠️ Job *${jobRef}* status is ${job.status}.`);
        return;
      }

      setState(phone, STATES.LOG_ENTER_PICKUP_CODE);
      updateData(phone, { activeJobRef: jobRef });
      await sendText(phone, `🔑 *Enter the pickup code* given to you by the seller:\n\n_(4-digit code)_`);
      break;
    }

    case 'DELIVERED': {
      if (!['picked_up', 'in_transit'].includes(job.status)) {
        await sendText(phone, `⚠️ Job *${jobRef}* status is ${job.status}.`);
        return;
      }

      setState(phone, STATES.LOG_ENTER_DELIVERY_CODE);
      updateData(phone, { activeJobRef: jobRef });
      await sendText(phone, `🔑 *Enter the delivery code* from the buyer:\n\n_(4-digit code)_`);
      break;
    }

    default:
      await sendText(phone, `Unknown command. Use ACCEPT, PASS, COLLECTED, or DELIVERED.`);
  }
}

// Verify pickup code
async function handlePickupCode(phone, session, input) {
  const db     = getDb();
  const lang   = session.lang;
  const jobRef = session.data.activeJobRef;
  const job    = db.prepare('SELECT * FROM delivery_jobs WHERE job_ref = ?').get(jobRef);

  if (!job) {
    setState(phone, STATES.MAIN_MENU);
    return;
  }

  if (input.trim() !== job.pickup_code) {
    await sendText(phone, `❌ Wrong pickup code. Please try again or contact support.\n\n📞 +234 812 345 6789`);
    return;
  }

  db.prepare(`UPDATE delivery_jobs SET status = 'picked_up', picked_up_at = ? WHERE job_ref = ?`)
    .run(nowUnix(), jobRef);

  setState(phone, STATES.MAIN_MENU);
  await sendText(phone, msg('LOG_DELIVERY_CODE', lang, {
    jobRef,
    deliveryAddress: job.delivery_address,
    deliveryState: job.delivery_state,
    buyerPhone: job.buyer_phone,
    deliveryCode: job.delivery_code,
  }));

  await sendText(job.seller_phone, `✅ *Pickup confirmed!*\nDriver has collected the animal for job *${jobRef}*.\n\nFunds remain in escrow until buyer confirms receipt.`);
  await sendText(job.buyer_phone,  `🚛 *Your animal is on the way!*\nJob: *${jobRef}*\n\nRemember your delivery code: 🔑 *${job.delivery_code}*`);
}

// Verify delivery code
async function handleDeliveryCode(phone, session, input) {
  const db     = getDb();
  const lang   = session.lang;
  const jobRef = session.data.activeJobRef;
  const job    = db.prepare('SELECT * FROM delivery_jobs WHERE job_ref = ?').get(jobRef);

  if (!job) {
    setState(phone, STATES.MAIN_MENU);
    return;
  }

  if (input.trim() !== job.delivery_code) {
    await sendText(phone, `❌ Wrong delivery code. Ask the buyer for the code or contact support.\n\n📞 +234 812 345 6789`);
    return;
  }

  db.prepare(`UPDATE delivery_jobs SET status = 'delivered', delivered_at = ? WHERE job_ref = ?`)
    .run(nowUnix(), jobRef);
  db.prepare(`UPDATE logistics_providers SET total_deliveries = total_deliveries + 1 WHERE phone = ?`).run(phone);

  setState(phone, STATES.MAIN_MENU);

  const provider = db.prepare('SELECT * FROM logistics_providers WHERE phone = ?').get(phone);
  await sendText(phone, `🎉 *Delivery complete!*\nJob: *${jobRef}*\n\n✅ Payment of ₦${(job.quoted_price || 0).toLocaleString()} will be processed to ${provider?.bank_name} within 24 hours.\n\nTotal deliveries: ${(provider?.total_deliveries || 0)}`);

  await sendText(job.buyer_phone, `📦 *Your animal has arrived!*\n\nJob: *${jobRef}*\n\nPlease confirm you have received and inspected the animal.\nReply to the escrow message or type *STATUS*.`);
  await sendText(job.seller_phone, `✅ *Delivery confirmed by driver!*\nJob: *${jobRef}*`);
}

// ─────────────────────────────────────────────────────────────────────────────
// CREATE DELIVERY JOB (called from buyer handler after payment)
// ─────────────────────────────────────────────────────────────────────────────
async function createDeliveryJob(txnRef, listing, buyer, seller, buyerDeliveryState, buyerAddress) {
  const db           = getDb();
  const jobRef       = generateJobRef();
  const pickupCode   = generateCode();
  const deliveryCode = generateCode();

  const neededType   = getNeededProviderType(listing.animal_type, listing.weight_kg);
  const quotedPrice  = estimatePrice(neededType, listing.location_state, buyerDeliveryState);

  db.prepare(`
    INSERT INTO delivery_jobs
      (job_ref, txn_ref, buyer_phone, seller_phone,
       pickup_state, pickup_lga,
       delivery_state, delivery_address,
       animal_type, animal_weight_kg,
       provider_type_needed, quoted_price,
       pickup_code, delivery_code)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    jobRef, txnRef, buyer.phone, seller.phone,
    listing.location_state, listing.location_lga,
    buyerDeliveryState, buyerAddress || '',
    listing.animal_type, listing.weight_kg,
    neededType, quotedPrice,
    pickupCode, deliveryCode
  );

  // Link job to transaction
  db.prepare(`UPDATE transactions SET logistics_job_id = (SELECT id FROM delivery_jobs WHERE job_ref = ?) WHERE txn_ref = ?`)
    .run(jobRef, txnRef);

  // Notify matching available providers
  const stateFilter  = buyerDeliveryState;
  const providers = db.prepare(`
    SELECT * FROM logistics_providers
    WHERE is_active = 1 AND is_available = 1
      AND provider_type = ?
      AND (base_state = ? OR service_states LIKE '%ALL%' OR service_states LIKE ?)
    LIMIT 10
  `).all(neededType, listing.location_state, `%${listing.location_state}%`);

  const alertMsg = {
    jobRef,
    animalType:  listing.animal_type,
    quantity:    1,
    weightKg:    listing.weight_kg || 'N/A',
    pickupState: listing.location_state,
    pickupLga:   listing.location_lga,
    deliveryState: buyerDeliveryState,
    deliveryLga:  '',
    quotedPrice:  quotedPrice.toLocaleString('en-NG'),
    notes: listing.description || '',
  };

  for (const p of providers) {
    try {
      const pLang = db.prepare('SELECT lang FROM sessions WHERE phone = ?').get(p.phone);
      await sendText(p.phone, msg('LOG_JOB_ALERT', pLang?.lang || 'en', alertMsg));
    } catch (e) {
      console.error(`Failed to notify provider ${p.phone}:`, e.message);
    }
  }

  return { jobRef, quotedPrice, pickupCode, deliveryCode, providersNotified: providers.length };
}

module.exports = {
  handleRegName,
  handleRegType,
  handleRegState,
  handleRegServiceStates,
  handleRegVehicle,
  handleRegMinCharge,
  handleRegNIN,
  handleRegBank,
  handleRegAccount,
  handleDashboard,
  handleJobCommand,
  handlePickupCode,
  handleDeliveryCode,
  createDeliveryJob,
};
