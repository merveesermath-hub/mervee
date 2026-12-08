"use strict";
/* 03 Geometri: dilim şekli, yaylar, daire ve dikdörtgen yerleşimi.
   Kırmızı dilimler (çevrenin üst yarısı) çift yuvalara ▲, mavi dilimler (alt yarı) tek yuvalara ▼. */
var R0 = 70, CX = 180, CY = 72, BASE = 248;
var FILL = ["#e8791e", "#ffd24a"];
var ARC = [
  { c: "#d62828", dash: "0.3 0.2", cap: "butt", name: "kırmızı çizgili" },
  { c: "#1d4ed8", dash: "0.001 0.25", cap: "round", name: "mavi noktalı" }
];

function geo(n) {
  var th = 2 * Math.PI / n, rs = R0 * Math.sin(th / 2), rc = R0 * Math.cos(th / 2);
  return { rs: rs, rc: rc, x0: CX - (n + 1) * rs / 2 + rs };
}
function wedgeD(n) {
  var g = geo(n);
  return "M0 0L" + (-g.rs) + " " + (-g.rc) + "A" + R0 + " " + R0 + " 0 0 1 " + g.rs + " " + (-g.rc) + "Z";
}
function arcD(n) {
  var g = geo(n);
  return "M" + (-g.rs) + " " + (-g.rc) + "A" + R0 + " " + R0 + " 0 0 1 " + g.rs + " " + (-g.rc);
}
/* 0 = kırmızı (üst yarı, ▲), 1 = mavi (alt yarı, ▼) */
function kindOf(i, n) { return i < n / 2 ? 0 : 1; }
function slotOf(i, n) { return i < n / 2 ? 2 * i : 2 * (i - n / 2) + 1; }
function slotT(j, n) {
  var g = geo(n);
  return { x: g.x0 + j * g.rs, y: j % 2 ? BASE - g.rc : BASE, a: j % 2 ? 180 : 0 };
}
function ringA(i, n) { return (i + 0.5) * 360 / n - 90; }
function ringT(i, n) { return "translate(" + CX + " " + CY + ") rotate(" + ringA(i, n) + ")"; }
function slotStr(t) { return "translate(" + t.x + " " + t.y + ") rotate(" + t.a + ")"; }
/* l = 0 daire, l = 1 dikdörtgen */
function lerpT(i, n, l) {
  var t = slotT(slotOf(i, n), n), a0 = ringA(i, n);
  var x = CX + (t.x - CX) * l, y = CY + (t.y - CY) * l;
  return "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ") rotate(" + (a0 + (t.a - a0) * l).toFixed(2) + ")";
}
function rectBox() {
  return { x: CX - Math.PI * R0 / 2, y: BASE - R0, w: Math.PI * R0, h: R0 };
}
function rectOv(parts) {
  var b = rectBox();
  return '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h +
    '" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 4" pointer-events="none"/>' + parts;
}
