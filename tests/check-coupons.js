// node tests/check-coupons.js — كوبونات الخصم: السيرفر بيحسب الخصم بنفسه، وبيرفض الكوبون المنتهي/المتوقف/المستخدم
const fs = require('fs'), assert = require('assert');
const gs = fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8');

const book = {};
function fakeSheet() {
  const data = [];
  const range = (row, col, nr = 1, nc = 1) => ({
    getValues: () => data.slice(row - 1, row - 1 + nr).map(r => { const o = []; for (let c = 0; c < nc; c++) o.push(r[col - 1 + c] ?? ''); return o; }),
    getValue: () => (data[row - 1] || [])[col - 1] ?? '',
    setValue: v => { data[row - 1][col - 1] = v; },
    setValues: vs => vs.forEach((r, i) => r.forEach((v, j) => { data[row - 1 + i][col - 1 + j] = v; })),
  });
  return { data, getLastRow: () => data.length, appendRow: r => data.push(r.slice()), getRange: range };
}
const cache = {};
const env = {
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => book[n] || null, insertSheet: n => (book[n] = fakeSheet()) }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: () => null }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove() {} }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { createTextOutput: t => ({ setMimeType() { return JSON.parse(t); } }), MimeType: {} },
  UrlFetchApp: { fetch: () => ({ getResponseCode: () => 500, getContentText: () => '{}' }) }, // EasyOrders واقع ← الأسعار الاحتياطية
};
const api = new Function(...Object.keys(env), gs + '\nreturn { doGet, doPost, sheet, ORDER_HEAD, COUPON_HEAD };')(...Object.values(env));

// شيت طلبات قديم بـ 13 عمود بس (قبل الكوبونات)
api.sheet('الطلبات', api.ORDER_HEAD.slice(0, 13));
const tomorrow = new Date(Date.now() + 864e5), yesterday = new Date(Date.now() - 864e5);
const cp = api.sheet('الكوبونات', api.COUPON_HEAD);
cp.appendRow(['ten', 'نسبة', 10, '', tomorrow, 1, 'نعم']);
cp.appendRow(['FIX50', 'مبلغ', 50, 300, '', '', '']);
cp.appendRow(['OLD', 'نسبة', 20, '', yesterday, '', 'نعم']);
cp.appendRow(['STOP', 'مبلغ', 30, '', '', '', 'لا']);
cp.appendRow(['HUGE', 'مبلغ', 99999, '', '', '', '']);

const get = code => api.doGet({ parameter: { coupon: code } });
assert.deepStrictEqual(get(' Ten '), { status: 'success', coupon: { code: 'TEN', type: 'percent', value: 10, min: 0 } });
assert.strictEqual(get('nope').reason, 'notfound');
assert.strictEqual(get('').reason, 'notfound');
assert.strictEqual(get('OLD').reason, 'expired');
assert.strictEqual(get('STOP').reason, 'off');
assert.ok(api.doGet().prices); // من غير كوبون: الأسعار زي الأول

let n = 0;
const order = (phone, items, coupon, extra) => api.doPost({ postData: { contents: JSON.stringify(Object.assign(
  { type: 'order', id: 'MP-TEST' + (++n), name: 'تجربة', phone, gov: 'القاهرة', addr: 'x', items, coupon }, extra)) } });
const rows = () => book['الطلبات'].data;

// 2 × سمنة جاموسي (200) = 400، خصم 10% = 40، + شحن 50. الخصم والإجمالي اللي من المتصفح بيتجاهلوا
assert.deepStrictEqual(order('01011111111', [{ id: '6', qty: 2 }], 'ten', { discount: 400, total: 1 }), { status: 'success', total: 410, discount: 40 });
assert.deepStrictEqual(rows()[0].slice(13), ['الكوبون', 'الخصم']); // العنوان اتضاف للشيت القديم
assert.deepStrictEqual(rows()[1].slice(7, 10), [400, 50, 410]);
assert.deepStrictEqual(rows()[1].slice(13), ["'TEN", 40]);
// مرة واحدة لكل عميل (حتى لو الرقم في الشيت من غير الصفر)
rows()[1][3] = 1011111111;
assert.strictEqual(order('01011111111', [{ id: '1', qty: 1 }], 'TEN').reason, 'used');
assert.strictEqual(order('01022222222', [{ id: '1', qty: 1 }], 'TEN').status, 'success'); // عميل تاني عادي
rows()[1][11] = 'اتلغى'; // الطلب اتلغى ← يقدر يستخدمه تاني
assert.strictEqual(order('01011111111', [{ id: '1', qty: 1 }], 'TEN').status, 'success');

// حد أدنى 300
assert.deepStrictEqual(order('01033333333', [{ id: '2', qty: 1 }], 'FIX50'), { status: 'coupon', reason: 'min', min: 300 });
assert.deepStrictEqual(order('01033333333', [{ id: '2', qty: 2 }], 'fix50'), { status: 'success', total: 320 - 50 + 50, discount: 50 });
// كوبون غلط ← الطلب ما يتسجلش خالص
const before = rows().length;
assert.strictEqual(order('01044444444', [{ id: '1', qty: 1 }], 'OLD').reason, 'expired');
assert.strictEqual(order('01044444444', [{ id: '1', qty: 1 }], 'STOP').reason, 'off');
assert.strictEqual(rows().length, before);
// الخصم عمره ما يعدي تمن المنتجات، والشحن بيفضل
assert.deepStrictEqual(order('01044444444', [{ id: '1', qty: 1 }], 'HUGE'), { status: 'success', total: 50, discount: 170 });
// من غير كوبون: زي الأول
assert.deepStrictEqual(order('01055555555', [{ id: '1', qty: 1 }]), { status: 'success', total: 220, discount: 0 });
assert.strictEqual(rows()[rows().length - 1][13], '');
console.log('OK coupons');
