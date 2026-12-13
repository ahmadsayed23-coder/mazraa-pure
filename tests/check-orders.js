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
const id = 'MP-' + Date.now().toString(36).toUpperCase();
assert.ok(/^MP-[A-Z0-9]{4,12}$/.test(id), id);
console.log('OK');
