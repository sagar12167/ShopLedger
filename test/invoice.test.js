const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, price, qty, hsn, gstRate) {
  return { id, name, sku: `SKU-${id}`, price, qty, hsn, gstRate };
}

const cases = [
  {
    id: 1001, coupon: '',
    items: [line(8, 'Tea', 140, 2, '0902', 18), line(2, 'Dal', 165, 2, '0713', 5)],
    invoiceExpected: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9, rates: [18, 5], lineTaxes: [50.4, 16.5] },
    pricingExpected: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  },
  {
    id: 1002, coupon: 'SAVE10',
    items: [line(1, 'Rice', 640, 1, '1006', 5), line(4, 'Sunflower oil', 190, 2, '1512', 5)],
    invoiceExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5], lineTaxes: [28.8, 17.1] },
    pricingExpected: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    id: 1004, coupon: 'SAVE10',
    items: [line(5, 'Groundnut oil', 1120, 2, '1508', 5)],
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5], lineTaxes: [104.5] },
    pricingExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    id: 1008, coupon: '',
    items: [line(8, 'Tea', 140, 1, '0902', 18), line(12, 'Sherbet', 180, 2, '2106', 18)],
    invoiceExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18, 18], lineTaxes: [25.2, 64.8] },
    pricingExpected: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

for (const sample of cases) {
  test(`CURRENT BEHAVIOUR: invoice figures for order #${sample.id} (${sample.coupon || 'no coupon'})`, () => {
    const order = { id: sample.id, coupon: sample.coupon, items: sample.items };
    const actualInvoice = invoice.computeInvoiceFigures(order);
    const actualPricing = pricing.computeTotals(sample.items, sample.coupon);

    assert.deepEqual({
      subtotal: actualInvoice.subtotal,
      discount: actualInvoice.discount,
      tax: actualInvoice.tax,
      cgst: actualInvoice.cgst,
      sgst: actualInvoice.sgst,
      total: actualInvoice.total,
      rates: actualInvoice.rows.map(row => row.gstPercent),
      lineTaxes: actualInvoice.rows.map(row => row.lineTax)
    }, sample.invoiceExpected);

    assert.deepEqual({
      subtotal: actualPricing.subtotal,
      discount: actualPricing.discount,
      tax: actualPricing.tax,
      total: actualPricing.total
    }, sample.pricingExpected);
  });
}

test('invoice matches checkout totals, HSN slabs, and capped discounts', () => {
  for (const sample of cases) {
    const actualInvoice = invoice.computeInvoiceFigures({ coupon: sample.coupon, items: sample.items });
    const checkout = pricing.computeTotals(sample.items, sample.coupon);

    assert.deepEqual({
      subtotal: actualInvoice.subtotal,
      discount: actualInvoice.discount,
      tax: actualInvoice.tax,
      total: actualInvoice.total,
      cgst: actualInvoice.cgst,
      sgst: actualInvoice.sgst,
      rates: actualInvoice.rows.map(row => row.gstPercent),
      lineTaxes: actualInvoice.rows.map(row => row.lineTax)
    }, {
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      tax: checkout.tax,
      total: checkout.total,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      rates: checkout.lines.map(line => line.gstPercent),
      lineTaxes: checkout.lines.map(line => line.tax)
    }, `order #${sample.id}`);
  }
});
