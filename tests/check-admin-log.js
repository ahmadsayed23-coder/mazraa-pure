// node tests/check-admin-log.js — تغيير حالة طلب من اللوحة بيتسجل في صفحة «السجل» وبيرجع مع load
const fs = require('fs'), assert = require('assert');
const gs = fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8');

// شيت وهمي في الذاكرة بدل Google Sheets
const book = {};
function fakeSheet(name) {
  const data = [];
  return {
    data, getLastRow: () => data.length, appendRow: r => data.push(r.slice()),
    getRange: (row, col, nr = 1, nc = 1) => ({
      getValues: () => data.slice(row - 1, row - 1 + nr).map(r => { const o = []; for (let c = 0; c < nc; c++) o.push(r[col - 1 + c] ?? ''); return o; }),
      getValue: () => data[row - 1][col - 1],
      setValue: v => { data[row - 1][col - 1] = v; },
    }),
  };
}
const props = { ADMIN_PASSWORD: 'secret-pass' }, cache = {};
const env = {
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => book[n] || null, insertSheet: n => (book[n] = fakeSheet(n)) }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { createTextOutput: t => ({ setMimeType() { return JSON.parse(t); } }), MimeType: {} },
  Utilities: { getUuid: () => 'aaaaaaaa-bbbb-cccc-dddd-' + 'e'.repeat(12) },
  UrlFetchApp: { fetch: () => { throw new Error('no network in test'); } },
};
const api = new Function(...Object.keys(env), gs + '\nreturn { admin, sheet, ORDER_HEAD };')(...Object.values(env));

api.sheet('الطلبات', api.ORDER_HEAD).appendRow(["'#MP-TEST1", new Date(), "'x", "'01000000001", "'القاهرة", "'x", "'x", 100, 50, 150, "'-", 'طلب جديد', '']);
const login = api.admin({ admin: 'secret-pass', action: 'load' });
assert.strictEqual(login.status, 'success');
assert.deepStrictEqual(login.log, []);
const device = login.device;

// غلط في كلمة السر ما يسجلش حاجة
assert.strictEqual(api.admin({ admin: 'wrong', action: 'status', id: "'#MP-TEST1", value: 'اتأكد' }).status, 'auth');
assert.strictEqual(book['السجل'], undefined);

const r = api.admin({ admin: 'secret-pass', device, who: 'أحمد', action: 'status', id: "'#MP-TEST1", value: 'اتأكد' });
assert.strictEqual(r.status, 'success');
api.admin({ admin: 'secret-pass', device, who: '=CMD()', action: 'status', id: "'#MP-TEST1", value: 'اتشحن' });
const rows = book['السجل'].data;
assert.deepStrictEqual(rows[0], ['التاريخ', 'رقم الطلب', 'من', 'إلى', 'مين', 'الجهاز']);
assert.deepStrictEqual(rows[1].slice(1), ["''#MP-TEST1", "'طلب جديد", 'اتأكد', "'أحمد", device.slice(-6)]);
assert.strictEqual(rows[2][4], "'=CMD()"); // معادلة ما تشتغلش

const log = api.admin({ admin: 'secret-pass', device, action: 'load' }).log;
assert.strictEqual(log.length, 2);
assert.strictEqual(log[0].to, 'اتشحن'); // الأحدث الأول
assert.strictEqual(log[1].who, "'أحمد");
console.log('OK admin log');
