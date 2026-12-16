# TokoRubik — Mini Project Manajemen Penjualan Kubus Rubik

Mini project Node.js untuk pengelolaan katalog stok rubik, perhitungan harga & diskon, serta pemrosesan checkout pesanan. Proyek ini dibuat sebagai objek **Self-Review & Refactoring** pada mata kuliah **Standarisasi Coding (Pertemuan 14)**.

## Struktur Folder
- `src/pricing.js` — Perhitungan harga, diskon member/kupon, pajak, dan ongkos kirim.
- `src/inventory.js` — Pengelolaan stok produk rubik (tambah, kurangi, cek ketersediaan).
- `src/checkout.js` — Pemrosesan pesanan, validasi keranjang, dan pembuatan ringkasan transaksi.
- `tests/tokoRubik.test.js` — Unit test menggunakan `node:test`.

## Cara Menjalankan
```bash
npm test
npx eslint src
npx prettier --check src
```
