const test = require('node:test');
const assert = require('node:assert/strict');
const pricing = require('../src/pricing');
const inventory = require('../src/inventory');
const checkout = require('../src/checkout');

test('pricing menghitung harga dan diskon member gold dengan benar', () => {
  const fn = pricing.calculateOrderPricing || pricing.calc;
  const result = fn(100000, 3, 'gold', '');
  const subtotal = result.subtotal ?? result.sub_ttl;
  const discount = result.discount ?? result.disc;
  const shipping = result.shipping ?? result.ship;

  assert.equal(subtotal, 300000);
  assert.equal(discount, 45000);
  assert.equal(shipping, 0);
  assert.equal(result.total, 283050);
});

test('pricing membatasi diskon maksimal 50% dan mengembalikan 0 jika input tidak valid', () => {
  const fn = pricing.calculateOrderPricing || pricing.calc;
  const invalid = fn(0, 2, 'gold', 'RUBIK20');
  assert.equal(invalid.total, 0);

  const capped = fn(50000, 2, 'gold', 'RUBIK20');
  const discount = capped.discount ?? capped.disc;
  assert.equal(discount, 35000);
});

test('inventory menambah dan mengurangi stok produk rubik dengan benar', () => {
  const updateFn = inventory.updateInventoryStock || inventory.updInv;
  const catalog = [
    { id: 'R3X3', name: 'GAN 356 M 3x3', price: 250000, stock: 10 },
    { id: 'R2X2', name: 'Moyu RS2M 2x2', price: 120000, stock: 3 },
  ];

  const added = updateFn(catalog, 'R2X2', 4, 'add');
  assert.equal(added.ok ?? added.success, true);
  assert.equal(catalog[1].stock, 7);

  const reduced = updateFn(catalog, 'R3X3', 15, 'reduce');
  assert.equal(reduced.ok ?? reduced.success, false);
  assert.equal(inventory.getStockStatus(catalog, 'R3X3'), 'IN_STOCK');
});

test('checkout memproses pesanan valid dan mengurangi stok katalog', () => {
  const processFn = checkout.processOrder || checkout.procOrd;
  const catalog = [
    { id: 'R3X3', name: 'GAN 356 M 3x3', price: 200000, stock: 5 },
    { id: 'PYR', name: 'QiYi Pyraminx', price: 100000, stock: 4 },
  ];

  const order = processFn(
    { name: 'Abimanyu', memberType: 'silver' },
    [
      { id: 'R3X3', qty: 1 },
      { id: 'PYR', qty: 2 },
    ],
    catalog,
    ''
  );

  assert.equal(order.success, true);
  assert.equal(order.customer, 'Abimanyu');
  assert.equal(catalog[0].stock, 4);
  assert.equal(catalog[1].stock, 2);
  assert.equal(order.items.length, 2);
});
