// سكريبت استقبال الطلبات — يتلصق في: شيت الطلبات > الإضافات > Apps Script
// النشر: Deploy > Manage deployments > تعديل النشر الحالي > New version (عشان الرابط يفضل زي ما هو)
//
// الحماية هنا مش في الموقع، لأن أي حد يقدر يبعت للرابط ده مباشرة:
// - الأسعار والإجمالي بتتحسب هنا من PRICES، وأي سعر جاي من المتصفح بيتجاهل
// - رقم موبايل مصري صحيح وبيانات بطول محدود
// - حد أقصى 3 طلبات لنفس الرقم كل 10 دقايق، و30 طلب للموقع كله في الدقيقة
// - الخلايا بتبدأ بـ ' عشان محدش يكتب معادلة (=...) تشتغل جوه الشيت

// لازم تطابق قائمة products في index.html — لو غيرت سعر هناك غيره هنا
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

const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const text = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const cell = v => "'" + v;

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

// يرجع { items, subtotal, total } أو null لو الطلب فيه حاجة غلط
function priceOrder(items) {
  if (!Array.isArray(items) || !items.length || items.length > 30) return null;
  const out = [];
  for (const i of items) {
    const p = PRICES[String(i && i.id)], qty = Number(i && i.qty);
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 50) return null;
    out.push({ name: p[0], qty, line: p[1] * qty });
  }
  const subtotal = out.reduce((s, i) => s + i.line, 0);
  return { items: out, subtotal, total: subtotal + SHIPPING };
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return reply({ status: 'error' }); }
  const name = text(d.name, 80), phone = text(d.phone, 11);
  if (!name || !/^01[0125]\d{8}$/.test(phone)) return reply({ status: 'error' });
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
    const order = priceOrder(d.items);
    if (!/^MP-[A-Z0-9]{4,12}$/.test(id) || !gov || !addr || !order) return reply({ status: 'error' });

    const sh = sheet('الطلبات', ['رقم الطلب', 'التاريخ', 'الحالة', 'الاسم', 'الموبايل', 'المحافظة', 'العنوان', 'المنتجات', 'الإجمالي (محسوب في السيرفر)', 'ملاحظات']);
    const n = sh.getLastRow() - 1;
    if (n > 0 && sh.getRange(2, 1, n, 1).getValues().some(r => r[0] === id)) return reply({ status: 'success' }); // نفس الطلب اتبعت مرتين
    const list = order.items.map(i => `${i.name} × ${i.qty} (${i.line} ج.م)`).join('\n');
    sh.appendRow([cell(id), new Date(), 'جديد', cell(name), cell(phone), cell(gov), cell(addr), cell(list), order.total, cell(notes)]);
    return reply({ status: 'success', total: order.total });
  } catch (err) {
    console.error(err);
    return reply({ status: 'error' });
  } finally {
    lock.releaseLock();
  }
}
