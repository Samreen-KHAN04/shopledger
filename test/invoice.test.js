const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 'rice', name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', price: 300, qty: 2, hsn: '1006', gstRate: 5 },
      { id: 'spice', name: 'Spices', price: 250, qty: 1, hsn: '0904', gstRate: 12 }
    ]
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', price: 800, qty: 2, hsn: '1006', gstRate: 5 },
      { id: 'spice', name: 'Spices', price: 640, qty: 1, hsn: '0904', gstRate: 12 }
    ]
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 'tea', name: 'Tea', price: 250, qty: 2, hsn: '0902', gstRate: 18 },
      { id: 'coffee', name: 'Coffee', price: 300, qty: 1, hsn: '0901', gstRate: 18 }
    ]
  }
];

orders.forEach(function (order) {
  test('CURRENT BEHAVIOUR: invoice figures for order #' + order.id, function () {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    const invoiceExpected = {
      1001: { subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434 },
      1002: { subtotal: 850, discount: 85, tax: 54, cgst: 27, sgst: 27, total: 819 },
      1004: { subtotal: 2240, discount: 150, tax: 146.3, cgst: 73.15, sgst: 73.15, total: 2236.3 },
      1008: { subtotal: 800, discount: 0, tax: 144, cgst: 72, sgst: 72, total: 944 }
    }[order.id];
    const checkoutExpected = {
      1001: { subtotal: 400, discount: 0, taxable: 400, tax: 34, cgst: 17, sgst: 17, total: 434 },
      1002: { subtotal: 850, discount: 85, taxable: 765, tax: 54, cgst: 27, sgst: 27, total: 819 },
      1004: { subtotal: 2240, discount: 150, taxable: 2090, tax: 146.3, cgst: 73.15, sgst: 73.15, total: 2236.3 },
      1008: { subtotal: 800, discount: 0, taxable: 800, tax: 144, cgst: 72, sgst: 72, total: 944 }
    }[order.id];

    assert.deepEqual(
      Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(function (key) {
        return [key, invoiceFigures[key]];
      })),
      invoiceExpected
    );
    assert.deepEqual(
      Object.fromEntries(['subtotal', 'discount', 'taxable', 'tax', 'cgst', 'sgst', 'total'].map(function (key) {
        return [key, checkoutFigures[key]];
      })),
      checkoutExpected
    );
  });
});

orders.forEach(function (order) {
  test('invoice matches checkout billing for order #' + order.id, function () {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(function (key) {
        return [key, invoiceFigures[key]];
      })),
      Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(function (key) {
        return [key, checkoutFigures[key]];
      }))
    );
    assert.deepEqual(invoiceFigures.rows.map(function (row) { return row.lineTax; }),
      checkoutFigures.lines.map(function (line) { return line.tax; }));
  });
});
