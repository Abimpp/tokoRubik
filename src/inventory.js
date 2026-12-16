/**
 * Modul manajemen stok katalog produk TokoRubik.
 */

const LOW_STOCK_THRESHOLD = 5;

/**
 * Mencari produk di dalam katalog berdasarkan ID.
 * @param {Array<{id: string, name: string, price: number, stock: number}>} catalog - Daftar produk katalog
 * @param {string} productId - ID produk yang dicari
 * @returns {{id: string, name: string, price: number, stock: number}|null} Objek produk atau null jika tidak ditemukan
 */
function findProductById(catalog, productId) {
  return catalog.find((item) => item.id === productId) ?? null;
}

/**
 * Memperbarui stok produk rubik berdasarkan aksi ('add', 'reduce', atau 'set').
 * @param {Array<{id: string, name: string, price: number, stock: number}>} catalog - Daftar produk katalog
 * @param {string} productId - ID produk target
 * @param {number} quantity - Jumlah perubahan stok (> 0)
 * @param {'add'|'reduce'|'set'} actionType - Jenis operasi stok
 * @returns {{success: boolean, message: string, item: object|null}} Hasil operasi pembaruan stok
 */
function updateInventoryStock(catalog, productId, quantity, actionType) {
  if (!Array.isArray(catalog)) {
    return { success: false, message: 'Data katalog tidak valid', item: null };
  }
  if (quantity <= 0) {
    return { success: false, message: 'Jumlah harus lebih dari 0', item: null };
  }

  const product = findProductById(catalog, productId);
  if (!product) {
    return { success: false, message: 'Produk rubik tidak ditemukan', item: null };
  }

  if (actionType === 'add') {
    product.stock += quantity;
    return { success: true, message: 'Stok berhasil ditambahkan', item: product };
  }

  if (actionType === 'reduce') {
    if (product.stock < quantity) {
      return { success: false, message: 'Stok tidak mencukupi', item: product };
    }
    product.stock -= quantity;
    return { success: true, message: 'Stok berhasil dikurangi', item: product };
  }

  if (actionType === 'set') {
    product.stock = quantity;
    return { success: true, message: 'Stok berhasil diatur ulang', item: product };
  }

  return { success: false, message: 'Tipe aksi tidak dikenali', item: null };
}

/**
 * Mengembalikan status ketersediaan stok produk.
 * @param {Array<{id: string, stock: number}>} catalog - Daftar produk katalog
 * @param {string} productId - ID produk yang diperiksa
 * @returns {'OUT_OF_STOCK'|'LOW_STOCK'|'IN_STOCK'|'NOT_FOUND'} Status ketersediaan stok
 */
function getStockStatus(catalog, productId) {
  const product = findProductById(catalog, productId);
  if (!product) {
    return 'NOT_FOUND';
  }
  if (product.stock === 0) {
    return 'OUT_OF_STOCK';
  }
  if (product.stock <= LOW_STOCK_THRESHOLD) {
    return 'LOW_STOCK';
  }
  return 'IN_STOCK';
}

module.exports = {
  findProductById,
  updateInventoryStock,
  getStockStatus,
};
