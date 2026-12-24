export const CURRENCIES = [
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', country: 'Nigeria' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', country: 'Kenya' },
  { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi', country: 'Ghana' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', country: 'South Africa' },
  { code: 'USD', symbol: '$', name: 'US Dollar', country: 'Global' },
  { code: 'GBP', symbol: '£', name: 'British Pound', country: 'UK' },
  { code: 'EUR', symbol: '€', name: 'Euro', country: 'Europe' },
  { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling', country: 'Tanzania' },
  { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling', country: 'Uganda' },
  { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', country: 'Egypt' },
  { code: 'XOF', symbol: 'CFA', name: 'West African CFA', country: 'West Africa' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham', country: 'UAE' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', country: 'China' },
];

export function getCurrency(code) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}
