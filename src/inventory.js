// inventory.js - Modul manajemen stok TokoRubik

function updInv(lst, id, qty, act_type) {
  if (!Array.isArray(lst)) {
    console.log("list invalid")
    return { ok: false, msg: "Data katalog tidak valid", item: null };
  }

  if (qty <= 0) {
    console.log("qty invalid")
    return { ok: false, msg: "Jumlah harus lebih dari 0", item: null };
  }

  var f_item = null;
  for (var i = 0; i < lst.length; i++) {
    if (lst[i].id == id) {
      f_item = lst[i];
      break;
    }
  }

  if (f_item == null) {
    return { ok: false, msg: "Produk rubik tidak ditemukan", item: null };
  }

  if (act_type == "add") {
    f_item.stock = f_item.stock + qty;
    console.log("stock added:", f_item.name, f_item.stock);
    return { ok: true, msg: "Stok berhasil ditambahkan", item: f_item };
  } else if (act_type == "reduce") {
    if (f_item.stock >= qty) {
      f_item.stock = f_item.stock - qty;
      console.log("stock reduced:", f_item.name, f_item.stock);
      return { ok: true, msg: "Stok berhasil dikurangi", item: f_item };
    } else {
      return { ok: false, msg: "Stok tidak mencukupi", item: f_item };
    }
  } else if (act_type == "set") {
    f_item.stock = qty;
    return { ok: true, msg: "Stok berhasil diatur ulang", item: f_item };
  } else {
    return { ok: false, msg: "Tipe aksi tidak dikenali", item: null };
  }
}

function getStockStatus(lst, id) {
  for (var i = 0; i < lst.length; i++) {
    if (lst[i].id == id) {
      if (lst[i].stock == 0) return "OUT_OF_STOCK";
      if (lst[i].stock <= 5) return "LOW_STOCK";
      return "IN_STOCK";
    }
  }
  return "NOT_FOUND";
}

module.exports = { updInv, getStockStatus };
