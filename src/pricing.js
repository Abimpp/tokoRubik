// pricing.js - Modul perhitungan harga TokoRubik

function calc(p, q, m_type, c_code) {
  if (p <= 0 || q <= 0) {
    console.log("invalid price or qty")
    return { sub_ttl: 0, disc: 0, tax: 0, ship: 0, total: 0 };
  }

  var sub_ttl = p * q;
  var disc = 0;

  if (m_type == "gold") {
    disc = sub_ttl * 0.15;
  } else if (m_type == "silver") {
    disc = sub_ttl * 0.1;
  } else if (m_type == "bronze") {
    disc = sub_ttl * 0.05;
  }

  if (c_code == "RUBIK20") {
    disc = disc + sub_ttl * 0.2;
  } else if (c_code == "SPEED10") {
    disc = disc + sub_ttl * 0.1;
  }

  if (disc > sub_ttl * 0.5) {
    disc = sub_ttl * 0.5;
  }

  var after_disc = sub_ttl - disc;
  var tax = Math.round(after_disc * 0.11);

  var ship = 15000;
  if (after_disc >= 250000) {
    ship = 0;
  } else if (after_disc >= 100000) {
    ship = 8000;
  }

  var total = Math.round(after_disc + tax + ship);
  console.log("total calculated:", total);

  if (total < 0) {
    total = 0;
  }

  return {
    sub_ttl: sub_ttl,
    disc: Math.round(disc),
    tax: tax,
    ship: ship,
    total: total
  };
}

module.exports = { calc };
