/**
 * Modul perhitungan harga, diskon, pajak, dan ongkos kirim TokoRubik.
 */

const MEMBER_DISCOUNT_RATES = {
  gold: 0.15,
  silver: 0.1,
  bronze: 0.05,
};

const COUPON_DISCOUNT_RATES = {
  RUBIK20: 0.2,
  SPEED10: 0.1,
};

const MAX_DISCOUNT_RATIO = 0.5;
const TAX_RATE_PPN = 0.11;
const FREE_SHIPPING_THRESHOLD = 250000;
const REDUCED_SHIPPING_THRESHOLD = 100000;
const REDUCED_SHIPPING_FEE = 8000;
const STANDARD_SHIPPING_FEE = 15000;

/**
 * Menghitung total diskon dari keanggotaan dan kupon dengan batas maksimal 50%.
 * @param {number} subtotal - Total harga sebelum diskon
 * @param {string} memberType - Tipe member ('gold' | 'silver' | 'bronze' | 'regular')
 * @param {string} couponCode - Kode kupon promo
 * @returns {number} Nominal diskon yang sudah dibulatkan
 */
function calculateDiscount(subtotal, memberType, couponCode) {
  const memberRate = MEMBER_DISCOUNT_RATES[memberType] ?? 0;
  const couponRate = COUPON_DISCOUNT_RATES[couponCode] ?? 0;
  const rawDiscount = subtotal * (memberRate + couponRate);
  const maxDiscount = subtotal * MAX_DISCOUNT_RATIO;

  return Math.round(Math.min(rawDiscount, maxDiscount));
}

/**
 * Menentukan biaya pengiriman berdasarkan total belanja setelah diskon.
 * @param {number} amountAfterDiscount - Total harga setelah dikurangi diskon
 * @returns {number} Biaya ongkos kirim dalam Rupiah
 */
function calculateShippingCost(amountAfterDiscount) {
  if (amountAfterDiscount >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  if (amountAfterDiscount >= REDUCED_SHIPPING_THRESHOLD) {
    return REDUCED_SHIPPING_FEE;
  }
  return STANDARD_SHIPPING_FEE;
}

/**
 * Menghitung rincian harga pesanan TokoRubik.
 * @param {number} unitPrice - Harga satuan produk (> 0)
 * @param {number} quantity - Jumlah unit yang dibeli (> 0)
 * @param {string} [memberType='regular'] - Tipe keanggotaan pembeli
 * @param {string} [couponCode=''] - Kode kupon opsional
 * @returns {{subtotal: number, discount: number, tax: number, shipping: number, total: number}} Ringkasan biaya pesanan
 */
function calculateOrderPricing(unitPrice, quantity, memberType = 'regular', couponCode = '') {
  if (unitPrice <= 0 || quantity <= 0) {
    return { subtotal: 0, discount: 0, tax: 0, shipping: 0, total: 0 };
  }

  const subtotal = unitPrice * quantity;
  const discount = calculateDiscount(subtotal, memberType, couponCode);
  const amountAfterDiscount = subtotal - discount;
  const tax = Math.round(amountAfterDiscount * TAX_RATE_PPN);
  const shipping = calculateShippingCost(amountAfterDiscount);
  const total = Math.max(0, Math.round(amountAfterDiscount + tax + shipping));

  return {
    subtotal,
    discount,
    tax,
    shipping,
    total,
  };
}

module.exports = {
  calculateOrderPricing,
  calculateDiscount,
  calculateShippingCost,
};
