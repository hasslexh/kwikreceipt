import { getCurrency } from '../data/currencies';

export function calcTotals(record) {
  const subtotal = (record.items || []).reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
    0
  );
  const discount = Number(record.discount) || 0;
  const taxable = Math.max(0, subtotal - discount);
  const taxRate = Number(record.taxRate) || 0;
  const tax = (taxable * taxRate) / 100;
  const total = taxable + tax;
  return { subtotal, discount, tax, total };
}

export function formatMoney(amount, currencyCode = 'NGN') {
  const curr = getCurrency(currencyCode);
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${curr.symbol} ${formatted}`;
}

export function buildWhatsAppMessage(record, settings, t) {
  const { total } = calcTotals(record);
  const totalStr = formatMoney(total, record.currency);
  const docLabel = record.type === 'receipt' ? t.receipt : t.invoice;
  const bName = settings.businessName || 'Our Business';
  const payInfo = record.paymentNote || settings.defaultPaymentInfo || '';

  if (record.status === 'paid') {
    return t.waGreetingPaid(bName, docLabel, record.number, totalStr);
  }
  if (record.status === 'overdue') {
    return t.waGreetingOverdue(bName, docLabel, record.number, totalStr, record.dueDate, payInfo);
  }
  return t.waGreetingPending(bName, docLabel, record.number, totalStr, record.dueDate, payInfo);
}

export function buildWhatsAppUrl(phone, message) {
  const cleanPhone = (phone || '').replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}
