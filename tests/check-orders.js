// node tests/check-orders.js — يتأكد إن أسعار السكريبت مطابقة للموقع وإن السيرفر مش بيصدق أسعار المتصفح
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const gs = fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8');
const products = eval(html.match(/const products=(\[[\s\S]*?\n\]);/)[1]);
const { PRICES, priceOrder } = new Function(gs.replace(/^function doPost[\s\S]*$/m, '') + 'return { PRICES, priceOrder };')();

for (const p of products) assert.deepStrictEqual(PRICES[p.id], [p.name, p.price], 'سعر مختلف: ' + p.id);
assert.strictEqual(Object.keys(PRICES).length, products.length, 'عدد المنتجات مختلف');

const o = priceOrder([{ id: '6', qty: 2, price: 1 }]); // سعر مزور من المتصفح
assert.strictEqual(o.total, 2 * 200 + 50);
assert.strictEqual(priceOrder([{ id: '999', qty: 1 }]), null);
assert.strictEqual(priceOrder([{ id: '1', qty: -3 }]), null);
assert.strictEqual(priceOrder([]), null);
assert.strictEqual(priceOrder([{ id: '__proto__', qty: 1 }]), null); // منتج وهمي من الـ prototype
assert.strictEqual(priceOrder([{ id: 'constructor', qty: 1 }], {}), null);
const id = 'MP-' + Date.now().toString(36).toUpperCase();
assert.ok(/^MP-[A-Z0-9]{4,12}$/.test(id), id);
console.log('OK');

// EasyOrders: كل منتج له رقم هناك، وسعر EasyOrders بيغلب السعر الاحتياطي
const { EO_IDS, parseEasyOrders } = new Function(gs.replace(/^function doPost[\s\S]*$/m, '').replace(/^function doGet[\s\S]*?^}\n/m, '') + 'return { EO_IDS, parseEasyOrders };')();
assert.deepStrictEqual(Object.keys(EO_IDS).sort(), Object.keys(PRICES).sort());
const live = parseEasyOrders([{ id: EO_IDS['6'], price: 260, sale_price: 220 }, { id: EO_IDS['1'], price: 180, sale_price: null }]);
assert.deepStrictEqual(live, { '6': [220, 260], '1': [180, 180] });
assert.strictEqual(priceOrder([{ id: '6', qty: 1 }], live).total, 220 + 50);
assert.strictEqual(priceOrder([{ id: '2', qty: 1 }], live).total, 160 + 50); // مش في EasyOrders ← الاحتياطي
console.log('OK EasyOrders');

// الحماية: القفل ما يقفلش جهاز موثوق، وإشعار الطلب بيروح للرمز العشوائي مش لرقم الموبايل
{
  const props = { ADMIN_PASSWORD: 'right-pass', ONESIGNAL_KEY: 'k' }, cache = {}, sent = [];
  const env = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
    ContentService: { createTextOutput: s => ({ setMimeType: () => JSON.parse(s) }), MimeType: {} },
    Utilities: { getUuid: () => require('crypto').randomUUID() },
    UrlFetchApp: { fetch: (u, o) => { sent.push(JSON.parse(o.payload)); return { getResponseCode: () => 200, getContentText: () => '{"id":"x"}' }; } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => null }) },
  };
  const g = new Function(...Object.keys(env), gs + 'return { admin, isHuman, notifyCustomer };')(...Object.values(env));
  const first = g.admin({ admin: 'right-pass', action: 'load' });
  assert.ok(/^[a-f0-9]{64}$/.test(first.device), 'جهاز جديد ياخد رمز');
  for (let i = 0; i < 10; i++) g.admin({ admin: 'wrong', action: 'load' });
  assert.strictEqual(g.admin({ admin: 'right-pass', action: 'load' }).status, 'locked'); // جهاز غريب مقفول
  const mine = g.admin({ admin: 'right-pass', action: 'load', device: first.device });
  assert.strictEqual(mine.status, 'success'); // جهازك شغال رغم القفل
  assert.strictEqual(mine.device, undefined);
  assert.strictEqual(g.admin({ admin: 'wrong', action: 'load', device: first.device }).status, 'auth');
  assert.strictEqual(g.isHuman(''), true); // من غير TURNSTILE_SECRET الفحص مقفول
  props.TURNSTILE_SECRET = 's';
  assert.strictEqual(g.isHuman(''), false);
  assert.strictEqual(g.notifyCustomer('01012345678', '#MP-1', 'اتشحن'), false); // رقم موبايل مش رمز
  assert.strictEqual(sent.length, 0);
  assert.strictEqual(g.notifyCustomer('a'.repeat(32), '#MP-1', 'اتشحن'), true);
  assert.deepStrictEqual(sent[0].include_aliases.external_id, ['a'.repeat(32)]);
  console.log('OK security');
}
