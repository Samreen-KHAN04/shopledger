const test = require('node:test');
const assert = require('node:assert/strict');

const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function makeOrdersDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' },
      { id: 4, date: '18/02/2022' }
    ]
  };
}

function makeLedgerDb() {
  return {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 1,
      name: 'Sample Customer',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('orders.list sorts mixed DD/MM/YYYY dates by real date, newest first', function () {
  const result = orders.list(makeOrdersDb());
  assert.deepEqual(result.map(function (order) { return order.id; }), [1, 4, 2, 3]);
});

test('orders.list from date-picker YYYY-MM-DD filter uses real date boundaries', function () {
  const result = orders.list(makeOrdersDb(), { from: '2022-02-01' });
  assert.deepEqual(result.map(function (order) { return order.id; }), [1, 4]);
});

test('orders.list to date-picker YYYY-MM-DD filter uses real date boundaries', function () {
  const result = orders.list(makeOrdersDb(), { to: '2022-02-28' });
  assert.deepEqual(result.map(function (order) { return order.id; }), [4, 2, 3]);
});

test('orders.list combined date-picker range returns dates within the range', function () {
  const result = orders.list(makeOrdersDb(), {
    from: '2022-02-01',
    to: '2022-02-28'
  });
  assert.deepEqual(result.map(function (order) { return order.id; }), [4]);
});

test('dates.normalizeDateKey returns sortable keys for picker and stored dates', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('ledger.recordSettlement treats a numeric amount as a number', function () {
  const db = makeLedgerDb();
  const result = ledger.recordSettlement(db, 1, 500, 'cash', 'cash payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('ledger.recordSettlement treats a JSON numeric string as a numeric settlement', function () {
  const db = makeLedgerDb();
  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'JSON string amount');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.customer.totalSettled, 'number');
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement rejects zero without changing the customer', function () {
  const db = makeLedgerDb();
  const result = ledger.recordSettlement(db, 1, 0);

  assert.deepEqual(result, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement rejects a negative amount without changing the customer', function () {
  const db = makeLedgerDb();
  const result = ledger.recordSettlement(db, 1, -500);

  assert.deepEqual(result, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
});

test('ledger.recordSettlement rejects a non-numeric amount without mutating the ledger', function () {
  const db = makeLedgerDb();
  const result = ledger.recordSettlement(db, 1, 'not-a-number');

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
  assert.equal(db.nextSettlementId, 501);
});
