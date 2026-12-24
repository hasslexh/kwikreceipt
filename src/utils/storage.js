const KEYS = {
  RECORDS: 'kwikreceipt_records_v1',
  SETTINGS: 'kwikreceipt_settings_v1',
  COUNTER: 'kwikreceipt_counter_v1',
};

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const DEFAULT_SETTINGS = {
  businessName: 'Lagos Craft Store',
  businessPhone: '+234 803 555 0192',
  businessAddress: 'Victoria Island, Lagos',
  defaultCurrency: 'NGN',
  defaultPaymentInfo: 'GTBank: 0123456789 (Lagos Craft Store)\nPaystack Link: paystack.com/pay/lagoscraft',
  logoDataUrl: '',
  language: 'en',
  isPro: false,
};

export const SEED_RECORDS = [
  {
    id: 'demo-1',
    type: 'receipt',
    number: 'RCP-0001',
    issueDate: today(),
    dueDate: today(),
    currency: 'NGN',
    customerName: 'Amaka Nwosu',
    customerPhone: '+2348091234567',
    items: [
      { name: 'Leather Tote Bag (Black)', qty: 2, price: 28000 },
      { name: 'Express Island Delivery', qty: 1, price: 4500 },
    ],
    discount: 500,
    taxRate: 0,
    status: 'paid',
    paymentNote: 'Paid via Bank Transfer — Ref #GTB90821',
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'demo-2',
    type: 'invoice',
    number: 'INV-0002',
    issueDate: today(),
    dueDate: addDays(5),
    currency: 'NGN',
    customerName: 'Tunde Balogun',
    customerPhone: '+2348029876543',
    items: [
      { name: 'Wholesale Sneakers (Pack of 5)', qty: 1, price: 115000 },
    ],
    discount: 0,
    taxRate: 0,
    status: 'pending',
    paymentNote: 'GTBank: 0123456789 (Lagos Craft Store)',
    createdAt: Date.now() - 3600000 * 5,
  },
  {
    id: 'demo-3',
    type: 'invoice',
    number: 'INV-0003',
    issueDate: addDays(-10),
    dueDate: addDays(-3),
    currency: 'KES',
    customerName: 'Grace Wanjiku',
    customerPhone: '+254712345678',
    items: [
      { name: 'Social Media Design Package', qty: 1, price: 8500 },
    ],
    discount: 0,
    taxRate: 0,
    status: 'overdue',
    paymentNote: 'M-Pesa Paybill: 400200 • Acc: GRACE',
    createdAt: Date.now() - 86400000 * 10,
  },
];

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadRecords() {
  try {
    const raw = localStorage.getItem(KEYS.RECORDS);
    if (!raw) {
      localStorage.setItem(KEYS.RECORDS, JSON.stringify(SEED_RECORDS));
      localStorage.setItem(KEYS.COUNTER, '4');
      return SEED_RECORDS;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveRecords(records) {
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));
}

export function nextDocNumber(type) {
  const prefix = type === 'receipt' ? 'RCP' : 'INV';
  const current = parseInt(localStorage.getItem(KEYS.COUNTER) || '1', 10);
  return `${prefix}-${String(current).padStart(4, '0')}`;
}

export function incrementDocCounter() {
  const current = parseInt(localStorage.getItem(KEYS.COUNTER) || '1', 10);
  localStorage.setItem(KEYS.COUNTER, String(current + 1));
}
