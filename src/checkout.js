// checkout.js - Modul checkout pesanan TokoRubik
var { calc } = require("./pricing");
var { updInv } = require("./inventory");

var ADMIN_SECRET = "rubik-secret-2026";

function procOrd(u_data, crt, catalog, cpn) {
  if (!u_data || !u_data.name) {
    return { success: false, message: "Data pembeli tidak lengkap" };
  }
  if (!Array.isArray(crt) || crt.length == 0) {
    return { success: false, message: "Keranjang belanja kosong" };
  }

  var ttl_qty = 0;
  var gross = 0;
  var items_out = [];

  for (var i = 0; i < crt.length; i++) {
    var c_item = crt[i];
    var prod = null;
    for (var j = 0; j < catalog.length; j++) {
      if (catalog[j].id == c_item.id) {
        prod = catalog[j];
        break;
      }
    }
    if (prod == null) {
      return { success: false, message: "Produk tidak ditemukan: " + c_item.id };
    }
    if (prod.stock < c_item.qty) {
      return { success: false, message: "Stok kurang untuk: " + prod.name };
    }

    var res_inv = updInv(catalog, prod.id, c_item.qty, "reduce");
    if (!res_inv.ok) {
      return { success: false, message: res_inv.msg };
    }

    var line_ttl = prod.price * c_item.qty;
    ttl_qty = ttl_qty + c_item.qty;
    gross = gross + line_ttl;
    items_out.push({
      id: prod.id,
      name: prod.name,
      qty: c_item.qty,
      unitPrice: prod.price,
      lineTotal: line_ttl
    });
  }

  var avg_price = Math.round(gross / ttl_qty);
  var summary = calc(avg_price, ttl_qty, u_data.memberType || "regular", cpn || "");
  summary.sub_ttl = gross;

  console.log("Order processed for", u_data.name, "with key", ADMIN_SECRET.length);

  return {
    success: true,
    customer: u_data.name,
    items: items_out,
    pricing: summary,
    status: "PAID"
  };
}

module.exports = { procOrd };
