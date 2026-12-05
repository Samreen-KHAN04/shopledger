const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function makeProduct(stock, reserved) {
  return {
    id: 7,
    sku: 'TEA-007',
    name: 'Test Tea',
    price: 100,
    stock: stock,
    reserved: reserved
  };
}

function makePendingOrderDb() {
  const product = makeProduct(5, 2);
  const item = {
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: '0902',
    price: product.price,
    qty: 1
  };
  return {
    products: [product],
    orders: [{
      id: 1001,
      date: '15/03/2022',
      customer: 'Walk-in',
      customerId: null,
      paymentMode: 'cash',
      status: 'pending',
      items: [item],
      total: 100
    }]
  };
}

test('inventory.check allows qty 1 when sellable stock is 1', function () {
  const product = makeProduct(1, 0);
  assert.equal(inventory.getSellableStock(product), 1);
  assert.deepEqual(inventory.check([product], [{ id: 7, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty 2 when sellable stock is 1', function () {
  const product = makeProduct(1, 0);
  assert.deepEqual(inventory.check([product], [{ id: 7, qty: 2 }]), {
    ok: false,
    msg: 'Test Tea is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: inventory.check accepts qty 0 when sellable stock is 1', function () {
  const product = makeProduct(1, 0);
  assert.deepEqual(inventory.check([product], [{ id: 7, qty: 0 }]), { ok: true });
});

test('inventory.check allows the one sellable unit when stock is 4 and reserved is 3', function () {
  const product = makeProduct(4, 3);
  assert.equal(inventory.getSellableStock(product), 1);
  assert.deepEqual(inventory.check([product], [{ id: 7, qty: 1 }]), { ok: true });
});

test('reserve then cancel of a pending route-shaped order restores stock', function () {
  const db = makePendingOrderDb();
  const item = db.orders[0].items;
  const before = { stock: db.products[0].stock, reserved: db.products[0].reserved };

  inventory.reserve(db.products, item);
  const afterReserve = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  const result = orders.cancel(db, 1001, 'test cancellation');
  const afterCancel = { stock: db.products[0].stock, reserved: db.products[0].reserved };

  assert.deepEqual(before, { stock: 5, reserved: 2 });
  assert.deepEqual(afterReserve, { stock: 4, reserved: 2 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 5, reserved: 2 });
});

test('CURRENT BEHAVIOUR: cancelling the same order twice is rejected without another stock change', function () {
  const db = makePendingOrderDb();
  inventory.reserve(db.products, db.orders[0].items);
  orders.cancel(db, 1001, 'first cancellation');

  const beforeSecondCancel = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  const result = orders.cancel(db, 1001, 'second cancellation');

  assert.deepEqual(result, { ok: false, error: 'Order #1001 is already cancelled' });
  assert.deepEqual(
    { stock: db.products[0].stock, reserved: db.products[0].reserved },
    beforeSecondCancel
  );
});

test('EXPECTED BEHAVIOUR: inventory.check allows exactly the remaining sellable quantity, but not more', function () {
  const product = makeProduct(4, 3);
  assert.equal(inventory.getSellableStock(product), 1);
  assert.deepEqual(inventory.check([product], [{ id: 7, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check([product], [{ id: 7, qty: 2 }]), {
    ok: false,
    msg: 'Test Tea is out of stock (1 sellable available)'
  });
});

test('EXPECTED BEHAVIOUR: inventory.check totals repeated line items for the same product', function () {
  const product = makeProduct(3, 1);
  const exactlySellable = [{ id: 7, qty: 1 }, { id: 7, qty: 1 }];
  const aboveSellable = [{ id: 7, qty: 2 }, { id: 7, qty: 1 }];

  assert.deepEqual(inventory.check([product], exactlySellable), { ok: true });
  assert.deepEqual(inventory.check([product], aboveSellable), {
    ok: false,
    msg: 'Test Tea is out of stock (2 sellable available)'
  });
});

test('EXPECTED BEHAVIOUR: cancelling a pending order restores stock exactly once', function () {
  const db = makePendingOrderDb();
  const item = db.orders[0].items;
  inventory.reserve(db.products, item);
  assert.deepEqual(
    { stock: db.products[0].stock, reserved: db.products[0].reserved },
    { stock: 4, reserved: 2 }
  );

  const firstCancel = orders.cancel(db, 1001, 'test cancellation');
  assert.equal(firstCancel.ok, true);
  assert.deepEqual(
    { stock: db.products[0].stock, reserved: db.products[0].reserved },
    { stock: 5, reserved: 2 }
  );

  const secondCancel = orders.cancel(db, 1001, 'duplicate test cancellation');
  assert.deepEqual(secondCancel, { ok: false, error: 'Order #1001 is already cancelled' });
  assert.deepEqual(
    { stock: db.products[0].stock, reserved: db.products[0].reserved },
    { stock: 5, reserved: 2 }
  );
});
