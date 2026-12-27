// سكريبت استقبال الطلبات — يتلصق في: شيت الطلبات > الإضافات > Apps Script
// النشر: Deploy > Manage deployments > تعديل النشر الحالي > New version (عشان الرابط يفضل زي ما هو)
//
// الحماية هنا مش في الموقع، لأن أي حد يقدر يبعت للرابط ده مباشرة:
// - الأسعار والإجمالي بتتحسب هنا من PRICES، وأي سعر جاي من المتصفح بيتجاهل
// - رقم موبايل مصري صحيح وبيانات بطول محدود
// - حد أقصى 3 طلبات لنفس الرقم كل 10 دقايق، و30 طلب للموقع كله في الدقيقة
// - لو TURNSTILE_SECRET متحط في Script Properties: كل طلب لازم يعدي فحص Cloudflare Turnstile (مش روبوت)
// - الخلايا بتبدأ بـ ' عشان محدش يكتب معادلة (=...) تشتغل جوه الشيت
// - كوبونات الخصم بتتقري من صفحة "الكوبونات" وبتتحسب هنا، والخصم اللي جاي من المتصفح بيتجاهل

// الأسعار بتتسحب من EasyOrders كل 10 دقايق (livePrices). الأسعار دي احتياطي لو EasyOrders وقع،
// ولازم تطابق قائمة products في index.html
const PRICES = {
  '1': ['1ك زبدة جاموسي', 170], '2': ['1ك زبدة بقري', 160], '3': ['1ك جبنة موتزاريلا', 180],
  '4': ['1ك سمنة بقري', 190], '5': ['1ك عسل', 170], '6': ['1ك سمنة جاموسي', 200],
  '7': ['عرض التجربة 1ك بقري + 1ك جاموسي', 330], '8': ['5ك زبدة جاموسي + نص عسل هدية', 850],
  '9': ['5ك زبدة بقري + عسل هدية', 800], '10': ['10ك زبدة جاموسي + كيلو عسل هدية', 1700],
  '11': ['10ك زبدة بقري + كيلو عسل هدية', 1600], '12': ['عرض التجربة 1ك سمنة جاموسي + 1ك بقري', 390],
  '13': ['5ك سمنة بقري + نص عسل هدية', 950], '14': ['5ك سمنة جاموسي + نص عسل هدية', 1000],
  '15': ['10ك سمنة جاموسي + كيلو عسل هدية', 2000], '16': ['10ك سمنة بقري + كيلو عسل هدية', 1900],
};
const SHIPPING = 50;

// نفس ترتيب أعمدة صفحة "الطلبات" في شيت "طلبات المزرعة بيور"
const ORDER_HEAD = ['رقم الطلب', 'التاريخ والوقت', 'الاسم', 'رقم الموبايل', 'المحافظة', 'العنوان بالتفصيل', 'المنتجات', 'المجموع الفرعي', 'الشحن', 'الإجمالي', 'ملاحظات', 'الحالة', 'رمز الإشعارات', 'الكوبون', 'الخصم'];
const STATUS_COL = 12;
const STATUSES = ['طلب جديد', 'اتأكد', 'اتشحن', 'اتسلم', 'اتلغى'];
const LOG_HEAD = ['التاريخ', 'رقم الطلب', 'من', 'إلى', 'مين', 'الجهاز'];

// رقم المنتج في الموقع ← رقمه في EasyOrders. لو ضفت منتج جديد ضيفه هنا وفي PRICES
const EO_IDS = {
  '1': 'ab421b7d-4122-456d-bb43-6051b373328e', '2': 'fa3aaf8a-747d-4c28-b756-26d9db5de690',
  '3': 'ea8e7fa4-5120-400b-aedc-0dfbc6b8fba0', '4': 'aca7b537-8ce2-4f86-a1ce-a9e3cda5f9e2',
  '5': '9c1c424c-1051-40c1-8da5-e832c72682b3', '6': '48c27458-6d2d-454f-9357-5d0a3d149d29',
  '7': 'd7007d53-8895-4190-8f10-2991d45c66e8', '8': 'fb0b561f-b5a1-4111-abe7-f2e324c46976',
  '9': '6d11ac33-e994-4b55-a5bb-1f37f2ffeb85', '10': 'da370b2f-ee56-43b2-9e86-3f8a843364fd',
  '11': '4aa1c5bc-f4a5-4109-9b8f-2c55556063e2', '12': '7ea1e8cd-0f27-45f9-8042-2eb9e901663f',
  '13': 'c07be169-e44b-4e38-907a-e7a3fa261901', '14': '214ffd4e-0937-488b-a75b-bf0db7f2bfd2',
  '15': '78a14724-d7ec-4762-8bac-9fdd09412bac', '16': '3dd48aaa-133e-4db5-8217-0f5373ce6af3',
};
const EO_STORE = 'https://www.elmazra-pure.com'; // EasyOrders بيعرف المتجر من الـ Origin

// يرجع { رقم المنتج: [السعر بعد الخصم, السعر قبل الخصم] } من EasyOrders، أو null لو فشل
function livePrices() {
  const cache = CacheService.getScriptCache(), hit = cache.get('eo-prices');
  if (hit) return JSON.parse(hit);
  try {
    const res = UrlFetchApp.fetch('https://api.easy-orders.net/api/v1/products?limit=200&fields=id,price,sale_price',
      { headers: { Origin: EO_STORE }, muteHttpExceptions: true });
    const list = JSON.parse(res.getContentText());
    if (res.getResponseCode() !== 200 || !Array.isArray(list)) return null;
    const out = parseEasyOrders(list);
    if (!Object.keys(out).length) return null;
    cache.put('eo-prices', JSON.stringify(out), 600);
    return out;
  } catch (err) { console.error(err); return null; }
}

function parseEasyOrders(list) {
  const byEo = {}, out = {};
  for (const p of list) byEo[p.id] = p;
  for (const id in EO_IDS) {
    const p = byEo[EO_IDS[id]], old = Number(p && p.price), sale = Number(p && p.sale_price);
    const price = sale > 0 ? sale : old;
    if (price > 0 && price < 1e6) out[id] = [price, old > price ? old : price];
  }
  return out;
}

// الموقع بيسأل هنا عن الأسعار الحالية عشان يعرضها
// لو EasyOrders مش متاح بيرجع prices فاضية، والتطبيق بيفضل بأسعاره وخصوماته زي ما هي
// ?coupon=الكود: التطبيق بيسأل عن الكوبون قبل الطلب عشان يعرض الخصم. عدد المرات لكل عميل بيتشيك وقت الطلب بس
function doGet(e) {
  const code = e && e.parameter && e.parameter.coupon;
  if (code == null) return reply({ status: 'success', prices: livePrices() || {} });
  if (tooMany('cg-' + Math.floor(Date.now() / 60000), 60, 120)) return reply({ status: 'rate_limited' }); // عشان محدش يجرب أكواد كتير
  const c = findCoupon(couponRows(), code, new Date());
  return reply(c.reason ? { status: 'coupon', reason: c.reason } : { status: 'success', coupon: { code: c.code, type: c.type, value: c.value, min: c.min } });
}

// شغّلها مرة من المحرر (اختارها فوق واضغط تشغيل) عشان جوجل يطلب إذن الاتصال بـ EasyOrders
function testEasyOrders() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL); // لو في إذن ناقص جوجل يطلبه هنا
  CacheService.getScriptCache().remove('eo-prices');
  console.log(JSON.stringify(livePrices()));
}

const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const text = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const cell = v => "'" + v;

// Cloudflare Turnstile: من غير TURNSTILE_SECRET الفحص مقفول والطلبات بتعدي زي الأول
function isHuman(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',
      { method: 'post', payload: { secret, response: text(token, 2048) }, muteHttpExceptions: true });
    return JSON.parse(res.getContentText() || '{}').success === true;
  } catch (err) { console.error(err); return false; }
}

function tooMany(key, limit, seconds) {
  const cache = CacheService.getScriptCache(), n = Number(cache.get(key) || 0);
  if (n >= limit) return true;
  cache.put(key, String(n + 1), seconds);
  return false;
}

function sheet(name, head) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sh = book.getSheetByName(name) || book.insertSheet(name);
  if (!sh.getLastRow()) sh.appendRow(head);
  return sh;
}

// ============== كوبونات الخصم ==============
// صفحة "الكوبونات" في الشيت (بتتعمل لوحدها فاضية). كل صف كوبون:
// الكود | النوع: نسبة أو مبلغ | القيمة (10 يعني 10% أو 10 ج.م) | أقل طلب بالجنيه (فاضي = مفيش)
// | ينتهي في: تاريخ (فاضي = مفيش، والكوبون شغال لآخر اليوم ده) | مرات لكل عميل (فاضي = مفتوح) | شغال: نعم أو لا
// الخصم على المنتجات بس، مش على الشحن. الطلبات الملغية ما بتتحسبش في عدد مرات الاستخدام
const COUPON_HEAD = ['الكود', 'النوع (نسبة أو مبلغ)', 'القيمة', 'أقل طلب', 'ينتهي في', 'مرات لكل عميل', 'شغال (نعم أو لا)'];
const codeOf = v => String(v == null ? '' : v).replace(/^'/, '').trim().toUpperCase().slice(0, 30);
const tel = v => { const t = String(v).replace(/\D/g, ''); return t.length === 10 ? '0' + t : t; }; // الشيت بيشيل الصفر من الأول

// rows: صفوف صفحة الكوبونات من غير العنوان. يرجع الكوبون أو { reason } لو مش صالح
function findCoupon(rows, code, now) {
  code = codeOf(code);
  const r = code && rows.find(r => codeOf(r[0]) === code);
  if (!r) return { reason: 'notfound' };
  const type = /نسب|%|percent/i.test(String(r[1])) ? 'percent' : 'fixed', value = Number(r[2]);
  if (!(value > 0) || (type === 'percent' && value > 100) || /^\s*(لا|no|0)\s*$/i.test(String(r[6]))) return { reason: 'off' };
  const end = r[4] instanceof Date ? r[4] : r[4] ? new Date(r[4]) : null;
  if (end && !isNaN(end)) { end.setHours(23, 59, 59, 999); if (now > end) return { reason: 'expired' }; }
  return { code, type, value, min: Number(r[3]) || 0, perCustomer: Number(r[5]) || 0 };
}

// يرجع قيمة الخصم بالجنيه (من غير كسور، وعمره ما يعدي المجموع)
function couponDiscount(c, subtotal) {
  const d = c.type === 'percent' ? Math.floor(subtotal * c.value / 100) : c.value;
  return Math.min(d, subtotal);
}

function couponRows() {
  const sh = sheet('الكوبونات', COUPON_HEAD), n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, COUPON_HEAD.length).getValues() : [];
}

// كام مرة الرقم ده استخدم الكوبون ده في طلبات مش ملغية
function couponUses(orderRows, code, phone) {
  return orderRows.filter(r => codeOf(r[13]) === code && tel(r[3]) === phone && String(r[11]) !== 'اتلغى').length;
}

// يرجع { items, subtotal, discount, total } أو null لو الطلب فيه حاجة غلط
function priceOrder(items, live, coupon) {
  if (!Array.isArray(items) || !items.length || items.length > 30) return null;
  const out = [];
  for (const i of items) {
    const id = String(i && i.id), qty = Number(i && i.qty);
    // hasOwnProperty: عشان id زي "__proto__" ما يعديش كمنتج
    if (!Object.prototype.hasOwnProperty.call(PRICES, id) || !Number.isInteger(qty) || qty < 1 || qty > 50) return null;
    const p = PRICES[id], price = live && Object.prototype.hasOwnProperty.call(live, id) ? live[id][0] : p[1];
    out.push({ name: p[0], qty, line: price * qty });
  }
  const subtotal = out.reduce((s, i) => s + i.line, 0), discount = coupon ? couponDiscount(coupon, subtotal) : 0;
  return { items: out, subtotal, discount, total: subtotal - discount + SHIPPING };
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return reply({ status: 'error' }); }
  if (!d || typeof d !== 'object') return reply({ status: 'error' });
  if ('admin' in d) return admin(d);
  const name = text(d.name, 80), phone = text(d.phone, 11);
  if (!name || !/^01[0125]\d{8}$/.test(phone)) return reply({ status: 'error' });
  if (!isHuman(d.human)) return reply({ status: 'bot' }); // قبل العدّاد، عشان الروبوت ما يستهلكش حد الموقع
  if (tooMany('all-' + Math.floor(Date.now() / 60000), 30, 120) || tooMany('p-' + phone, 3, 600)) return reply({ status: 'rate_limited' });

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (d.type === 'message') {
      const msg = text(d.message, 1000);
      if (!msg) return reply({ status: 'error' });
      sheet('الرسائل', ['التاريخ', 'الاسم', 'الموبايل', 'الرسالة']).appendRow([new Date(), cell(name), cell(phone), cell(msg)]);
      return reply({ status: 'success' });
    }
    if (d.type !== 'order') return reply({ status: 'error' });

    const id = text(d.id, 20), gov = text(d.gov, 40), addr = text(d.addr, 300), notes = text(d.notes, 300);
    const push = /^[a-f0-9]{32}$/.test(d.push) ? d.push : ''; // رمز عشوائي من جهاز العميل لإشعارات طلبه
    let order = priceOrder(d.items, livePrices());
    if (!/^MP-[A-Z0-9]{4,12}$/.test(id) || !gov || !addr || !order) return reply({ status: 'error' });

    const sh = sheet('الطلبات', ORDER_HEAD);
    const n = sh.getLastRow() - 1, tag = '#' + id;
    const old = n > 0 ? sh.getRange(2, 1, n, ORDER_HEAD.length).getValues() : [];
    if (old.some(r => r[0] === tag)) return reply({ status: 'success' }); // نفس الطلب اتبعت مرتين

    let coupon = null;
    if (codeOf(d.coupon)) { // كوبون مش صالح ← الطلب ما يتبعتش، عشان العميل ما يتفاجئش بالسعر من غير خصم
      coupon = findCoupon(couponRows(), d.coupon, new Date());
      if (coupon.reason) return reply({ status: 'coupon', reason: coupon.reason });
      if (order.subtotal < coupon.min) return reply({ status: 'coupon', reason: 'min', min: coupon.min });
      if (coupon.perCustomer && couponUses(old, coupon.code, phone) >= coupon.perCustomer) return reply({ status: 'coupon', reason: 'used' });
      order = priceOrder(d.items, livePrices(), coupon);
    }
    if (sh.getRange(1, 14).getValue() === '') sh.getRange(1, 14, 1, 2).setValues([['الكوبون', 'الخصم']]); // شيت قديم من غير العمودين دول
    const list = order.items.map(i => `${i.name} × ${i.qty} (${i.line} ج.م)`).join('\n');
    sh.appendRow([cell(tag), new Date(), cell(name), cell(phone), cell(gov), cell(addr), cell(list), order.subtotal, SHIPPING, order.total, cell(notes || '-'), STATUSES[0], push,
      coupon ? cell(coupon.code) : '', order.discount]);
    return reply({ status: 'success', total: order.total, discount: order.discount });
  } catch (err) {
    console.error(err);
    return reply({ status: 'error' });
  } finally {
    lock.releaseLock();
  }
}

// ============== لوحة التحكم (admin.html) ==============
// كلمة السر: Project Settings ← Script Properties ← ADMIN_PASSWORD (8 حروف على الأقل)

// الجهاز اللي دخل قبل كده بكلمة السر الصح بياخد رمز (ADMIN_DEVICES، آخر 5 أجهزة)،
// والقفل ما بيأثرش عليه، عشان حد غريب ما يقدرش يقفل اللوحة عليك بكلمات سر غلط
function admin(d) {
  const props = PropertiesService.getScriptProperties();
  const pass = props.getProperty('ADMIN_PASSWORD');
  if (!pass || pass.length < 8) return reply({ status: 'nopass' });
  const devices = (props.getProperty('ADMIN_DEVICES') || '').split(',').filter(Boolean);
  const trusted = typeof d.device === 'string' && /^[a-f0-9]{64}$/.test(d.device) && devices.indexOf(d.device) >= 0;
  const cache = CacheService.getScriptCache(), bad = Number(cache.get('admin-bad') || 0);
  if (bad >= 10 && !trusted) return reply({ status: 'locked' }); // 10 محاولات غلط ← قفل 10 دقايق للأجهزة الجديدة
  if (d.admin !== pass) { cache.put('admin-bad', String(bad + 1), 600); return reply({ status: 'auth' }); }
  let device;
  if (!trusted && d.action === 'load') { // جهاز جديد دخل صح ← ياخد رمز
    device = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty('ADMIN_DEVICES', devices.concat(device).slice(-5).join(','));
  }

  const book = SpreadsheetApp.getActiveSpreadsheet();
  const rows = (name, cols, max) => {
    const sh = book.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return [];
    const n = Math.min(max, sh.getLastRow() - 1);
    return sh.getRange(sh.getLastRow() - n + 1, 1, n, cols).getValues().reverse();
  };
  const iso = v => v instanceof Date ? v.toISOString() : String(v);

  if (d.action === 'load') {
    // الطلبات القديمة فيها الإجمالي نص زي "220 ج.م" والموبايل من غير الصفر
    const num = v => Number(String(v).replace(/[^\d.]/g, '')) || 0;
    const orders = rows('الطلبات', 15, 500).map(r => ({ coupon: String(r[13] || ''), discount: num(r[14]), id: String(r[0]), date: iso(r[1]), name: String(r[2]), phone: tel(r[3]),
      gov: String(r[4]), addr: String(r[5]), items: String(r[6]), total: num(r[9]), notes: String(r[10]).replace(/^-$/, ''), status: String(r[11]) }));
    const messages = rows('الرسائل', 4, 200).map(r => ({ date: iso(r[0]), name: String(r[1]), phone: String(r[2]), message: String(r[3]) }));
    const log = rows('السجل', 6, 300).map(r => ({ date: iso(r[0]), id: String(r[1]), from: String(r[2]), to: String(r[3]), who: String(r[4]), device: String(r[5]) }));
    return reply({ status: 'success', orders, messages, log, statuses: STATUSES, device });
  }
  if (d.action === 'status') {
    if (STATUSES.indexOf(d.value) < 0) return reply({ status: 'error' });
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(10000);
      const sh = book.getSheetByName('الطلبات'), n = sh ? sh.getLastRow() - 1 : 0;
      const i = n > 0 ? sh.getRange(2, 1, n, 1).getValues().findIndex(r => String(r[0]) === String(d.id)) : -1;
      if (i < 0) return reply({ status: 'notfound' });
      const old = String(sh.getRange(i + 2, STATUS_COL).getValue());
      sh.getRange(i + 2, STATUS_COL).setValue(d.value);
      const row = sh.getRange(i + 2, 1, 1, 13).getValues()[0];
      // سجل التعديلات: مين غيّر حالة أنهي طلب ومن إيه لإيه وإمتى. «مين» = الاسم اللي كتبه في اللوحة + آخر 6 حروف من رمز جهازه
      sheet('السجل', LOG_HEAD).appendRow([new Date(), cell(String(row[0])), cell(old), d.value,
        cell(text(d.who, 30) || 'بدون اسم'), typeof d.device === 'string' && /^[a-f0-9]{64}$/.test(d.device) ? d.device.slice(-6) : '-']);
      return reply({ status: 'success', pushed: notifyCustomer(String(row[12]), String(row[0]), d.value) });
    } finally { lock.releaseLock(); }
  }
  return reply({ status: 'error' });
}

// ============== إشعار العميل بحالة طلبه (OneSignal) ==============
// المفتاح: Script Properties ← ONESIGNAL_KEY (من OneSignal: Settings ← Keys & IDs ← REST API Key)
// التطبيق بيربط موبايل العميل برمز عشوائي (OneSignal.login) بيتبعت مع الطلب ويتحفظ في عمود "رمز الإشعارات".
// مش برقم الموبايل، عشان اللي يعرف رقم حد ما يقدرش يستلم إشعارات طلباته
const ONESIGNAL_APP = 'b2321055-d050-48e8-9223-88096f9c16c9';
const STATUS_MSG = {
  'اتأكد': ['✅ تم تأكيد طلبك', 'طلبك {id} اتأكد وبيتجهز للشحن.'],
  'اتشحن': ['🚚 طلبك في الطريق', 'طلبك {id} اتشحن وهيوصلك قريب.'],
  'اتسلم': ['🎉 طلبك وصل', 'طلبك {id} اتسلم. بالهنا والشفا، ومستنيين رأيك!'],
  'اتلغى': ['طلبك اتلغى', 'طلبك {id} اتلغى. لو عندك أي استفسار كلمنا.'],
};

// يرجع true لو الإشعار اتبعت. أي فشل هنا ما يوقفش تغيير الحالة. الطلبات القديمة من غير رمز ما بيوصلهاش إشعار
function notifyCustomer(push, orderId, status) {
  const key = PropertiesService.getScriptProperties().getProperty('ONESIGNAL_KEY'), msg = STATUS_MSG[status];
  if (!key || !msg || !/^[a-f0-9]{32}$/.test(push)) return false;
  try {
    const body = msg[1].replace('{id}', orderId);
    const res = UrlFetchApp.fetch('https://api.onesignal.com/notifications', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Key ' + key },
      payload: JSON.stringify({ app_id: ONESIGNAL_APP, target_channel: 'push',
        include_aliases: { external_id: [push] },
        headings: { en: msg[0], ar: msg[0] }, contents: { en: body, ar: body },
        url: 'https://app.elmazra-pure.com/' }),
    });
    const out = JSON.parse(res.getContentText() || '{}');
    return res.getResponseCode() === 200 && !!out.id && !(out.errors && out.errors.length);
  } catch (err) { console.error(err); return false; }
}
