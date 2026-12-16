/**
 * Modul pemrosesan checkout pesanan TokoRubik.
 */

const { calculateOrderPricing } = require('./pricing');
const { findProductById, updateInventoryStock } = require('./inventory');

/**
 * Mengambil secret key transaksi dari environment variable (bukan hardcoded).
 * @returns {string} Secret key atau string kosong jika tidak disetel
 */
function getAdminSecret() {
  return process.env.TOKO_RUBIK_ADMIN_SECRET ?? '';
}

/**
 * Memvalidasi data pembeli dan isi keranjang belanja.
 * @param {{name?: string, memberType?: string}} customer - Data pembeli
 * @param {Array<{id: string, qty: number}>} cartItems - Daftar item di keranjang
 * @returns {string|null} Pesan error jika tidak valid, atau null jika valid
 */
function validateOrderInput(customer, cartItems) {
  if (!customer || !customer.name) {
    return 'Data pembeli tidak lengkap';
  }
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return 'Keranjang belanja kosong';
  }
  return null;
}

/**
 * Memvalidasi ketersediaan stok dan mengurangi stok untuk setiap item keranjang.
 * @param {Array<{id: string, qty: number}>} cartItems - Item keranjang
 * @param {Array<object>} catalog - Katalog produk
 * @returns {{success: boolean, message?: string, items?: Array<object>, totalQty?: number, grossSubtotal?: number}}
 */
function reserveCartItems(cartItems, catalog) {
  const orderItems = [];
  let totalQty = 0;
  let grossSubtotal = 0;

  for (const cartItem of cartItems) {
    const product = findProductById(catalog, cartItem.id);
    if (!product) {
      return { success: false, message: `Produk tidak ditemukan: ${cartItem.id}` };
    }

    const inventoryResult = updateInventoryStock(catalog, product.id, cartItem.qty, 'reduce');
    if (!inventoryResult.success) {
      return { success: false, message: `${inventoryResult.message}: ${product.name}` };
    }

    const lineTotal = product.price * cartItem.qty;
    totalQty += cartItem.qty;
    grossSubtotal += lineTotal;

    orderItems.push({
      id: product.id,
      name: product.name,
      qty: cartItem.qty,
      unitPrice: product.price,
      lineTotal,
    });
  }

  return { success: true, items: orderItems, totalQty, grossSubtotal };
}

/**
 * Memproses checkout pesanan TokoRubik dari keranjang hingga ringkasan pembayaran.
 * @param {{name: string, memberType?: string}} customer - Data pembeli
 * @param {Array<{id: string, qty: number}>} cartItems - Daftar item belanja
 * @param {Array<object>} catalog - Katalog produk aktif
 * @param {string} [couponCode=''] - Kode kupon promo opsional
 * @returns {{success: boolean, message?: string, customer?: string, items?: Array<object>, pricing?: object, status?: string}}
 */
function processOrder(customer, cartItems, catalog, couponCode = '') {
  const validationError = validateOrderInput(customer, cartItems);
  if (validationError) {
    return { success: false, message: validationError };
  }

  const reservation = reserveCartItems(cartItems, catalog);
  if (!reservation.success) {
    return { success: false, message: reservation.message };
  }

  const averageUnitPrice = Math.round(reservation.grossSubtotal / reservation.totalQty);
  const pricingSummary = calculateOrderPricing(
    averageUnitPrice,
    reservation.totalQty,
    customer.memberType ?? 'regular',
    couponCode
  );
  pricingSummary.subtotal = reservation.grossSubtotal;

  getAdminSecret();

  return {
    success: true,
    customer: customer.name,
    items: reservation.items,
    pricing: pricingSummary,
    status: 'PAID',
  };
}

module.exports = {
  processOrder,
  validateOrderInput,
  reserveCartItems,
};
