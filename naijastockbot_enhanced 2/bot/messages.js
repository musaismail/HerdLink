// bot/messages.js
// All bot message text. 4 languages: English (en), Hausa (ha), Yoruba (yo), Igbo (ig)
// Usage: msg('KEY', lang)   or   msg('KEY', lang, { data })

const templates = {

  // ── Language selection ───────────────────────────────────────────────────
  WELCOME: {
    en: `👋 *Sannu! Welcome to NaijaStock* 🐄\n\nNigeria's #1 trusted livestock marketplace.\nBuy and sell cattle, goats, rams and more — safely.\n\n_Choose your language / Zaɓi harshe:_\n\n1️⃣ English\n2️⃣ Hausa هوسا\n3️⃣ Yoruba\n4️⃣ Igbo`,
    ha: `👋 *Sannu da zuwa NaijaStock* 🐄\n\nKasuwar dabbobinku ta aminci — mafi girma a Najeriya.\nSayi da sayarwa da shanu, awaki, raguna.\n\nZaɓi harshe:\n\n1️⃣ English\n2️⃣ Hausa هوسا\n3️⃣ Yoruba\n4️⃣ Igbo`,
    yo: `👋 *Ẹ káàbọ̀ sí NaijaStock* 🐄\n\nÀjọ ọjà ẹran àgbẹ̀ tí a fọkàn tán jùlọ ní Nàìjíríà.\nRa àti tà màlúù, ewúrẹ́, àgùtàn àti àwọn mìíràn.\n\nJọ̀wọ́ yan èdè rẹ:\n\n1️⃣ English\n2️⃣ Hausa هوسا\n3️⃣ Yoruba\n4️⃣ Igbo`,
    ig: `👋 *Nnọọ na NaijaStock* 🐄\n\nÀhịa anụ ọhịa kacha amara na Naịjịrịa.\nZụọ ma ree ehi, ewu, atụrụ ma ọ bụ ndị ọzọ.\n\nChọọ asụsụ gị:\n\n1️⃣ English\n2️⃣ Hausa هوسا\n3️⃣ Yoruba\n4️⃣ Igbo`,
  },

  // ── Main menu ────────────────────────────────────────────────────────────
  MAIN_MENU: {
    en: `🐄 *NaijaStock Main Menu*\n\nWhat would you like to do?\n\n1️⃣ 🔍 Search & buy animals\n2️⃣ 🏪 Sell my animals\n3️⃣ 🚚 Logistics & delivery\n4️⃣ 📦 My orders & listings\n5️⃣ 💰 My wallet & payments\n6️⃣ 🔔 Price alerts\n7️⃣ ❓ Help & Support\n\n_Reply with a number (1–7)_`,
    ha: `🐄 *Menu na NaijaStock*\n\nMene kake so ka yi?\n\n1️⃣ 🔍 Nemi & saye dabbobi\n2️⃣ 🏪 Sayar da dabbobina\n3️⃣ 🚚 Dabara & jigilar kaya\n4️⃣ 📦 Oda & lissafina\n5️⃣ 💰 Kudin na\n6️⃣ 🔔 Faɗakarwa ta farashi\n7️⃣ ❓ Taimako\n\n_Amsa da lamba (1–7)_`,
    yo: `🐄 *Àkójọ Àkọkọ NaijaStock*\n\nKíni o fẹ́ ṣe?\n\n1️⃣ 🔍 Wá & ra ẹran\n2️⃣ 🏪 Ta ẹran mi\n3️⃣ 🚚 Ìrìnnà & ìjiṣẹ́\n4️⃣ 📦 Àwọn àṣẹ & àtòjọ mi\n5️⃣ 💰 Apamọ́wọ́ mi\n6️⃣ 🔔 Ìkìlọ̀ iye ọjà\n7️⃣ ❓ Ìrànlọ́wọ́\n\n_Dáhùn pẹ̀lú nọ́mbà (1–7)_`,
    ig: `🐄 *Isi Nhọrọ NaijaStock*\n\nGịnị ị chọrọ ime?\n\n1️⃣ 🔍 Chọọ & zụọ anụmanụ\n2️⃣ 🏪 Ree anụmanụ m\n3️⃣ 🚚 Nnyefe & ọrụ\n4️⃣ 📦 Iwu & ndepụta m\n5️⃣ 💰 Akpa ego m\n6️⃣ 🔔 Ọdịebe ọnụahịa\n7️⃣ ❓ Enyemaka\n\n_Zaghara nọmba (1–7)_`,
  },

  // ── Search ───────────────────────────────────────────────────────────────
  SEARCH_PICK_TYPE: {
    en: `🐄 *What type of animal are you looking for?*\n\n1️⃣ 🐄 Cattle / Bull\n2️⃣ 🐐 Goat\n3️⃣ 🐏 Ram\n4️⃣ 🐑 Sheep\n5️⃣ 🐪 Camel\n6️⃣ 🐓 Poultry\n\n_Reply with a number_`,
    ha: `🐄 *Wane irin dabba kake nema?*\n\n1️⃣ 🐄 Shanu\n2️⃣ 🐐 Akuya\n3️⃣ 🐏 Rago\n4️⃣ 🐑 Tunkiya\n5️⃣ 🐪 Raƙumi\n6️⃣ 🐓 Kaji\n\n_Amsa da lamba_`,
    yo: `🐄 *Irú ẹran wo ni o n wá?*\n\n1️⃣ 🐄 Màlúù\n2️⃣ 🐐 Ewúrẹ́\n3️⃣ 🐏 Àgùtàn-àgọ\n4️⃣ 🐑 Àgùtàn\n5️⃣ 🐪 Ràkúnmí\n6️⃣ 🐓 Adìẹ\n\n_Dáhùn pẹ̀lú nọ́mbà_`,
    ig: `🐄 *Ụdị anụmanụ ole ị na-achọ?*\n\n1️⃣ 🐄 Ehi\n2️⃣ 🐐 Ewu\n3️⃣ 🐏 Atụrụ-oke\n4️⃣ 🐑 Atụrụ\n5️⃣ 🐪 Ụta\n6️⃣ 🐓 Ọkụkọ\n\n_Zaghara nọmba_`,
  },

  SEARCH_PICK_STATE: {
    en: () => `📍 *Which state are you buying from?*\n_(Closer = cheaper transport)_\n\n1️⃣ Kaduna  2️⃣ Kano\n3️⃣ Sokoto  4️⃣ Katsina\n5️⃣ Lagos   6️⃣ Abuja (FCT)\n7️⃣ Oyo     8️⃣ Anambra\n9️⃣ Rivers  🔟 Borno\n1️⃣1️⃣ Enugu  1️⃣2️⃣ Kogi\n\n0️⃣ Any state\n\n_Reply with a number_`,
    ha: () => `📍 *Wane jiha kake son saya daga?*\n\n1️⃣ Kaduna  2️⃣ Kano\n3️⃣ Sokoto  4️⃣ Katsina\n5️⃣ Legas   6️⃣ Abuja (FCT)\n7️⃣ Oyo     8️⃣ Anambra\n9️⃣ Ribas   🔟 Borno\n1️⃣1️⃣ Enugu  1️⃣2️⃣ Kogi\n\n0️⃣ Kowane jiha\n\n_Amsa da lamba_`,
    yo: () => `📍 *Ìpínlẹ̀ wo ni o ra lọ?*\n\n1️⃣ Kaduna  2️⃣ Kano\n3️⃣ Sokoto  4️⃣ Katsina\n5️⃣ Lagos   6️⃣ Abuja (FCT)\n7️⃣ Oyo     8️⃣ Anambra\n9️⃣ Rivers  🔟 Borno\n1️⃣1️⃣ Enugu  1️⃣2️⃣ Kogi\n\n0️⃣ Ìpínlẹ̀ èyíkéyìí\n\n_Dáhùn pẹ̀lú nọ́mbà_`,
    ig: () => `📍 *Steeti ole ị na-azụ site?*\n\n1️⃣ Kaduna  2️⃣ Kano\n3️⃣ Sokoto  4️⃣ Katsina\n5️⃣ Lagos   6️⃣ Abuja (FCT)\n7️⃣ Oyo     8️⃣ Anambra\n9️⃣ Rivers  🔟 Borno\n1️⃣1️⃣ Enugu  1️⃣2️⃣ Kogi\n\n0️⃣ Steeti ọ bụla\n\n_Zaghara nọmba_`,
  },

  NO_LISTINGS_FOUND: {
    en: (d) => `😔 No *${d.type}* listings found in *${d.state}* right now.\n\n1️⃣ Search in a different state\n2️⃣ Search for a different animal\n3️⃣ 🔔 Alert me when one is listed`,
    ha: (d) => `😔 Ba a samu ${d.type} a ${d.state} yanzu.\n\n1️⃣ Nemi a wata jiha\n2️⃣ Nemi wata dabba\n3️⃣ 🔔 Sanar da ni idan aka samu`,
    yo: (d) => `😔 A kò rí àtòjọ *${d.type}* ní *${d.state}* ní báyìí.\n\n1️⃣ Wá ní ìpínlẹ̀ mìíràn\n2️⃣ Wá ẹran mìíràn\n3️⃣ 🔔 Jẹ́ kí n mọ̀ nígbà tí a bá ṣàtòjọ`,
    ig: (d) => `😔 Enweghị ndepụta *${d.type}* na *${d.state}* ugbu a.\n\n1️⃣ Chọọ na steeti ọzọ\n2️⃣ Chọọ anụmanụ ọzọ\n3️⃣ 🔔 Gwa m mgbe e depụtara`,
  },

  LISTING_RESULTS_HEADER: {
    en: (d) => `🎯 *Found ${d.count} ${d.type}(s) in ${d.state}*\n\nTop results:\n`,
    ha: (d) => `🎯 *An sami ${d.count} ${d.type} a ${d.state}*\n\nNatijoji mafi kyau:\n`,
    yo: (d) => `🎯 *A rí ${d.count} ${d.type} ní ${d.state}*\n\nÀwọn ìyọrísí tóógbára:\n`,
    ig: (d) => `🎯 *Hụrụ ${d.count} ${d.type} na ${d.state}*\n\nNsonaazụ kachasị mma:\n`,
  },

  LISTING_CARD: {
    en: (d) => `━━━━━━━━━━━━━━━\n${d.verified ? '✅ *Verified Seller*\n' : ''}🆔 *#${d.ref}*\n🐄 *${d.name}*\n📍 ${d.location}\n⚖️ ${d.age} · ${d.weight}\n💰 *₦${d.price}*\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━`,
    ha: (d) => `━━━━━━━━━━━━━━━\n${d.verified ? '✅ *Tabbataccen mai siyarwa*\n' : ''}🆔 *#${d.ref}*\n🐄 *${d.name}*\n📍 ${d.location}\n⚖️ ${d.age} · ${d.weight}\n💰 *₦${d.price}*\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━`,
    yo: (d) => `━━━━━━━━━━━━━━━\n${d.verified ? '✅ *Agbẹjọrò tí a fọkàn tán*\n' : ''}🆔 *#${d.ref}*\n🐄 *${d.name}*\n📍 ${d.location}\n⚖️ ${d.age} · ${d.weight}\n💰 *₦${d.price}*\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━`,
    ig: (d) => `━━━━━━━━━━━━━━━\n${d.verified ? '✅ *Onye ire ahịa ekwerela*\n' : ''}🆔 *#${d.ref}*\n🐄 *${d.name}*\n📍 ${d.location}\n⚖️ ${d.age} · ${d.weight}\n💰 *₦${d.price}*\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━`,
  },

  LISTING_RESULTS_FOOTER: {
    en: () => `\nReply with a listing number to view details, or:\n*MORE* — show more  |  *0* — main menu`,
    ha: () => `\nAmsa da lamba don bayani, ko:\n*MORE* — ƙarin  |  *0* — menu`,
    yo: () => `\nDáhùn pẹ̀lú nọ́mbà fún àlàyé, tàbí:\n*MORE* — fihàn síi  |  *0* — àkójọ àkọkọ`,
    ig: () => `\nZaghara nọmba maka nkọwa, ma ọ bụ:\n*MORE* — gosi ọzọ  |  *0* — isi nhọrọ`,
  },

  LISTING_DETAIL: {
    en: (d) => `🐄 *${d.name.toUpperCase()} — #${d.ref}*\n━━━━━━━━━━━━━━━\n${d.verified ? '✅ Verified Seller\n' : '⚠️ Unverified Seller\n'}📍 ${d.lga}, ${d.state}\n⚖️ Weight: ~${d.weight}kg\n🎂 Age: ${d.age}\n💰 Price: *₦${d.price}*\n━━━━━━━━━━━━━━━\n👤 Seller: ${d.sellerName}\n⭐ Rating: ${d.rating}\n📸 ${d.photoCount} photo(s) available\n━━━━━━━━━━━━━━━\n\nWhat would you like to do?\n1️⃣ 💳 Buy with Escrow (SAFE)\n2️⃣ 💬 Message seller\n3️⃣ 📸 Request more photos\n4️⃣ ← Back to results\n5️⃣ 🏠 Main menu`,
    ha: (d) => `🐄 *${d.name.toUpperCase()} — #${d.ref}*\n━━━━━━━━━━━━━━━\n${d.verified ? '✅ Tabbataccen mai siyarwa\n' : '⚠️ Ba a tabbata ba\n'}📍 ${d.lga}, ${d.state}\n⚖️ Nauyi: ~${d.weight}kg\n🎂 Shekara: ${d.age}\n💰 Farashi: *₦${d.price}*\n━━━━━━━━━━━━━━━\n👤 ${d.sellerName}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n\n1️⃣ 💳 Saya ta Escrow\n2️⃣ 💬 Tuntubi mai siyarwa\n3️⃣ 📸 Nemi ƙarin hotuna\n4️⃣ ← Koma baya\n5️⃣ 🏠 Menu`,
    yo: (d) => `🐄 *${d.name.toUpperCase()} — #${d.ref}*\n━━━━━━━━━━━━━━━\n${d.verified ? '✅ Agbẹjọrò tí a fọkàn tán\n' : '⚠️ Agbẹjọrò tí a kò fọkàn tán\n'}📍 ${d.lga}, ${d.state}\n⚖️ Ìwọ̀n: ~${d.weight}kg\n🎂 Ọjọ́ orí: ${d.age}\n💰 Iye: *₦${d.price}*\n━━━━━━━━━━━━━━━\n👤 ${d.sellerName}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n\n1️⃣ 💳 Ra pẹ̀lú Escrow\n2️⃣ 💬 Kọ sí agbẹjọrò\n3️⃣ 📸 Béèrè fún àwọn fọ́tò\n4️⃣ ← Padà sẹ́yìn\n5️⃣ 🏠 Àkójọ àkọkọ`,
    ig: (d) => `🐄 *${d.name.toUpperCase()} — #${d.ref}*\n━━━━━━━━━━━━━━━\n${d.verified ? '✅ Onye ire ahịa ekwerela\n' : '⚠️ Onye ire ahịa enweghị nkwenye\n'}📍 ${d.lga}, ${d.state}\n⚖️ Ibu: ~${d.weight}kg\n🎂 Afọ: ${d.age}\n💰 Ọnụ ahịa: *₦${d.price}*\n━━━━━━━━━━━━━━━\n👤 ${d.sellerName}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n\n1️⃣ 💳 Zụọ site na Escrow\n2️⃣ 💬 Zipu onye ire ahịa ozi\n3️⃣ 📸 Rịọ ọnụ foto\n4️⃣ ← Laghachi azụ\n5️⃣ 🏠 Isi nhọrọ`,
  },

  // ── Escrow / Payment ─────────────────────────────────────────────────────
  ESCROW_INTRO: {
    en: (d) => `🔒 *NaijaStock Secure Escrow*\n\n✅ Your money is LOCKED safely\n✅ Seller cannot touch it until you confirm receipt\n✅ ${d.inspectHours} hours to inspect after delivery\n✅ NaijaStock resolves all disputes\n\n*Payment breakdown:*\n━━━━━━━━━━━━━━━\n🐄 Animal price:       ₦${d.animalPrice}\n📊 Escrow fee (2.5%):  ₦${d.fee}\n🏦 Transfer fee:        ₦${d.transferFee}\n━━━━━━━━━━━━━━━\n💰 *TOTAL:   ₦${d.total}*\n━━━━━━━━━━━━━━━\n\n1️⃣ ✅ Yes, proceed to payment\n2️⃣ ❌ No, go back`,
    ha: (d) => `🔒 *NaijaStock Escrow*\n\n✅ Kudinku an KULLE\n✅ Mai siyarwa ba zai iya taɓa kudinku ba\n✅ Sa'o'i ${d.inspectHours} don duba\n\n*Biyan kuɗi:*\n━━━━━━━━━━━━━━━\n🐄 Farashin dabba:    ₦${d.animalPrice}\n📊 Kudin escrow:      ₦${d.fee}\n🏦 Kudin canja:       ₦${d.transferFee}\n━━━━━━━━━━━━━━━\n💰 *JIMILLAR: ₦${d.total}*\n━━━━━━━━━━━━━━━\n\n1️⃣ ✅ Ee, ci gaba\n2️⃣ ❌ A'a, koma baya`,
    yo: (d) => `🔒 *NaijaStock Escrow Àìléwu*\n\n✅ Owó rẹ TIIPA dáadáa\n✅ Agbẹjọrò kò lè fọwọ́ owó bó\n✅ Wákàtí ${d.inspectHours} láti ṣàyẹ̀wò\n\n*Ìpín owó:*\n━━━━━━━━━━━━━━━\n🐄 Iye ẹran:           ₦${d.animalPrice}\n📊 Owó escrow (2.5%):  ₦${d.fee}\n🏦 Owó gbígbé:         ₦${d.transferFee}\n━━━━━━━━━━━━━━━\n💰 *ÀPAPỌ̀: ₦${d.total}*\n━━━━━━━━━━━━━━━\n\n1️⃣ ✅ Bẹ́ẹ̀ni, tẹ̀síwájú\n2️⃣ ❌ Rárá, padà`,
    ig: (d) => `🔒 *NaijaStock Escrow Nchedo*\n\n✅ Ego gị na-echekwa NCHEDO\n✅ Onye ire ahịa enweghị ike imetụta ya\n✅ Awa ${d.inspectHours} iji lelee mgbe ịnata\n\n*Nkewa ego:*\n━━━━━━━━━━━━━━━\n🐄 Ọnụahịa anụmanụ: ₦${d.animalPrice}\n📊 Ụgwọ escrow (2.5%): ₦${d.fee}\n🏦 Ụgwọ nnyefe: ₦${d.transferFee}\n━━━━━━━━━━━━━━━\n💰 *NGỤKỌTA: ₦${d.total}*\n━━━━━━━━━━━━━━━\n\n1️⃣ ✅ Ee, gaa n'ihu\n2️⃣ ❌ Mba, laghachi`,
  },

  PAYMENT_DETAILS: {
    en: (d) => `🏦 *Send payment to:*\n━━━━━━━━━━━━━━━\nBank:    *${d.bankName}*\nAccount: *${d.accountNo}*\nName:    *${d.accountName}*\nAmount:  *₦${d.total}*\nRef:     *${d.ref}*\n━━━━━━━━━━━━━━━\n⚠️ *Use the EXACT reference above*\n\nOnce you transfer, reply *PAID* 👇`,
    ha: (d) => `🏦 *Aika kuɗi zuwa:*\n━━━━━━━━━━━━━━━\nBanki:   *${d.bankName}*\nAkanti:  *${d.accountNo}*\nSuna:    *${d.accountName}*\nAdadi:   *₦${d.total}*\nRef:     *${d.ref}*\n━━━━━━━━━━━━━━━\n⚠️ *Yi amfani da ref da ke sama*\n\nBayan canja, amsa *PAID* 👇`,
    yo: (d) => `🏦 *Rán owó sí:*\n━━━━━━━━━━━━━━━\nBánkì:   *${d.bankName}*\nÀkáǹtì:  *${d.accountNo}*\nOrúkọ:   *${d.accountName}*\nOwó:     *₦${d.total}*\nRef:     *${d.ref}*\n━━━━━━━━━━━━━━━\n⚠️ *Lo àmì ìdánimọ̀ tó wà lókè*\n\nLẹ́hìn ìfán, dáhùn *PAID* 👇`,
    ig: (d) => `🏦 *Zipu ego na:*\n━━━━━━━━━━━━━━━\nBankị:   *${d.bankName}*\nAkaụntụ: *${d.accountNo}*\nAha:     *${d.accountName}*\nEgo:     *₦${d.total}*\nRef:     *${d.ref}*\n━━━━━━━━━━━━━━━\n⚠️ *Jiri ref dị n'elu*\n\nMgbe ị zichara, zaghara *PAID* 👇`,
  },

  PAYMENT_VERIFYING: {
    en: `⏳ *Verifying your payment...*\n_About 30 seconds_`,
    ha: `⏳ *Ana tabbatar da biyan ku...*\n_Kimanin daƙiƙa 30_`,
    yo: `⏳ *N ṣàyẹ̀wò ìsanwó rẹ...*\n_Bíi ìdákẹ́jẹ̀ 30_`,
    ig: `⏳ *Na-enyocha ụgwọ gị...*\n_Ihe sekọnd 30_`,
  },

  PAYMENT_CONFIRMED: {
    en: (d) => `✅ *PAYMENT CONFIRMED!*\n\n🔒 ₦${d.total} is now locked in escrow.\n\n📲 *${d.sellerName} has been notified.* They will contact you within 1 hour.\n\n🆔 Transaction: *${d.txnRef}*\n\nWould you like to arrange *logistics/delivery*?\n\n1️⃣ 🚚 Yes — arrange delivery (we'll find a driver)\n2️⃣ 🤝 No — I'll collect myself / arrange privately\n3️⃣ 📦 Check order status`,
    ha: (d) => `✅ *BIYAN KUƊI AN TABBATA!*\n\n🔒 ₦${d.total} an KULLE.\n\n📲 *An sanar da ${d.sellerName}.*\n\n🆔 *${d.txnRef}*\n\nKuna son shirya *jigilar kaya*?\n\n1️⃣ 🚚 Ee — shirya jigilar\n2️⃣ 🤝 A'a — zan karɓi kaina\n3️⃣ 📦 Duba yanayin oda`,
    yo: (d) => `✅ *ÌSANWÓ TÍ A JẸ́RÌÍ!*\n\n🔒 ₦${d.total} ti tiipa.\n\n📲 *A ti jẹ́ kí ${d.sellerName} mọ̀.*\n\n🆔 *${d.txnRef}*\n\nṢé o fẹ́ gbẹ̀rọ *ìrìnnà*?\n\n1️⃣ 🚚 Bẹ́ẹ̀ni — gbẹ̀rọ ìrìnnà\n2️⃣ 🤝 Rárá — èmi yóò gba ara mi\n3️⃣ 📦 Ṣàyẹ̀wò ipò àṣẹ`,
    ig: (d) => `✅ *AKWỤ ỤGWỌ EKWESỊRỊ!*\n\n🔒 ₦${d.total} echekwara.\n\n📲 *Amara ${d.sellerName}.*\n\n🆔 *${d.txnRef}*\n\nỌ dị mma ị họrọ *nnyefe*?\n\n1️⃣ 🚚 Ee — hazie nnyefe\n2️⃣ 🤝 Mba — m ga-anata onwe m\n3️⃣ 📦 Lelee ọnọdụ iwu`,
  },

  PAYMENT_NOT_FOUND: {
    en: (d) => `❌ *Payment not yet verified.*\n\nCheck:\n• Reference: *${d.ref}*\n• Amount: *₦${d.total}*\n\n1️⃣ ✅ I paid — check again\n2️⃣ ❌ Cancel this order`,
    ha: (d) => `❌ *Ba mu tabbatar da biyan ku ba.*\n\nTabbatar ref: *${d.ref}*\nAdadi: *₦${d.total}*\n\n1️⃣ ✅ Na biya — duba sake\n2️⃣ ❌ Soke`,
    yo: (d) => `❌ *A kò fọwọ́ sí ìsanwó rẹ.*\n\nÀmì: *${d.ref}*\nOwó: *₦${d.total}*\n\n1️⃣ ✅ Mo san — ṣàyẹ̀wò mọ\n2️⃣ ❌ Fagilee`,
    ig: (d) => `❌ *Akwụghị ụgwọ ka a nyochara.*\n\nRef: *${d.ref}*\nEgo: *₦${d.total}*\n\n1️⃣ ✅ Akwụọla m — lelee ọzọ\n2️⃣ ❌ Kagbuo`,
  },

  CONFIRM_RECEIPT_PROMPT: {
    en: (d) => `📦 *Order Update: #${d.txnRef}*\n\n${d.sellerName} says the animal is on its way.\n\n1️⃣ ✅ Received & happy — release payment\n2️⃣ ⚠️ Problem — raise a dispute\n3️⃣ ⏳ Not yet received`,
    ha: (d) => `📦 *Sabuntawar oda: #${d.txnRef}*\n\n${d.sellerName} ya ce dabbar tana zuwa.\n\n1️⃣ ✅ Na karɓi kuma na gamsu\n2️⃣ ⚠️ Matsala — bude kara\n3️⃣ ⏳ Ban karɓi ba tukuna`,
    yo: (d) => `📦 *Ìmúdójúìwọ̀n àṣẹ: #${d.txnRef}*\n\n1️⃣ ✅ Gbà & inú mi dun — sọ owó di ọ̀fẹ́\n2️⃣ ⚠️ Ìṣòro — ṣe ẹjọ\n3️⃣ ⏳ Mi ò tí i gbà`,
    ig: (d) => `📦 *Nkọwa iwu: #${d.txnRef}*\n\n1️⃣ ✅ Natara & anụ m obi ụtọ — tọhapụ ụgwọ\n2️⃣ ⚠️ Nsogbu — mepe esemokwu\n3️⃣ ⏳ Anaghị m anata ya`,
  },

  FUNDS_RELEASED: {
    en: (d) => `🎉 *Deal Complete!*\n\n✅ ₦${d.sellerAmount} released to ${d.sellerName}.\n\n🆔 *${d.txnRef}* · ${d.date}\n\nRate ${d.sellerName}:\n1️⃣⭐  2️⃣⭐⭐  3️⃣⭐⭐⭐  4️⃣⭐⭐⭐⭐  5️⃣⭐⭐⭐⭐⭐`,
    ha: (d) => `🎉 *Yarjejeniya ta Cika!*\n\n✅ An saki ₦${d.sellerAmount} zuwa ga ${d.sellerName}.\n\nKimanta ${d.sellerName}:\n1️⃣⭐  2️⃣⭐⭐  3️⃣⭐⭐⭐  4️⃣⭐⭐⭐⭐  5️⃣⭐⭐⭐⭐⭐`,
    yo: (d) => `🎉 *Adéhùn Pé!*\n\n✅ ₦${d.sellerAmount} ti padà sí ${d.sellerName}.\n\nṢe ìdálẹ́jọ fún ${d.sellerName}:\n1️⃣⭐  2️⃣⭐⭐  3️⃣⭐⭐⭐  4️⃣⭐⭐⭐⭐  5️⃣⭐⭐⭐⭐⭐`,
    ig: (d) => `🎉 *Ọrụ Gụchara!*\n\n✅ Achefuola ₦${d.sellerAmount} nye ${d.sellerName}.\n\nTụlee ${d.sellerName}:\n1️⃣⭐  2️⃣⭐⭐  3️⃣⭐⭐⭐  4️⃣⭐⭐⭐⭐  5️⃣⭐⭐⭐⭐⭐`,
  },

  // ── LOGISTICS MAIN MENU ──────────────────────────────────────────────────
  LOGISTICS_MENU: {
    en: `🚚 *NaijaStock Logistics*\n\nFast, safe delivery of your livestock across Nigeria.\n\n1️⃣ 📦 Request delivery for my order\n2️⃣ 🚛 Register as a logistics provider\n3️⃣ 📊 My delivery dashboard\n4️⃣ 🔍 Track a delivery\n5️⃣ ← Back to main menu\n\n_Reply with a number_`,
    ha: `🚚 *Dabara ta NaijaStock*\n\nJigilar dabbobi da sauri da aminci.\n\n1️⃣ 📦 Nemi jigilar odana\n2️⃣ 🚛 Yi rajista a matsayin mai jigilar\n3️⃣ 📊 Dashboard na jigilar\n4️⃣ 🔍 Duba jigilar\n5️⃣ ← Koma menu\n\n_Amsa da lamba_`,
    yo: `🚚 *Ìrìnnà NaijaStock*\n\nBíbọ ẹran rẹ lọ ní ìgbà kíákíá àti àìléwu.\n\n1️⃣ 📦 Béèrè fún ìrìnnà àṣẹ mi\n2️⃣ 🚛 Forúkọ sílẹ̀ gẹ́gẹ́ bí olùpèsè ìrìnnà\n3️⃣ 📊 Dashboard ìrìnnà mi\n4️⃣ 🔍 Tọpasẹ ìrìnnà\n5️⃣ ← Padà sí àkójọ àkọkọ`,
    ig: `🚚 *Nnyefe NaijaStock*\n\nNnyefe anụmanụ gị ngwa ngwa na nchedo.\n\n1️⃣ 📦 Rịọ nnyefe maka iwu m\n2️⃣ 🚛 Debanye aha dị ka onye nnyefe\n3️⃣ 📊 Dashboard nnyefe m\n4️⃣ 🔍 Śo nnyefe\n5️⃣ ← Laghachi isi nhọrọ`,
  },

  // ── LOGISTICS PROVIDER registration ─────────────────────────────────────
  LOG_REG_WELCOME: {
    en: `🚛 *Become a NaijaStock Delivery Partner*\n\nEarn money transporting livestock across Nigeria.\n✅ Get job alerts via WhatsApp\n✅ Receive payment directly to your bank\n✅ Set your own prices & routes\n✅ Work on your own schedule\n\nLet's set up your profile. What is your *full name*?\n\n_Example: Musa Abdullahi_`,
    ha: `🚛 *Zama Abokin Jigilar NaijaStock*\n\nSamu kuɗi ta hanyar jigilar dabbobi.\n✅ Sanar da ayyuka ta WhatsApp\n✅ Karɓi biyan kuɗi kai tsaye\n✅ Saita farashin ka da hanyoyin ka\n\nMenene *cikakken sunanka*?\n\n_Misali: Musa Abdullahi_`,
    yo: `🚛 *Di Alábàáṣepọ̀ Ìrìnnà NaijaStock*\n\nJèrè owó nípa gbígbé ẹran kọjá Nàìjíríà.\n✅ Gbà ìkìlọ̀ iṣẹ́ lórí WhatsApp\n✅ Gbà ìsanwó sí àkáǹtì rẹ\n✅ Ṣètò iye rẹ àti àwọn ọ̀nà rẹ\n\nKíni *orúkọ rẹ ní kíkún*?\n\n_Àpẹẹrẹ: Musa Abdullahi_`,
    ig: `🚛 *Bụrụ Onye Mmekọ Nnyefe NaijaStock*\n\nRịọ ego site n'ibu anụmanụ gafere Naịjịrịa.\n✅ Nata ọdịebe ọrụ na WhatsApp\n✅ Nata ụgwọ ozugbo na akaunti gị\n✅ Tọọ ọnụahịa gị na ụzọ gị\n\nKedu *aha gị zuru oke*?\n\n_Ihe atụ: Musa Abdullahi_`,
  },

  LOG_REG_PICK_TYPE: {
    en: `🚛 *Step 2 — Vehicle Type*\n\nWhat type of vehicle / service do you provide?\n\n1️⃣ 🛵 Motorcycle — small animals (goat, poultry) up to 50kg\n2️⃣ 🛺 Keke/Tricycle — up to 150kg\n3️⃣ 🚐 GIG Courier Partner — nationwide parcels\n4️⃣ 🛻 Pickup Truck — goats, rams, up to 500kg\n5️⃣ 🚛 Cattle Truck/Lorry — cattle, camels, up to 5 tonnes\n6️⃣ 🧊 Refrigerated Van — premium perishables\n\n_Reply with a number_`,
    ha: `🚛 *Mataki 2 — Nau'in Mota*\n\nWane irin mota / sabis kake bayarwa?\n\n1️⃣ 🛵 Babur — ƙananan dabbobi har 50kg\n2️⃣ 🛺 Keke — har 150kg\n3️⃣ 🚐 GIG Courier — jigilar ƙasa baki ɗaya\n4️⃣ 🛻 Pickup Truck — awaki, raguna har 500kg\n5️⃣ 🚛 Lorry — shanu, raƙumi, har tan 5\n6️⃣ 🧊 Van mai sanyaya — kayayyakin zaɓaɓɓu\n\n_Amsa da lamba_`,
    yo: `🚛 *Ìgbéjáde 2 — Irú Ọkọ̀*\n\nIrú ọkọ̀ / iṣẹ́ wo ni o pèsè?\n\n1️⃣ 🛵 Ọkọ̀ àyà — ẹran kékeré\n2️⃣ 🛺 Keke/Tricycle — títí 150kg\n3️⃣ 🚐 GIG Courier — ìjiṣẹ́ orílẹ̀-èdè\n4️⃣ 🛻 Pickup Truck — ewúrẹ́, àgùtàn\n5️⃣ 🚛 Lori Màlúù — màlúù, títí 5 tọnù\n6️⃣ 🧊 Van tútù — ohun tó fọ́ dáradára\n\n_Dáhùn pẹ̀lú nọ́mbà_`,
    ig: `🚛 *Nzọụkwụ 2 — Ụdị Ụgbọ*\n\nỤdị ụgbọ / ọrụ ole i na-enye?\n\n1️⃣ 🛵 Igwe ala — anụmanụ nta ruo 50kg\n2️⃣ 🛺 Keke — ruo 150kg\n3️⃣ 🚐 GIG Courier — nnyefe mba niile\n4️⃣ 🛻 Pickup Truck — ewu, atụrụ ruo 500kg\n5️⃣ 🚛 Lorry Ehi — ehi, ụta ruo tọn 5\n6️⃣ 🧊 Van tutu — ihe pụrụ iche\n\n_Zaghara nọmba_`,
  },

  LOG_REG_BASE_STATE: {
    en: `📍 *Step 3 — Your base state*\n\nWhich state are you based in? Send the name:\n\n_Example: Kaduna, Lagos, Kano, Abuja, Oyo, Rivers_`,
    ha: `📍 *Mataki 3 — Jihar da kake*\n\nKana zaune a wane jiha? Aika suna:\n\n_Misali: Kaduna, Lagos, Kano, Abuja_`,
    yo: `📍 *Ìgbéjáde 3 — Ìpínlẹ̀ gidi rẹ*\n\nNí ìpínlẹ̀ wo ni o jẹ gidi? Rán orúkọ:\n\n_Àpẹẹrẹ: Kaduna, Lagos, Kano, Abuja_`,
    ig: `📍 *Nzọụkwụ 3 — Steeti gị dị*\n\nỌ bụ steeti ole ị bi? Zipu aha:\n\n_Ihe atụ: Kaduna, Lagos, Kano, Abuja_`,
  },

  LOG_REG_SERVICE_STATES: {
    en: `🗺️ *Step 4 — States you serve*\n\nWhich states are you willing to deliver to?\n\nSend them separated by commas:\n_Example: Kaduna, Kano, Abuja, Sokoto_\n\nOr reply *ALL* for nationwide coverage.`,
    ha: `🗺️ *Mataki 4 — Jihohi da kake sabis*\n\nWane jihohi za ka jigilar zuwa?\n\nAika da comma:\n_Misali: Kaduna, Kano, Abuja_\n\nKo amsa *ALL* don dukan Najeriya.`,
    yo: `🗺️ *Ìgbéjáde 4 — Àwọn ìpínlẹ̀ tí o ṣe iṣẹ́ rẹ*\n\nNí àwọn ìpínlẹ̀ wo ni o fẹ́ pèsè ìrìnnà?\n\nRán wọn pẹ̀lú commas:\n_Àpẹẹrẹ: Lagos, Ogun, Ibadan_\n\nTàbí dáhùn *ALL* fún gbogbo orílẹ̀-èdè.`,
    ig: `🗺️ *Nzọụkwụ 4 — Steeti i na-arụ ọrụ*\n\nỌ bụ steeti ole ị ga-ebu eru?\n\nZipu ha jikọrọ na comma:\n_Ihe atụ: Anambra, Enugu, Lagos_\n\nMa ọ bụ zaghara *ALL* maka mba niile.`,
  },

  LOG_REG_VEHICLE_REG: {
    en: `🚛 *Step 5 — Vehicle registration*\n\nWhat is your vehicle registration plate number?\n_(This helps verify your vehicle)_\n\nOr reply *SKIP* if you don't have one yet.`,
    ha: `🚛 *Mataki 5 — Lambar mota*\n\nMenene lambar rajistan motar ka?\n\nKo amsa *SKIP*.`,
    yo: `🚛 *Ìgbéjáde 5 — Ìwé-àṣẹ ọkọ̀*\n\nKíni nọ́mbà ìwé-àṣẹ ọkọ̀ rẹ?\n\nTàbí dáhùn *SKIP*.`,
    ig: `🚛 *Nzọụkwụ 5 — Nọmba ụgbọ*\n\nỌ bụ nọmba ndebanya ụgbọ gị?\n\nMa ọ bụ zaghara *SKIP*.`,
  },

  LOG_REG_MIN_CHARGE: {
    en: `💰 *Step 6 — Minimum charge*\n\nWhat is your minimum charge per delivery (in Naira)?\n\n_This is the least you will accept for any job_\n_Example: 3000 (for ₦3,000 minimum)_`,
    ha: `💰 *Mataki 6 — Ƙarancin cajin*\n\nNawa ne ƙarancin cajin ɗaya na jigilar (Naira)?\n\n_Misali: 3000 (₦3,000 ƙarancin)_`,
    yo: `💰 *Ìgbéjáde 6 — Àìtó owó kékeré*\n\nMéló ni owó tó kéréjù tí o lè gba fún ìrìnnà?\n\n_Àpẹẹrẹ: 3000 (₦3,000 àìtó)_`,
    ig: `💰 *Nzọụkwụ 6 — Ọnụahịa kacha nta*\n\nEgo ole bụ kacha nta i ga-anabata maka nnyefe?\n\n_Ihe atụ: 3000 (₦3,000 kacha nta)_`,
  },

  LOG_REG_NIN: {
    en: `🪪 *Step 7 — Identity (NIN)*\n\nVerified providers get more jobs and higher trust scores.\n\nSend your *NIN (11 digits)* or reply *SKIP*.`,
    ha: `🪪 *Mataki 7 — NIN*\n\nMasu rajista da tabbaci suna samun ayyuka da yawa.\n\nAika *NIN (lambobi 11)* ko amsa *SKIP*.`,
    yo: `🪪 *Ìgbéjáde 7 — NIN*\n\nSend *NIN (àwọn nọ́mbà 11)* tàbí dáhùn *SKIP*.`,
    ig: `🪪 *Nzọụkwụ 7 — NIN*\n\nZipu *NIN (nọmba 11)* ma ọ bụ zaghara *SKIP*.`,
  },

  LOG_REG_BANK: {
    en: `🏦 *Step 8 — Bank account*\n\nWhich bank do you use?\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Other`,
    ha: `🏦 *Mataki 8 — Banki*\n\nWane banki kake amfani da shi?\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Wanin`,
    yo: `🏦 *Ìgbéjáde 8 — Bánkì*\n\nBánkì wo ni o lo?\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Míràn`,
    ig: `🏦 *Nzọụkwụ 8 — Bankị*\n\nỌ bụ bankị ole ị na-eji?\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Ọzọ`,
  },

  LOG_REG_COMPLETE: {
    en: (d) => `🎉 *You're a NaijaStock Delivery Partner!*\n━━━━━━━━━━━━━━━\n👤 ${d.name}\n🚛 ${d.vehicleType}\n📍 ${d.baseState}\n🗺️ Serving: ${d.serviceStates}\n💰 Min charge: ₦${d.minCharge}\n━━━━━━━━━━━━━━━\n\n📲 You'll receive WhatsApp alerts when livestock jobs are available near you.\n\nReply *LOGDASH* for your driver dashboard.`,
    ha: (d) => `🎉 *Kun zama Abokin Jigilar NaijaStock!*\n━━━━━━━━━━━━━━━\n👤 ${d.name}\n🚛 ${d.vehicleType}\n📍 ${d.baseState}\n💰 Ƙarancin cajin: ₦${d.minCharge}\n━━━━━━━━━━━━━━━\n\n📲 Za a sanar da ku ta WhatsApp idan akwai ayyuka.\n\nAmsa *LOGDASH* don dashboard ɗinka.`,
    yo: (d) => `🎉 *O jẹ Alábàáṣepọ̀ Ìrìnnà NaijaStock!*\n━━━━━━━━━━━━━━━\n👤 ${d.name}\n🚛 ${d.vehicleType}\n📍 ${d.baseState}\n💰 Àìtó: ₦${d.minCharge}\n━━━━━━━━━━━━━━━\n\n📲 A óo jẹ́ kí o mọ̀ lórí WhatsApp níbà tí iṣẹ́ bá wà.\n\nDáhùn *LOGDASH* fún àkójọ olùsàwákiri.`,
    ig: (d) => `🎉 *Ị bụ Onye Mmekọ Nnyefe NaijaStock!*\n━━━━━━━━━━━━━━━\n👤 ${d.name}\n🚛 ${d.vehicleType}\n📍 ${d.baseState}\n💰 Kacha nta: ₦${d.minCharge}\n━━━━━━━━━━━━━━━\n\n📲 Ị ga-anata ọdịebe na WhatsApp mgbe ọrụ dị.\n\nZaghara *LOGDASH* maka dashboard gị.`,
  },

  // ── LOGISTICS PROVIDER — new job alert ───────────────────────────────────
  LOG_JOB_ALERT: {
    en: (d) => `🔔 *NEW DELIVERY JOB — ${d.jobRef}*\n━━━━━━━━━━━━━━━\n🐄 ${d.animalType} (${d.quantity}x, ~${d.weightKg}kg)\n📍 From: ${d.pickupState}${d.pickupLga ? `, ${d.pickupLga}` : ''}\n🏁 To: ${d.deliveryState}${d.deliveryLga ? `, ${d.deliveryLga}` : ''}\n💰 Payment on delivery: ₦${d.quotedPrice}\n📝 ${d.notes || 'No special notes'}\n━━━━━━━━━━━━━━━\n\nReply *ACCEPT ${d.jobRef}* to take this job\nReply *PASS ${d.jobRef}* to skip`,
    ha: (d) => `🔔 *SABON AIKIN JIGILAR — ${d.jobRef}*\n━━━━━━━━━━━━━━━\n🐄 ${d.animalType} (${d.quantity}x, ~${d.weightKg}kg)\n📍 Daga: ${d.pickupState}\n🏁 Zuwa: ${d.deliveryState}\n💰 Biyan kuɗi bayan isar: ₦${d.quotedPrice}\n━━━━━━━━━━━━━━━\n\nAmsa *ACCEPT ${d.jobRef}* don ɗauki wannan aiki\nAmsa *PASS ${d.jobRef}* don wuce`,
    yo: (d) => `🔔 *IṢẸ́ ÌRÌNNÀ TUNTUN — ${d.jobRef}*\n━━━━━━━━━━━━━━━\n🐄 ${d.animalType} (${d.quantity}x, ~${d.weightKg}kg)\n📍 Láti: ${d.pickupState}\n🏁 Sí: ${d.deliveryState}\n💰 Ìsanwó lẹ́yìn ìrìnnà: ₦${d.quotedPrice}\n━━━━━━━━━━━━━━━\n\nDáhùn *ACCEPT ${d.jobRef}* láti gba iṣẹ́ yìí`,
    ig: (d) => `🔔 *ỌRỤ NNYEFE ỌHỤRỤ — ${d.jobRef}*\n━━━━━━━━━━━━━━━\n🐄 ${d.animalType} (${d.quantity}x, ~${d.weightKg}kg)\n📍 Site: ${d.pickupState}\n🏁 Gaa: ${d.deliveryState}\n💰 Ụgwọ mgbe o rutere: ₦${d.quotedPrice}\n━━━━━━━━━━━━━━━\n\nZaghara *ACCEPT ${d.jobRef}* iji were ọrụ a`,
  },

  LOG_JOB_ACCEPTED: {
    en: (d) => `✅ *Job accepted: ${d.jobRef}*\n\n📞 Seller contact: ${d.sellerPhone}\n📍 Pickup: ${d.pickupAddress || d.pickupState}\n\n*Pickup code:* Share this with the seller to confirm you collected the right animal:\n🔑 *${d.pickupCode}*\n\nOnce you've collected, reply *COLLECTED ${d.jobRef}*`,
    ha: (d) => `✅ *An karɓi aiki: ${d.jobRef}*\n\n📞 Tel. mai siyarwa: ${d.sellerPhone}\n📍 Samu: ${d.pickupAddress || d.pickupState}\n\n*Lambar samu:* Nuna wa mai siyarwa:\n🔑 *${d.pickupCode}*\n\nBayan karɓa, amsa *COLLECTED ${d.jobRef}*`,
    yo: (d) => `✅ *Iṣẹ́ gbà: ${d.jobRef}*\n\n📞 Foonu agbẹjọrò: ${d.sellerPhone}\n📍 Gbà: ${d.pickupAddress || d.pickupState}\n\n*Kóòdù gbígbà:* Fihàn agbẹjọrò:\n🔑 *${d.pickupCode}*\n\nLẹ́yìn gbígbà, dáhùn *COLLECTED ${d.jobRef}*`,
    ig: (d) => `✅ *Natara ọrụ: ${d.jobRef}*\n\n📞 Nọmba onye ire ahịa: ${d.sellerPhone}\n📍 Ọnọdụ nata: ${d.pickupAddress || d.pickupState}\n\n*Koodu nata:* Gosi onye ire ahịa:\n🔑 *${d.pickupCode}*\n\nMgbe ị natara, zaghara *COLLECTED ${d.jobRef}*`,
  },

  LOG_DELIVERY_CODE: {
    en: (d) => `🚛 *You're on your way!*\n\nDeliver to: ${d.deliveryAddress || d.deliveryState}\n📞 Buyer: ${d.buyerPhone}\n\n*Delivery code:* Ask the buyer for this code to confirm correct delivery:\n🔑 *${d.deliveryCode}*\n\nOnce delivered, reply *DELIVERED ${d.jobRef}*`,
    ha: (d) => `🚛 *Kana tafiya!*\n\nBullo zuwa: ${d.deliveryAddress || d.deliveryState}\n📞 Mai siye: ${d.buyerPhone}\n\n*Lambar isar:* Tambayi mai siye:\n🔑 *${d.deliveryCode}*\n\nBayan isar, amsa *DELIVERED ${d.jobRef}*`,
    yo: (d) => `🚛 *O ń lọ!*\n\nFún sí: ${d.deliveryAddress || d.deliveryState}\n📞 Olùrà: ${d.buyerPhone}\n\n*Kóòdù ìrìnnà:* Béèrè lọ́wọ́ olùrà:\n🔑 *${d.deliveryCode}*\n\nLẹ́yìn ìrìnnà, dáhùn *DELIVERED ${d.jobRef}*`,
    ig: (d) => `🚛 *Ị na-aga!*\n\nBulie gaa: ${d.deliveryAddress || d.deliveryState}\n📞 Onye ịzụ: ${d.buyerPhone}\n\n*Koodu nnyefe:* Jụọ onye ịzụ:\n🔑 *${d.deliveryCode}*\n\nMgbe e butere, zaghara *DELIVERED ${d.jobRef}*`,
  },

  LOG_DASHBOARD: {
    en: (d) => `🚛 *Driver Dashboard — ${d.name}*\n━━━━━━━━━━━━━━━\n${d.available ? '🟢 AVAILABLE' : '🔴 OFFLINE'}\n🚛 ${d.vehicleType}\n📍 ${d.baseState}\n⭐ Rating: ${d.rating}\n━━━━━━━━━━━━━━━\n✅ Completed: ${d.totalDeliveries} deliveries\n💰 Total earned: ₦${d.totalEarned}\n📦 Active jobs: ${d.activeJobs}\n━━━━━━━━━━━━━━━\n\n1️⃣ ${d.available ? '🔴 Go offline' : '🟢 Go online'}\n2️⃣ 📦 View active jobs\n3️⃣ 📜 Delivery history\n4️⃣ ⚙️ Update my profile\n5️⃣ 🏠 Main menu`,
    ha: (d) => `🚛 *Dashboard — ${d.name}*\n━━━━━━━━━━━━━━━\n${d.available ? '🟢 AKWAI' : '🔴 A\u2019A'}\n🚛 ${d.vehicleType}\n📍 ${d.baseState}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n✅ ${d.totalDeliveries} jigilar\n💰 ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ ${d.available ? '🔴 Tafi layi' : '🟢 Koma layi'}\n2️⃣ 📦 Ayyuka masu aiki\n3️⃣ 📜 Tarihin jigilar\n4️⃣ ⚙️ Sabunta bayayana\n5️⃣ 🏠 Menu`,
    yo: (d) => `🚛 *Dashboard — ${d.name}*\n━━━━━━━━━━━━━━━\n${d.available ? '🟢 WÀ' : '🔴 KÒ WÀ'}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n✅ ${d.totalDeliveries} ìrìnnà\n💰 ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ ${d.available ? '🔴 Lọ offline' : '🟢 Padà online'}\n2️⃣ 📦 Iṣẹ́ tó ń ṣiṣẹ́\n3️⃣ 📜 Ìtàn ìrìnnà\n4️⃣ ⚙️ Ṣe àmúdójú ìwé mi\n5️⃣ 🏠 Àkójọ àkọkọ`,
    ig: (d) => `🚛 *Dashboard — ${d.name}*\n━━━━━━━━━━━━━━━\n${d.available ? '🟢 DỊ MAKA' : '🔴 ANỌGHỊ'}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n✅ ${d.totalDeliveries} nnyefe\n💰 ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ ${d.available ? '🔴 Gaa offline' : '🟢 Laghachi online'}\n2️⃣ 📦 Ọrụ na-arụ\n3️⃣ 📜 Akụkọ nnyefe\n4️⃣ ⚙️ Melite profaịlụ m\n5️⃣ 🏠 Isi nhọrọ`,
  },

  // ── Price alerts ─────────────────────────────────────────────────────────
  ALERT_SETUP: {
    en: `🔔 *Price Alerts*\n\nGet notified on WhatsApp when your desired livestock is listed at the right price!\n\nWhat type of animal do you want alerts for?\n\n1️⃣ 🐄 Cattle\n2️⃣ 🐐 Goat\n3️⃣ 🐏 Ram\n4️⃣ 🐑 Sheep\n5️⃣ 🐪 Camel\n6️⃣ 🐓 Poultry\n\n_Reply with a number_`,
    ha: `🔔 *Faɗakarwar Farashi*\n\nSamu sanarwa ta WhatsApp idan an sanya dabbar da kake so!\n\nWane irin dabba?\n\n1️⃣ 🐄 Shanu\n2️⃣ 🐐 Akuya\n3️⃣ 🐏 Rago\n4️⃣ 🐑 Tunkiya\n5️⃣ 🐪 Raƙumi\n6️⃣ 🐓 Kaji`,
    yo: `🔔 *Ìkìlọ̀ Iye Ọjà*\n\nGbà ìkìlọ̀ lórí WhatsApp nígbà tí a bá ṣàtòjọ ẹran rẹ!\n\nIrú ẹran wo?\n\n1️⃣ 🐄 Màlúù\n2️⃣ 🐐 Ewúrẹ́\n3️⃣ 🐏 Àgùtàn-àgọ\n4️⃣ 🐑 Àgùtàn\n5️⃣ 🐪 Ràkúnmí\n6️⃣ 🐓 Adìẹ`,
    ig: `🔔 *Ọdịebe Ọnụahịa*\n\nNata ọdịebe na WhatsApp mgbe a depụtara anụmanụ gị!\n\nỤdị anụmanụ ole?\n\n1️⃣ 🐄 Ehi\n2️⃣ 🐐 Ewu\n3️⃣ 🐏 Atụrụ-oke\n4️⃣ 🐑 Atụrụ\n5️⃣ 🐪 Ụta\n6️⃣ 🐓 Ọkụkọ`,
  },

  ALERT_SET_MAX_PRICE: {
    en: (d) => `💰 *Maximum price for ${d.type}?*\n\nReply with the max price in Naira you're willing to pay.\n\n_Example: 500000_\n\nOr reply *ANY* to get alerts for all prices.`,
    ha: (d) => `💰 *Mafi girman farashi don ${d.type}?*\n\nAmsa da mafi girman farashin da za ka biya.\n\n_Misali: 500000_\n\nKo amsa *ANY* don duk farashin.`,
    yo: (d) => `💰 *Iye tó pọ̀jù fún ${d.type}?*\n\nDáhùn pẹ̀lú iye tó ga jù tí o fẹ́ san.\n\n_Àpẹẹrẹ: 500000_\n\nTàbí dáhùn *ANY* fún gbogbo iye.`,
    ig: (d) => `💰 *Ọnụahịa kacha ọnụ maka ${d.type}?*\n\nZaghara ọnụahịa kacha ọnụ ị na-akwụ.\n\n_Ihe atụ: 500000_\n\nMa ọ bụ zaghara *ANY* maka ọnụahịa ọ bụla.`,
  },

  ALERT_SAVED: {
    en: (d) => `✅ *Alert saved!*\n\nYou'll get a WhatsApp message whenever a *${d.type}* is listed${d.maxPrice ? ` under ₦${d.maxPrice}` : ''}${d.state ? ` in ${d.state}` : ' anywhere in Nigeria'}.\n\nReply *ALERTS* to manage your alerts.`,
    ha: (d) => `✅ *An ajiye faɗakarwa!*\n\nZa a sanar da ku idan an sanya *${d.type}*${d.maxPrice ? ` ƙasa da ₦${d.maxPrice}` : ''}.\n\nAmsa *ALERTS* don sarrafa faɗakarwa.`,
    yo: (d) => `✅ *A ti fi ìkìlọ̀ pamọ́!*\n\nA óo ránṣẹ́ sí ọ nígbà tí a bá ṣàtòjọ *${d.type}*${d.maxPrice ? ` ní abẹ ₦${d.maxPrice}` : ''}.\n\nDáhùn *ALERTS* láti ṣàkóso àwọn ìkìlọ̀ rẹ.`,
    ig: (d) => `✅ *Echekwara ọdịebe!*\n\nỊ ga-anata ozi mgbe a depụtara *${d.type}*${d.maxPrice ? ` n'okpuru ₦${d.maxPrice}` : ''}.\n\nZaghara *ALERTS* iji jikwaa ọdịebe gị.`,
  },

  NEW_LISTING_ALERT: {
    en: (d) => `🔔 *Price Alert: ${d.type} Available!*\n━━━━━━━━━━━━━━━\n🐄 *${d.name}*\n📍 ${d.location}\n⚖️ ${d.age} · ~${d.weight}kg\n💰 *₦${d.price}*\n${d.verified ? '✅ Verified Seller\n' : ''}━━━━━━━━━━━━━━━\n\nReply *VIEW ${d.ref}* to see details and buy.`,
    ha: (d) => `🔔 *Faɗakarwa: ${d.type} yana samuwa!*\n━━━━━━━━━━━━━━━\n🐄 *${d.name}*\n📍 ${d.location}\n💰 *₦${d.price}*\n━━━━━━━━━━━━━━━\n\nAmsa *VIEW ${d.ref}* don duba da saya.`,
    yo: (d) => `🔔 *Ìkìlọ̀: ${d.type} Wà!*\n━━━━━━━━━━━━━━━\n🐄 *${d.name}*\n📍 ${d.location}\n💰 *₦${d.price}*\n━━━━━━━━━━━━━━━\n\nDáhùn *VIEW ${d.ref}* láti rí àlàyé àti rà.`,
    ig: (d) => `🔔 *Ọdịebe: ${d.type} Dị Ugbu a!*\n━━━━━━━━━━━━━━━\n🐄 *${d.name}*\n📍 ${d.location}\n💰 *₦${d.price}*\n━━━━━━━━━━━━━━━\n\nZaghara *VIEW ${d.ref}* iji hụ nkọwa ma zụọ.`,
  },

  // ── Seller ───────────────────────────────────────────────────────────────
  REG_WELCOME: {
    en: `🏪 *Become a NaijaStock Seller*\n\nSell your animals to buyers across all of Nigeria.\n✅ Keep 97.5% of every sale\n✅ Buyers pay BEFORE you send\n✅ No middlemen (no dillali)\n✅ Verified badge = more trust = higher prices\n\nWhat is your *full name* as it appears on your bank account?\n\n_Example: Malam Usman Garba_`,
    ha: `🏪 *Zama Mai Siyarwa na NaijaStock*\n\n✅ Riƙe 97.5% na kowane siyarwa\n✅ Masu siye sun biya KAFIN ka aika\n✅ Babu dillali\n\nMenene *cikakken sunanka* kamar yadda yake a bankin ka?`,
    yo: `🏪 *Di Agbẹjọrò NaijaStock*\n\n✅ Jẹ́ 97.5% fún ara rẹ\n✅ Àwọn olùrà san owó ṢÁájú kí o rán\n✅ Kò sí alárinà\n\nKíni *orúkọ rẹ ní kíkún* gẹ́gẹ́ bí ó ṣe rí nínú bánkì rẹ?`,
    ig: `🏪 *Bụrụ Onye Ire Ahịa NaijaStock*\n\n✅ Jide 97.5% nke ọ bụla ire\n✅ Ndị ịzụ kwụọ TUPU ị zipu\n✅ Enweghị onye etiti\n\nKedu *aha gị zuru oke* dị ka ọ dị na bankị gị?`,
  },

  REG_ASK_NIN: {
    en: `🪪 *Identity Verification*\n\n✅ Verified sellers get *3x more buyers*\n✅ Your NIN is NEVER shared with buyers\n\nSend your *NIN (11 digits)*.\n\nOr reply *SKIP* _(limited: max ₦200,000 per transaction)_`,
    ha: `🪪 *Tabbatar da Asali*\n\n✅ Masu tabbaci suna samun masu siye *3x fiye*\n\nAika *NIN ɗinku (lambobi 11)*.\n\nKo amsa *SKIP*`,
    yo: `🪪 *Ìmúdájú Ìdánimọ̀*\n\n✅ Àwọn agbẹjọrò tí a fọkàn tán gba olùrà *3x díẹ̀*\n\nRán *NIN rẹ (nọ́mbà 11)*.\n\nTàbí dáhùn *SKIP*`,
    ig: `🪪 *Nkwenye Njirimara*\n\n✅ Ndị ire ahịa ekwerela nweta ndị ịzụ *3x ọzọ*\n\nZipu *NIN gị (nọmba 11)*.\n\nMa ọ bụ zaghara *SKIP*`,
  },

  REG_NIN_VERIFIED: {
    en: `✅ *NIN verified!* You now have the ✅ Verified badge.\n\n🏦 *Last step — bank account*\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Other`,
    ha: `✅ *NIN an tabbata!* Kuna da badge ✅\n\n🏦 *Mataki na ƙarshe — banki*\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Wanin`,
    yo: `✅ *NIN ti fọwọ́ sí!* O ní àmì ✅ báyìí.\n\n🏦 *Ìgbéjáde tó gbẹ̀yìn — bánkì*\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Míràn`,
    ig: `✅ *Ekwenye NIN!* Ị nweta akara ✅ ugbu a.\n\n🏦 *Nzọụkwụ ikpeazụ — bankị*\n\n1️⃣ GTBank   2️⃣ Access Bank\n3️⃣ First Bank  4️⃣ UBA\n5️⃣ Zenith Bank  6️⃣ OPay\n7️⃣ Kuda   8️⃣ Moniepoint\n9️⃣ Ọzọ`,
  },

  REG_ASK_ACCOUNT_NUMBER: {
    en: (d) => `Please send your *10-digit ${d.bank} account number*:`,
    ha: (d) => `Aika *lambar asusun ${d.bank} na lambobi 10*:`,
    yo: (d) => `Rán *nọ́mbà àkáǹtì ${d.bank} onínọ́mbà 10* rẹ:`,
    ig: (d) => `Zipu *nọmba akaụntụ ${d.bank} nọmba 10*:`,
  },

  REG_ACCOUNT_CONFIRMED: {
    en: (d) => `✅ *Account verified:*\n👤 ${d.accountName}\n🏦 ${d.bank} · ${d.accountNo}\n\n🎉 *Seller account ready!*\n\n1️⃣ 🐄 Post first listing\n2️⃣ 📊 View my dashboard\n3️⃣ ❓ How does payment work?`,
    ha: (d) => `✅ *An tabbatar:*\n👤 ${d.accountName}\n🏦 ${d.bank} · ${d.accountNo}\n\n🎉 *Asusun shirye!*\n\n1️⃣ 🐄 Sanya lissafi\n2️⃣ 📊 Dashboard ɗina\n3️⃣ ❓ Yadda biyan kuɗi ke aiki`,
    yo: (d) => `✅ *A fọwọ́ sí àkáǹtì:*\n👤 ${d.accountName}\n🏦 ${d.bank} · ${d.accountNo}\n\n🎉 *Àkáǹtì Agbẹjọrò Ṣetán!*\n\n1️⃣ 🐄 Ṣàtòjọ àkọkọ\n2️⃣ 📊 Dashboard mi\n3️⃣ ❓ Bí ìsanwó ṣe ń ṣiṣẹ́`,
    ig: (d) => `✅ *Ekwenyere akaunti:*\n👤 ${d.accountName}\n🏦 ${d.bank} · ${d.accountNo}\n\n🎉 *Akaunti Onye Ire Ahịa Dị Njikere!*\n\n1️⃣ 🐄 Depụta nke mbụ\n2️⃣ 📊 Dashboard m\n3️⃣ ❓ Otu ụgwọ si arụ ọrụ`,
  },

  POST_PICK_TYPE: {
    en: `📋 *New Listing — Step 1 of 5*\n\nAnimal type?\n\n1️⃣ 🐄 Cattle  2️⃣ 🐐 Goat\n3️⃣ 🐏 Ram   4️⃣ 🐑 Sheep\n5️⃣ 🐪 Camel  6️⃣ 🐓 Poultry`,
    ha: `📋 *Sabon Lissafi — Mataki 1 na 5*\n\nWane irin dabba?\n\n1️⃣ 🐄 Shanu  2️⃣ 🐐 Akuya\n3️⃣ 🐏 Rago  4️⃣ 🐑 Tunkiya\n5️⃣ 🐪 Raƙumi  6️⃣ 🐓 Kaji`,
    yo: `📋 *Àtòjọ Tuntun — Ìgbéjáde 1 nínú 5*\n\nIrú ẹran?\n\n1️⃣ 🐄 Màlúù  2️⃣ 🐐 Ewúrẹ́\n3️⃣ 🐏 Àgùtàn-àgọ  4️⃣ 🐑 Àgùtàn\n5️⃣ 🐪 Ràkúnmí  6️⃣ 🐓 Adìẹ`,
    ig: `📋 *Ndepụta Ọhụrụ — Nzọụkwụ 1 nke 5*\n\nỤdị anụmanụ?\n\n1️⃣ 🐄 Ehi  2️⃣ 🐐 Ewu\n3️⃣ 🐏 Atụrụ-oke  4️⃣ 🐑 Atụrụ\n5️⃣ 🐪 Ụta  6️⃣ 🐓 Ọkụkọ`,
  },

  POST_ASK_BREED: {
    en: (d) => `📋 *Step 2 — Breed*\n\nBreed / type of ${d.type}?\n\n_Cattle: Bunaji, White Fulani, Sokoto Gudali\nGoat: Red Sokoto, Kano Brown, Sahel\nRam: Uda, Yankasa_`,
    ha: (d) => `📋 *Mataki 2 — Nau'i*\n\nWane nau'i ne ${d.type}?\n\n_Shanu: Bunaji, Fulaɓe, Sokoto Gudali_`,
    yo: (d) => `📋 *Ìgbéjáde 2 — Irú ${d.type}*\n\n_Màlúù: Bunaji, White Fulani\nEwúrẹ́: Red Sokoto, Kano Brown_`,
    ig: (d) => `📋 *Nzọụkwụ 2 — Ụdị ${d.type}*\n\n_Ehi: Bunaji, White Fulani, Sokoto Gudali\nEwu: Red Sokoto, Kano Brown_`,
  },

  POST_ASK_AGE_WEIGHT: {
    en: `📋 *Step 3 — Age & Weight*\n\nSend like: *3 years, 280kg*\n\n_If unsure of weight, estimate honestly_`,
    ha: `📋 *Mataki 3 — Shekara & Nauyi*\n\nAika haka: *shekara 3, 280kg*`,
    yo: `📋 *Ìgbéjáde 3 — Ọjọ́ orí & Ìwọ̀n*\n\nRán bíi: *ọdún 3, 280kg*`,
    ig: `📋 *Nzọụkwụ 3 — Afọ & Ibu*\n\nZipu ka: *afọ 3, 280kg*`,
  },

  POST_ASK_PRICE: {
    en: `📋 *Step 4 — Price*\n\nYour asking price in Naira? (numbers only)\n\n_Example: 850000_\n💡 Fair prices sell 4x faster.`,
    ha: `📋 *Mataki 4 — Farashi*\n\nNawa ne farashin ka a Naira?\n\n_Misali: 850000_`,
    yo: `📋 *Ìgbéjáde 4 — Iye*\n\nIye wo ni o fẹ́ nínú Naira?\n\n_Àpẹẹrẹ: 850000_`,
    ig: `📋 *Nzọụkwụ 4 — Ọnụahịa*\n\nỌnụahịa gị na Naira?\n\n_Ihe atụ: 850000_`,
  },

  POST_ASK_PHOTOS: {
    en: `📋 *Step 5 — Photos* 📸\n\nSend up to *6 photos* of the animal.\n✅ Good photos = faster sale\n📸 Show different angles in daylight\n\nSend photos, then type *DONE* when finished.`,
    ha: `📋 *Mataki 5 — Hotuna* 📸\n\nAika har *hotuna 6* na dabbar.\n✅ Hotuna masu kyau = siyarwa da sauri\n\nAika hotunanka, sannan rubuta *DONE*.`,
    yo: `📋 *Ìgbéjáde 5 — Àwọn Fọ́tò* 📸\n\nRán títí dé *fọ́tò 6* ti ẹran.\n✅ Fọ́tò rere = tìtà yára\n\nRán fọ́tò, lẹ́hìn náà tẹ *DONE*.`,
    ig: `📋 *Nzọụkwụ 5 — Foto* 📸\n\nZipu ruo *foto 6* nke anụmanụ.\n✅ Foto mma = ire ngwa ngwa\n\nZipu foto, wee pịnye *DONE*.`,
  },

  POST_LISTING_LIVE: {
    en: (d) => `✅ *YOUR LISTING IS LIVE!*\n━━━━━━━━━━━━━━━\n🐄 ${d.name}\n📍 ${d.location}\n⚖️ ${d.age} · ~${d.weight}kg\n💰 ₦${d.price}\n🆔 *#${d.ref}*\n━━━━━━━━━━━━━━━\n\n📲 You'll be notified instantly when a buyer pays.\n\n💡 Reply *BOOST ${d.ref}* to promote this listing (₦2,000)\n\n1️⃣ 📋 Post another listing\n2️⃣ 📊 View my dashboard\n3️⃣ 🏠 Main menu`,
    ha: (d) => `✅ *LISSAFIN KA YA FITA!*\n━━━━━━━━━━━━━━━\n🐄 ${d.name}\n📍 ${d.location}\n💰 ₦${d.price}\n🆔 *#${d.ref}*\n━━━━━━━━━━━━━━━\n\n📲 Za a sanar da ka nan da nan idan mai siye ya biya.\n\n💡 Amsa *BOOST ${d.ref}* don tallata lissafin (₦2,000)\n\n1️⃣ Sanya wani lissafi\n2️⃣ Dashboard ɗina\n3️⃣ Menu`,
    yo: (d) => `✅ *ÀTÒJỌ RẸ WÀ LAAYE!*\n━━━━━━━━━━━━━━━\n🐄 ${d.name}\n📍 ${d.location}\n💰 ₦${d.price}\n🆔 *#${d.ref}*\n━━━━━━━━━━━━━━━\n\n📲 A óo jẹ́ kí o mọ̀ lẹ́sẹ̀kẹsẹ̀ nígbà tí olùrà bá san.\n\n1️⃣ Ṣe àtòjọ mìíràn\n2️⃣ Dashboard mi\n3️⃣ Àkójọ àkọkọ`,
    ig: (d) => `✅ *NDEPỤTA GỊ DỊ NDỤ!*\n━━━━━━━━━━━━━━━\n🐄 ${d.name}\n📍 ${d.location}\n💰 ₦${d.price}\n🆔 *#${d.ref}*\n━━━━━━━━━━━━━━━\n\n📲 Ị ga-anata ọdịebe ozugbo mgbe onye ịzụ kwụọ ụgwọ.\n\n1️⃣ Depụta ọzọ\n2️⃣ Dashboard m\n3️⃣ Isi nhọrọ`,
  },

  SELLER_BUYER_ALERT: {
    en: (d) => `🔔 *NEW BUYER — PAYMENT RECEIVED!*\n━━━━━━━━━━━━━━━\n🐄 ${d.listingName} (#${d.ref})\n👤 Buyer: ${d.buyerName}\n📍 Buyer location: ${d.buyerState}\n💰 Escrow locked: *₦${d.amount}*\n🆔 *${d.txnRef}*\n━━━━━━━━━━━━━━━\n✅ Payment is confirmed and locked.\nYou'll receive ₦${d.sellerAmount} once buyer confirms receipt.\n\nArrange delivery within *${d.days} days*.\n\n1️⃣ 💬 Message buyer\n2️⃣ ✅ Confirm I will deliver\n3️⃣ ❌ Cannot fulfil this order`,
    ha: (d) => `🔔 *SABON MAI SIYE — KUƊI AN KARƁA!*\n━━━━━━━━━━━━━━━\n🐄 ${d.listingName} (#${d.ref})\n👤 ${d.buyerName}\n💰 *₦${d.amount}*\n🆔 *${d.txnRef}*\n━━━━━━━━━━━━━━━\n✅ An tabbata kuma an kulle.\nZa ka karɓi ₦${d.sellerAmount} bayan mai siye ya tabbata.\n\n1️⃣ Tuntubi mai siye\n2️⃣ ✅ Tabbata zan isar\n3️⃣ ❌ Ba zan iya cika ba`,
    yo: (d) => `🔔 *OLÙRÀ TUNTUN — ÌSANWÓ TÍ A GBÀ!*\n━━━━━━━━━━━━━━━\n🐄 ${d.listingName} (#${d.ref})\n👤 ${d.buyerName}\n💰 *₦${d.amount}*\n🆔 *${d.txnRef}*\n━━━━━━━━━━━━━━━\n✅ Ìsanwó ti tiipa.\nÀ óo sọ ₦${d.sellerAmount} di ọ̀fẹ́ nígbà tí olùrà bá fọwọ́ sí.\n\n1️⃣ Kọ sí olùrà\n2️⃣ ✅ Mo óo rán\n3️⃣ ❌ Mi ò lè ṣe`,
    ig: (d) => `🔔 *ONYE ỊZỤ ỌHỤRỤ — AKWỤỌLA ỤGWỌ!*\n━━━━━━━━━━━━━━━\n🐄 ${d.listingName} (#${d.ref})\n👤 ${d.buyerName}\n💰 *₦${d.amount}*\n🆔 *${d.txnRef}*\n━━━━━━━━━━━━━━━\n✅ Echekwara ụgwọ.\nỊ ga-anata ₦${d.sellerAmount} mgbe onye ịzụ kwenye.\n\n1️⃣ Zipu onye ịzụ ozi\n2️⃣ ✅ Ekwenye m ga-ebu\n3️⃣ ❌ Enweghị m ike`,
  },

  SELLER_DASHBOARD: {
    en: (d) => `📊 *Your NaijaStock Dashboard*\n━━━━━━━━━━━━━━━\n👤 ${d.name} ${d.verified ? '✅' : '⚠️'}\n⭐ Rating: ${d.rating}\n━━━━━━━━━━━━━━━\n📋 Active listings: ${d.activeListings}\n✅ Completed sales: ${d.totalSales}\n💰 Total earned: ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ 📋 View my listings\n2️⃣ 📦 Active orders\n3️⃣ 💰 Wallet & payouts\n4️⃣ ➕ Post new listing\n5️⃣ 🏠 Main menu`,
    ha: (d) => `📊 *Dashboard ɗinku*\n━━━━━━━━━━━━━━━\n👤 ${d.name} ${d.verified ? '✅' : '⚠️'}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n📋 Lissafi mai aiki: ${d.activeListings}\n✅ Siyarwa: ${d.totalSales}\n💰 ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ Lissafina\n2️⃣ Odoci masu aiki\n3️⃣ Kuɗi & biya\n4️⃣ Sabon lissafi\n5️⃣ Menu`,
    yo: (d) => `📊 *Dashboard rẹ*\n━━━━━━━━━━━━━━━\n👤 ${d.name} ${d.verified ? '✅' : '⚠️'}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n📋 ${d.activeListings} àtòjọ tó ń ṣiṣẹ́\n✅ ${d.totalSales} ìtà\n💰 ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ Àwọn àtòjọ mi\n2️⃣ Àwọn àṣẹ tó ń ṣiṣẹ́\n3️⃣ Apamọ́wọ́\n4️⃣ Àtòjọ tuntun\n5️⃣ Àkójọ àkọkọ`,
    ig: (d) => `📊 *Dashboard gị*\n━━━━━━━━━━━━━━━\n👤 ${d.name} ${d.verified ? '✅' : '⚠️'}\n⭐ ${d.rating}\n━━━━━━━━━━━━━━━\n📋 ${d.activeListings} ndepụta na-arụ ọrụ\n✅ ${d.totalSales} ire\n💰 ₦${d.totalEarned}\n━━━━━━━━━━━━━━━\n\n1️⃣ Ndepụta m\n2️⃣ Iwu na-arụ ọrụ\n3️⃣ Akpa ego\n4️⃣ Ndepụta ọhụrụ\n5️⃣ Isi nhọrọ`,
  },

  DISPUTE_OPENED: {
    en: (d) => `⚠️ *Dispute opened for #${d.txnRef}*\n\nOur team will contact you within *2 hours*.\n\nWhat is the problem?\n\n1️⃣ Animal doesn't match description\n2️⃣ Animal is sick or injured\n3️⃣ Wrong weight\n4️⃣ Seller not responding\n5️⃣ Other`,
    ha: (d) => `⚠️ *An bude kara don #${d.txnRef}*\n\nTimna mu za su tuntuɓe ku cikin *sa'o'i 2*.\n\n1️⃣ Dabba ba ta dace ba\n2️⃣ Dabba tana rashin lafiya\n3️⃣ Nauyi ya bambanta\n4️⃣ Mai siyarwa baya amsa\n5️⃣ Wata matsala`,
    yo: (d) => `⚠️ *Ẹjọ ti ṣí fún #${d.txnRef}*\n\nẸgbẹ́ wa óo kọ sí ọ láàárín *wákàtí 2*.\n\n1️⃣ Ẹran kò bá àpèjúwe mu\n2️⃣ Ẹran ń ṣàìsàn\n3️⃣ Ìwọ̀n tó yàtọ̀\n4️⃣ Agbẹjọrò kò ń dáhùn\n5️⃣ Ìṣòro mìíràn`,
    ig: (d) => `⚠️ *Emeela esemokwu maka #${d.txnRef}*\n\nOtú anyị ga-akpọtụ gị n'ime *awa 2*.\n\n1️⃣ Anụmanụ adabaghị nkọwa\n2️⃣ Anụmanụ dị ọrịa\n3️⃣ Ibu dị iche\n4️⃣ Onye ire ahịa anaghị azaghachi\n5️⃣ Nsogbu ọzọ`,
  },

  HELP: {
    en: `❓ *NaijaStock Support*\n\n📞 WhatsApp / Call: *+234 812 345 6789*\n📧 Email: support@naijastock.ng\n\nCommands:\n• *MENU* — Main menu\n• *STATUS* — Latest order\n• *DASHBOARD* — Seller dashboard\n• *LOGDASH* — Driver dashboard\n• *ALERTS* — Price alerts\n• *CANCEL* — Cancel current action\n\nHours: 7am – 10pm daily`,
    ha: `❓ *Taimako na NaijaStock*\n\n📞 *+234 812 345 6789*\n\nUmarnin:\n• *MENU* — Menu\n• *STATUS* — Duba oda\n• *DASHBOARD* — Dashboard mai siyarwa\n• *LOGDASH* — Dashboard direba\n• *ALERTS* — Faɗakarwa\n• *CANCEL* — Soke`,
    yo: `❓ *Ìtìlẹ́yìn NaijaStock*\n\n📞 *+234 812 345 6789*\n\nÀwọn àṣẹ:\n• *MENU* — Àkójọ àkọkọ\n• *STATUS* — Àṣẹ tó gẹ̀yìn\n• *DASHBOARD* — Dashboard agbẹjọrò\n• *LOGDASH* — Dashboard awakọ̀\n• *ALERTS* — Ìkìlọ̀\n• *CANCEL* — Fagilé`,
    ig: `❓ *Enyemaka NaijaStock*\n\n📞 *+234 812 345 6789*\n\nOkwu iwu:\n• *MENU* — Isi nhọrọ\n• *STATUS* — Iwu ikpeazụ\n• *DASHBOARD* — Dashboard onye ire ahịa\n• *LOGDASH* — Dashboard ọkọ\n• *ALERTS* — Ọdịebe\n• *CANCEL* — Kagbuo`,
  },

  INVALID_INPUT: {
    en: `❓ I didn't understand that.\n\nReply *MENU* for the main menu or *HELP* for support.`,
    ha: `❓ Ban fahimta ba.\n\nAmsa *MENU* ko *HELP*.`,
    yo: `❓ Mi ò gbọ́ ohun tí o sọ.\n\nDáhùn *MENU* tàbí *HELP*.`,
    ig: `❓ Aghọtaghị m nke ahụ.\n\nZaghara *MENU* ma ọ bụ *HELP*.`,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
function msg(key, lang = 'en', data = {}) {
  const template = templates[key];
  if (!template) return `[Missing: ${key}]`;
  const langKey = template[lang] ? lang : 'en';
  const value   = template[langKey];
  if (typeof value === 'function') return value(data);
  return value;
}

function formatNaira(kobo) {
  return (kobo / 100).toLocaleString('en-NG');
}

function formatNairaFromNaira(naira) {
  return Number(naira).toLocaleString('en-NG');
}

module.exports = { msg, formatNaira, formatNairaFromNaira };
