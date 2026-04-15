# 🐄 NaijaStock Bot v2

WhatsApp livestock marketplace bot built on **Node.js + Twilio + Paystack + SQLite**.  
Connects livestock buyers, sellers, and logistics providers across Nigeria — all via WhatsApp.

---

## ✨ What's New in v2

| Feature | Details |
|---|---|
| 🌍 **4 Languages** | English, Hausa, Yoruba, Igbo |
| 🚚 **Logistics Module** | Book cattle trucks, pickup trucks, motorcycles, keke, refrigerated vans, GIG courier |
| 📦 **Provider Registration** | Logistics providers register vehicle, states, bank, NIN via WhatsApp |
| 🔔 **Price Alerts** | Buyers subscribe to alerts for animal type + max price |
| 🔥 **Listing Boost** | Sellers pay to pin at top of search results (3/7/14/30 days) |
| 📍 **12-State Search** | Kaduna, Kano, Sokoto, Katsina, Zamfara, Kebbi, Niger, Borno, Lagos, Abuja, Oyo, Rivers + any |

---

## 🗂 Project Structure

```
naijastockbot/
├── server.js                    # Express server + Twilio webhook
├── bot/
│   ├── router.js                # Routes every message to the right handler
│   ├── session.js               # SQLite-backed session state machine
│   ├── messages.js              # All UI text in English / Hausa / Yoruba / Igbo
│   └── handlers/
│       ├── buyer.js             # Search, buy, escrow, logistics, inspect, dispute
│       ├── seller.js            # Register, post listings, dashboard, boost
│       ├── logistics.js         # Provider registration, job dispatch, pickup/delivery codes
│       └── shared.js            # Language picker, main menu, price alerts, reviews
├── db/
│   └── database.js              # SQLite schema (users, listings, transactions,
│                                #   logistics_providers, delivery_jobs,
│                                #   price_alerts, boost_purchases, sessions, reviews)
├── services/
│   ├── whatsapp.js              # Twilio sendText / sendMedia / notifyAdmin
│   └── paystack.js              # Payment verification, bank resolution, transfers
├── utils/
│   └── helpers.js               # Fee calculator, ref generators, date helpers
├── .env.example                 # Copy to .env and fill in
└── package.json
```

---

## 🚀 Quick Start

```bash
npm install
cp .env.example .env          # Fill in Twilio, Paystack, escrow account details
npm run dev                   # Start with nodemon
# Expose via ngrok: ngrok http 3000
# Set Twilio webhook: https://your-ngrok-url.ngrok.io/webhook
```

---

## 💬 User Flows

**Buyer:** Welcome → Language → Search (Type → State) → Browse → View → Buy → Pay → Logistics? → Inspect → Release  
**Seller:** Register (Name → NIN → Bank) → Post (Type → Breed → Age/Weight → Price → Location → Photos) → Dashboard  
**Provider:** Register (Vehicle → States → NIN → Bank) → Receive job alerts → ACCEPT → Collect → Deliver  
**Alerts:** Main Menu → Alerts → Pick Type → Set Max Price → Get notified on new listings  

---

## 🔑 Global Shortcuts

| Command | Action |
|---|---|
| `MENU` or `0` | Return to main menu |
| `CANCEL` | Cancel current flow |
| `DASHBOARD` | Seller dashboard |
| `LOGDASH` | Logistics provider dashboard |
| `ALERTS` / `NEWALERT` | Manage price alerts |
| `DELALERTS` | Delete all alerts |
| `VIEW NS-0042` | Jump to listing by ref |
| `ACCEPT DL-XXXXX` | Accept a delivery job |
| `PASS DL-XXXXX` | Decline a delivery job |
| `COLLECTED DL-XXXXX` | Confirm animal collected |
| `DELIVERED DL-XXXXX` | Confirm delivery made |

---

## 🚚 Vehicle Types

| Type | Capacity | Best For |
|---|---|---|
| Motorcycle | 50 kg | Small poultry |
| Keke Napep | 150 kg | Goats, small rams |
| GIG Courier | 100 kg | Small packaged animals |
| Pickup Truck | 500 kg | Rams, sheep, goats |
| Cattle Truck | 5,000 kg | Cattle, camels |
| Refrigerated Van | 800 kg | Poultry |

---

## 💰 Fee Structure

| Item | Default | Env Key |
|---|---|---|
| Platform fee | 2.5% | `PLATFORM_FEE_PERCENT` |
| Transfer fee | ₦100 | `TRANSFER_FEE` |
| Seller delivery window | 3 days | `SELLER_DELIVERY_DAYS` |
| Buyer inspection window | 48 hours | `BUYER_INSPECTION_HOURS` |

---

## 🌍 Language Support

Select language at welcome screen:  
**1** English · **2** Hausa · **3** Yoruba · **4** Igbo

All menus, confirmations, alerts, and errors are fully translated across all four languages.
