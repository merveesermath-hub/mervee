"use strict";
/* 08 Ayşe Teyze: yufka n kişiye eşit bölünür, dilimler tabaklara sürüklenerek ya da dokunarak dağıtılır. */
var PR = 56, px = null;

function pLay(n) {
  var cols = n <= 8 ? 4 : n <= 12 ? 6 : 8, rows = Math.ceil(n / cols);
  var pr = n <= 8 ? 26 : n <= 12 ? 21 : 17, w = 360 / cols, h = rows === 1 ? 60 : 52, out = [], i;
  for (i = 0; i < n; i++) {
    out.push({ x: w * (i % cols + .5), y: 36 + h * Math.floor(i / cols), r: pr });
  }
  return out;
}
function pWedge(n) {
  var th = 2 * Math.PI / n, rs = PR * Math.sin(th / 2), rc = PR * Math.cos(th / 2);
  return "M0 0L" + (-rs) + " " + (-rc) + "A" + PR + " " + PR + " 0 0 1 " + rs + " " + (-rc) + "Z";
}
function pRing(i, n) { return "translate(180 232) rotate(" + ((i + .5) * 360 / n - 90) + ")"; }

function platesSVG(t) {
  var L = pLay(t.n), h = "", i, d = pWedge(t.n);
  h += '<svg id="pls" viewBox="0 0 360 300" role="group" aria-label="' + t.n + ' tabak ve ' + t.n + ' dilim">' +
    '<rect x="0" y="0" width="360" height="300" rx="16" fill="#9a5f2e"/><g id="pt">';
  L.forEach(function (c, j) {
    h += '<g class="pl" data-j="' + j + '" tabindex="-1" role="button" aria-label="Tabak ' + (j + 1) + '">' +
      '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + c.r + '" fill="#fff4d9" stroke="#c9893a" ' +
      'stroke-width="3" stroke-dasharray="5 4"/>' +
      (NEWIMG.tabak ? '<image href="assets/tabak_bos.webp" x="' + (c.x - c.r) +
      '" y="' + (c.y - c.r) + '" width="' + 2 * c.r + '" height="' + 2 * c.r +
      '" onerror="this.remove()"/>' : "") + "</g>";
  });
  h += '</g><g id="pw">';
  for (i = 0; i < t.n; i++) {
    h += '<g class="w" data-i="' + i + '" tabindex="0" role="button" aria-label="Dilim ' + (i + 1) +
      '" transform="' + pRing(i, t.n) + '"><path d="' + d + '" fill="' + "#f3d58a" +
      '" stroke="#5a2e12" stroke-width="1.2"/></g>';
  }
  return h + "</g></svg>";
}

function platesInit(t) {
  var svg = $("#pls"), els = $$("#pw .w"), pl = $$("#pt .pl"), L = pLay(t.n), sel = -1, put = 0, full = {};
  function ring(i) { els[i].setAttribute("transform", pRing(i, t.n)); }
  function setSel(i) {
    if (sel >= 0) els[sel].classList.remove("sel");
    sel = i;
    if (i >= 0) els[i].classList.add("sel");
    pl.forEach(function (p, j) { p.setAttribute("tabindex", i >= 0 && !full[j] ? "0" : "-1"); });
  }
  function place(i, j) {
    var c = L[j], k = c.r * 1.7 / PR;
    setSel(-1); full[j] = 1; put++; S.ok();
    els[i].setAttribute("transform", "translate(" + c.x + " " + (c.y + c.r * .85) + ") scale(" + k + ")");
    els[i].style.pointerEvents = "none"; els[i].removeAttribute("tabindex"); els[i].removeAttribute("role");
    pl[j].removeAttribute("tabindex"); pl[j].classList.add("full");
    var fb = fbEl(); fb.className = "fb"; fb.textContent = put + " / " + t.n + " tabak doldu.";
    if (put === t.n) {
      S.win(); fb.className = "fb ok"; fb.textContent = "Her tabağa eşit bir pay düştü!"; sparkle(fb);
      setMerve("mutlu");
      if (NEWIMG.tabak) {
        later(function () {
          $$("#pt image").forEach(function (m) { m.setAttribute("href", "assets/tabak_yufkali.webp"); });
          $$("#pw .w").forEach(function (w) { w.style.opacity = 0; });
        }, 600);
      }
      later(function () { st.pd = true; render(); }, 1700);
    }
  }
  function slotAt(p, only) {
    var best = -1, bd = 1e9, j, dd;
    for (j = 0; j < L.length; j++) {
      if (full[j]) continue;
      dd = Math.hypot(p.x - L[j].x, p.y - L[j].y);
      if (dd < L[j].r + 14 && dd < bd) { bd = dd; best = j; }
    }
    return best;
  }
  els.forEach(function (g, i) {
    var sx = 0, sy = 0;
    function mv(p) { g.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(0)"); }
    drag(g, svg, function (p) { sx = p.x; sy = p.y; $("#pw").appendChild(g); mv(p); }, mv,
      function (p, cancel) {
        ring(i);
        if (cancel) return;
        if (Math.hypot(p.x - sx, p.y - sy) < 6) { S.tik(); setSel(sel === i ? -1 : i); return; }
        var j = slotAt(p);
        if (j >= 0) place(i, j);
        else { S.no(); var fb = fbEl(); fb.className = "fb no"; fb.textContent = "Dilimi bir tabağın üstüne bırak."; }
      });
    g.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); S.tik(); setSel(sel === i ? -1 : i);
      var f = pl.filter(function (p, j) { return !full[j]; })[0];
      if (sel >= 0 && f) f.focus();
    });
  });
  pl.forEach(function (p, j) {
    function tap() {
      if (full[j]) return;
      if (sel < 0) {
        S.no(); var fb = fbEl(); fb.className = "fb no"; fb.textContent = "Önce bir dilime dokun.";
        return;
      }
      place(sel, j);
    }
    p.addEventListener("click", tap);
    p.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); }
    });
  });
}
