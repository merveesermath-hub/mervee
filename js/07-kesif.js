"use strict";
/* 07 Keşif: dilimleri diz, dilim sayısını artır, daireyi dikdörtgene çevir, alanı bul.
   200 dilim bir kez oluşturulur; sürgüde yalnızca özellikler requestAnimationFrame ile güncellenir. */
var KSTEPS = [8, 16, 32, 64, 200], KMAX = 200;
var KIND_TXT = ["kırmızı çizgili yaylı ▲ dilimin", "mavi noktalı yaylı ▼ dilimin"];
var KIND_HINT = "Dilimin yay desenine uygun izi bul.";
var kx = null;

function kMsg() {
  return ["Dilimleri alttaki izlere diz. Kırmızı çizgili yaylı ▲ dilimler yukarı, mavi noktalı " +
    "yaylı ▼ dilimler aşağı bakar.",
    "Dairenin çevresi 2 × π × yarıçap. Kırmızı yaylar çevrenin yarısı, yani π × yarıçap.",
    "Dilim sayısını artır ve şekle iyice bak.",
    "Şimdi daireyle dikdörtgen arasında gidip gel.",
    "Belirtilen kenarlara dokun.",
    "Dikdörtgenin alanı taban çarpı yükseklik. Kartlarla dairenin alanını yaz.",
    "Sırrı buldun!"][st.kn];
}
function kHint() {
  return ["Kırmızı yaylı dilimler ▲ izlere, mavi yaylı dilimler ▼ izlere gider. " +
    "Dokunarak da yerleştirebilirsin.",
    "Kırmızı yaylar dairenin üst yarısı, mavi yaylar alt yarısı. İkisi eşit.",
    "Sürgüyü sağa çek, dilimler incelir ve şekil değişir.",
    "Sürgüyü en sola çek, sonra en sağa. Hiçbir dilim eklenmiyor, atılmıyor.",
    "Dikdörtgenin üst, alt ve sol kenarına dokun.",
    "Tabanı çevrenin yarısı, yüksekliği yarıçap. Çevrenin yarısında π de var.",
    "Masalara geçmeye hazırsın!"][st.kn];
}
function kFb(txt, cls) {
  var f = $("#fb");
  if (f) { f.className = "fb " + (cls || ""); f.textContent = txt; }
}

function kBody() {
  return '<div class="two"><div class="pn"><svg id="ks" viewBox="0 0 360 275" role="img" ' +
    'aria-label="Yufka dilimleri"><rect x="0" y="0" width="360" height="275" rx="16" fill="#9a5f2e"/>' +
    '<g id="sl"></g><g id="wg"></g><g id="ov"></g></svg></div><div class="pn" id="kc"></div></div>';
}

function kWedge(i) {
  return '<g class="w" data-i="' + i + '"><path class="wp"/><path class="wa" fill="none" pathLength="1"/>' +
    (i < 16 ? '<text class="wt" text-anchor="middle">▲</text>' : "") +
    (i === 0 ? '<line class="wl" x1="0" y1="0" x2="0" y2="' + (-R0) + '" stroke="#fff" ' +
      'stroke-width="2" stroke-dasharray="3 3" pointer-events="none"/>' : "") + "</g>";
}
function kGhost(j) {
  var k = j % 2, c = ARC[k].c, dash = k ? "0.1 6" : "4 3";
  return '<g class="gs" data-j="' + j + '" transform="' + slotStr(slotT(j, 8)) + '" tabindex="-1" ' +
    'role="button" aria-label="' + (k ? "Aşağı bakan" : "Yukarı bakan") + " yuva " + (j + 1) + '">' +
    '<path d="' + wedgeD(8) + '" fill="' + FILL[k] + '" fill-opacity=".3" stroke="' + c +
    '" stroke-width="2.5" stroke-dasharray="' + dash + '" stroke-linecap="round"/>' +
    '<text y="' + (-R0 * .55) + '" text-anchor="middle" class="wt" opacity=".6">▲</text></g>';
}

/* n dilimin şekil, renk ve desenini ayarlar (yalnızca dilim sayısı değişince çağrılır). */
function kStyle(n) {
  var d = wedgeD(n), a = arcD(n), sw = n <= 8 ? 5 : n <= 16 ? 4 : n <= 32 ? 3 : n <= 64 ? 2.2 : 1.6, i, g, k, p, q, tx;
  for (i = 0; i < kx.els.length; i++) {
    g = kx.els[i];
    if (i >= n) { g.style.display = "none"; continue; }
    g.style.display = ""; k = kindOf(i, n);
    p = g.querySelector(".wp"); q = g.querySelector(".wa");
    p.setAttribute("d", d); p.setAttribute("fill", FILL[k]);
    p.setAttribute("stroke", n > 100 ? "none" : "#5a2e12");
    p.setAttribute("stroke-width", n > 32 ? .6 : 1.2);
    q.setAttribute("d", a); q.setAttribute("stroke", ARC[k].c); q.setAttribute("stroke-width", sw);
    q.setAttribute("stroke-dasharray", ARC[k].dash); q.setAttribute("stroke-linecap", ARC[k].cap);
    tx = g.querySelector(".wt");
    if (tx) {
      tx.style.display = n <= 16 ? "" : "none"; tx.setAttribute("y", -R0 * .55);
      tx.style.fontSize = (n <= 8 ? 18 : 11) + "px";
    }
  }
}
function kDraw() {
  kx.raf = 0;
  for (var i = 0; i < kx.n; i++) kx.els[i].setAttribute("transform", lerpT(i, kx.n, kx.l));
}
function kReq() { if (!kx.raf) kx.raf = requestAnimationFrame(kDraw); }
function kSetN(n, l) { kx.n = n; kx.l = l; kStyle(n); kReq(); }

function kInit() {
  var svg = $("#ks"), h = "", i;
  kx = { svg: svg, n: 8, l: 0, raf: 0, sel: -1, els: [], gh: [], tapped: {}, seen0: false, r200: false, ovOn: false };
  for (i = 0; i < 8; i++) h += kGhost(i);
  $("#sl").innerHTML = h;
  h = "";
  for (i = 0; i < KMAX; i++) h += kWedge(i);
  $("#wg").innerHTML = h;
  kx.els = $$("#wg .w"); kx.gh = $$("#sl .gs");
  kStyle(8);
  kx.els.slice(0, 8).forEach(function (g, i) {
    g.setAttribute("transform", ringT(i, 8));
    g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
    g.setAttribute("aria-label", (kindOf(i, 8) ? "Mavi noktalı ▼" : "Kırmızı çizgili ▲") + " dilim " + (i + 1));
    kDrag(g, i);
    g.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); kSelect(i, true);
    });
  });
  kx.gh.forEach(function (s, j) {
    s.addEventListener("click", function () { kSlot(j); });
    s.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kSlot(j); }
    });
  });
  kUI();
}

/* Sürükleme: dilim önce en üste alınır, işaretçi ondan SONRA yakalanır (drag içinde). */
function kDrag(g, i) {
  var kind = kindOf(i, 8), rot = kind ? 180 : 0, sx = 0, sy = 0;
  function put(p) { g.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + rot + ")"); }
  drag(g, kx.svg, function (p) {
    sx = p.x; sy = p.y; $("#wg").appendChild(g); put(p);
  }, put, function (p, cancel) {
    g.setAttribute("transform", ringT(i, 8));
    if (cancel) return;
    if (Math.hypot(p.x - sx, p.y - sy) < 6) { kSelect(i, false); return; }
    var bk = -1, bd = 50, any = -1, j, t, dd;
    for (j = 0; j < 8; j++) {
      if (st.occ[j]) continue;
      t = slotT(j, 8); dd = Math.hypot(p.x - t.x, p.y - t.y);
      if (dd < 50 && any < 0) any = j;
      if (j % 2 === kind && dd < bd) { bd = dd; bk = j; }
    }
    if (bk >= 0) kPlace(i, bk);
    else {
      S.no();
      kFb(any >= 0 ? "Bu iz " + KIND_TXT[1 - kind] + " yeri. " + KIND_HINT :
        "Dilimi yay desenine uygun ize bırak.", "no");
    }
  });
}
function kDeselect() {
  if (kx.sel >= 0) kx.els[kx.sel].classList.remove("sel");
  kx.sel = -1;
  kx.gh.forEach(function (s) { s.setAttribute("tabindex", "-1"); s.classList.remove("tgt"); });
}
/* Dokunarak yerleştirme: önce dilim, sonra yer. */
function kSelect(i, focus) {
  if (kx.sel === i) { kDeselect(); kFb(""); return; }
  kDeselect(); kx.sel = i; kx.els[i].classList.add("sel"); S.tik();
  var k = kindOf(i, 8), first = null;
  kx.gh.forEach(function (s, j) {
    if (j % 2 !== k || st.occ[j]) return;
    s.setAttribute("tabindex", "0"); s.classList.add("tgt"); first = first || s;
  });
  kFb("Şimdi " + KIND_TXT[k] + " yerine dokun.");
  if (focus && first) first.focus();
}
function kSlot(j) {
  if (st.occ[j]) return;
  if (kx.sel < 0) { S.no(); kFb("Önce bir dilime dokun, sonra yerine dokun.", "no"); return; }
  if (kindOf(kx.sel, 8) !== j % 2) {
    S.no(); kFb("Bu iz " + KIND_TXT[1 - kindOf(kx.sel, 8)] + " yeri. " + KIND_HINT, "no"); return;
  }
  kPlace(kx.sel, j);
}
function kPlace(i, j) {
  var g = kx.els[i], gh = kx.gh[j];
  kDeselect();
  g.setAttribute("transform", slotStr(slotT(j, 8)));
  g.removeAttribute("tabindex"); g.removeAttribute("role"); g.classList.add("fl");
  g.style.pointerEvents = "none";
  gh.removeAttribute("tabindex"); gh.style.display = "none";
  st.occ[j] = 1; st.cnt++; S.ok();
  if (st.cnt === 8) { S.win(); st.kn = 1; kx.n = 8; kx.l = 1; }
  kUI();
}

/* Sağ panel: aşamaya göre */
function kUI() {
  var c = $("#kc"), k = st.kn, sy = $("#sy");
  if (sy) sy.textContent = "Merve Usta: “" + kMsg() + "”";
  if (k === 0) {
    c.innerHTML = "<h3>Dilimleri diz</h3><p>Her dilimi, yay desenine uygun ize sürükle. Ya da önce " +
      'dilime, sonra yerine dokun.</p><p><span class="lg r">▲ Kırmızı çizgili yay: yukarı</span> ' +
      '<span class="lg b">▼ Mavi noktalı yay: aşağı</span></p><p><b>' + st.cnt +
      ' / 8</b></p><div class="fb" id="fb" aria-live="polite"></div>';
    return;
  }
  if (k === 1) return kStageC(c);
  if (k === 2) return kStage1(c);
  if (k === 3) return kStage2(c);
  if (k === 4) return kStage3(c);
  if (k === 5) return kStage4(c);
  kStage5(c);
}
/* Devam düğmesi gösterir; basılmazsa kısa süre sonra kendiliğinden ilerler. */
function kAuto(to, ms) {
  var from = st.kn;
  kNext("Devam ▶", to);
  setTimeout(function () {
    if (st.kn === from && st.s === "task" && st.stage === "kesif") { st.kn = to; kUI(); }
  }, ms);
}
/* Çevre geçişi: önce daire, sonra çevrenin yarısı = π × yarıçap. */
function kStageC(c) {
  kSetN(8, 0); $("#ov").innerHTML = "";
  c.innerHTML = '<h3>Çevre</h3><div class="strip" role="img" aria-label="Çevre iki yarıdan oluşur">' +
    '<span class="blk r">kırmızı yaylar</span><span class="op">+</span>' +
    '<span class="blk b">mavi yaylar</span><span class="op">=</span><span class="blk y">çevre</span></div>' +
    '<p>Çevre = 2 × π × yarıçap</p><p>Her yarısı: <b>π × yarıçap</b></p><div id="kn"></div>';
  kNext("Devam ▶", 2);
}
function kNext(label, to) {
  var b = $("#kn");
  b.innerHTML = '<button class="btn" id="kgo2">' + label + "</button>";
  $("#kgo2").onclick = function () { S.ok(); st.kn = to; kUI(); };
}
function kStage1(c) {
  kSetN(8, 1);
  c.innerHTML = '<h3>Daha çok dilim!</h3><p>Sürgüyü çek, dilim sayısını artır ve şekle bak.</p>' +
    '<b id="dn">8 dilim</b><input type="range" id="rg" min="0" max="4" step="1" value="0" ' +
    'aria-label="Dilim sayısı"><div class="fb" id="fb" aria-live="polite"></div><div id="kn"></div>';
  $("#rg").oninput = function () {
    var n = KSTEPS[+this.value];
    S.tik(); kSetN(n, 1); $("#dn").textContent = n + " dilim";
    if (n === KMAX && !kx.r200) {
      kx.r200 = true; kFb("Dilimler o kadar incelmiş ki kenarlar neredeyse düzleşti!", "ok");
      kNext("Devam ▶", 3);
    }
  };
}
function kStage2(c) {
  if (kx.n !== KMAX) kSetN(KMAX, 1);
  kx.seen0 = false; kx.ovOn = true;
  $("#ov").innerHTML = rectOv("");
  c.innerHTML = '<h3>Daire ⇄ dikdörtgen</h3><p>Sürgüyü en sola çek, dilimler daire olsun. ' +
    'Sonra tekrar en sağa çek.</p><input type="range" id="lr" min="0" max="100" value="100" ' +
    'aria-label="Daire dikdörtgen sürgüsü"><div class="fb" id="fb" aria-live="polite"></div><div id="kn"></div>';
  $("#lr").oninput = function () {
    var l = this.value / 100, on = l >= .98;
    kx.l = l; kReq();
    if (on !== kx.ovOn) { kx.ovOn = on; $("#ov").innerHTML = on ? rectOv("") : ""; }
    if (l <= .02) kx.seen0 = true;
    if (kx.seen0 && on) {
      kx.seen0 = false; S.win();
      kFb("Dilimleri sadece yer değiştirdik, hiçbir şey eklemedik ya da atmadık. " +
        "Dairenin alanı ile dikdörtgenin alanı aynı!", "ok");
      kAuto(4, 5000);
    }
  };
}
function kEdge(key, x, y, w, h, name) {
  return '<g class="ez" data-k="' + key + '" tabindex="0" role="button" aria-label="' + name + '">' +
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff" fill-opacity=".03"/></g>';
}
function kEdgeTxt(x, y, t, rot) {
  return '<text transform="translate(' + x + " " + y + ")" + (rot ? " rotate(-90)" : "") + '" text-anchor="middle" ' +
    'fill="#fff" stroke="#3a1a08" stroke-width="3" paint-order="stroke" pointer-events="none" ' +
    'style="font-size:10px">' + t + "</text>";
}
function kStage3(c) {
  var b = rectBox(), x1 = b.x + b.w, yb = b.y + b.h;
  kx.tapped = {}; kSetN(KMAX, 1);
  $("#ov").innerHTML = rectOv(kEdge("t", b.x, b.y - 18, b.w, 26, "Üst kenar") +
    kEdge("b", b.x, yb - 10, b.w, 26, "Alt kenar") + kEdge("l", b.x - 28, b.y, 32, b.h, "Sol kenar"));
  c.innerHTML = '<h3>Kenarlara dokun</h3><p>Dikdörtgenin üst, alt ve sol kenarına dokun.</p>' +
    '<div class="fb" id="fb" aria-live="polite"></div><div id="kn"></div>';
  var info = {
    l: ['<line x1="' + b.x + '" y1="' + b.y + '" x2="' + b.x + '" y2="' + yb + '" stroke="#fff" stroke-width="5"/>' +
      kEdgeTxt(b.x - 12, b.y + b.h / 2, "yükseklik = yarıçap", true), "Sol kenar: yükseklik = yarıçap."],
    t: ['<line x1="' + b.x + '" y1="' + b.y + '" x2="' + x1 + '" y2="' + b.y + '" stroke="#d62828" ' +
      'stroke-width="5" stroke-dasharray="10 6"/>' +
      kEdgeTxt(CX, b.y - 8, "kırmızı yaylar = çevrenin yarısı = π × yarıçap"),
      "Üst kenar: kırmızı yaylar çevrenin yarısı, π × yarıçap. Uzun kenar bu."],
    b: ['<line x1="' + b.x + '" y1="' + yb + '" x2="' + x1 + '" y2="' + yb + '" stroke="#1d4ed8" ' +
      'stroke-width="5" stroke-dasharray="0.1 9" stroke-linecap="round"/>' +
      kEdgeTxt(CX, yb + 20, "mavi yaylar = çevrenin yarısı = π × yarıçap"),
      "Alt kenar: mavi yaylar da çevrenin yarısı, π × yarıçap."]
  };
  $$(".ez").forEach(function (z) {
    function tap() {
      var key = z.dataset.k;
      if (kx.tapped[key]) return;
      S.ok(); kx.tapped[key] = 1;
      $("#ov").insertAdjacentHTML("beforeend", '<g pointer-events="none">' + info[key][0] + "</g>");
      kFb(info[key][1], "ok");
      if (kx.tapped.l && kx.tapped.t && kx.tapped.b) {
        kFb("Taban π × yarıçap, yükseklik yarıçap. Kırmızı ile mavi yaylar eşit: her biri çevrenin yarısı.",
          "ok");
        kAuto(5, 5000);
      }
    }
    z.addEventListener("click", tap);
    z.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); }
    });
  });
}

/* Kartlar: A = ▢ × ▢ × ▢ */
var KCARD = {
  head: "Alanı bulalım", pre: "A =", pool: ["π", "yarıçap", "yarıçap", "2", "çap"],
  intro: "Dikdörtgenin alanı, taban × yükseklik. Taban çevrenin yarısı, yükseklik yarıçap. " +
    "Dairenin alanını yaz:",
  hm: function (l) {
    return l.indexOf("2") >= 0 ? "Tabanı çevrenin yarısı almıştık. Çevreyi hatırla, yarısını al." :
      l.indexOf("çap") >= 0 ? "Dilimin uzun kenarı yarıçap, çap değil." :
      l.indexOf("π") < 0 ? "Çevrenin yarısında π de var." : null;
  }
};
function kStage4() { st.slots = []; kCard(); }
function kCard() {
  var a = KCARD, c = $("#kc"), sl = "";
  $("#ov").innerHTML = rectOv("");
  for (var i = 0; i < 3; i++) {
    sl += (i ? " × " : "") + '<button class="tile s" data-k="' + i + '" aria-label="Kutu ' + (i + 1) + '">' +
      (st.slots[i] !== undefined ? a.pool[st.slots[i]] : "") + "</button>";
  }
  c.innerHTML = "<h3>" + a.head + "</h3><p>" + a.intro + '</p><div style="font-size:1.4rem">' + a.pre + " " +
    sl + "</div><div>" + a.pool.map(function (p, i) {
      return '<button class="tile cd" data-i="' + i + '" ' + (st.slots.indexOf(i) > -1 ? "disabled" : "") +
        ">" + p + "</button>";
    }).join("") + '</div><div class="fb" id="fb" aria-live="polite"></div><div id="kn"></div>';
  $$(".cd").forEach(function (b) { b.onclick = function () { kPick(+b.dataset.i); }; });
  $$(".tile.s").forEach(function (b) {
    b.onclick = function () {
      var k = +b.dataset.k;
      if (k < st.slots.length && st.slots.length < 3) { st.slots.splice(k, 1); S.tik(); kCard(); }
    };
  });
}
function kPick(i) {
  if (st.slots.length >= 3) return;
  S.tik(); st.slots.push(i);
  if (st.slots.length < 3) { kCard(); return; }
  var labs = st.slots.map(function (x) { return KCARD.pool[x]; });
  var good = labs.slice().sort().join(",") === ["π", "yarıçap", "yarıçap"].sort().join(",");
  kCard();
  if (good) {
    S.win(); kFb("Sırrı buldun!", "ok");
    $$(".cd,.tile.s").forEach(function (b) { b.disabled = true; });
    kAuto(6, 1800);
  } else {
    S.no(); kFb(KCARD.hm(labs) || "Bu kartlarla olmadı, bir daha dene.", "no");
    setTimeout(function () { st.slots = []; if (st.kn === 5) { kCard(); } }, 1900);
  }
}
function kStage5(c) {
  $("#ov").innerHTML = "";
  c.innerHTML = '<h3>Sırrı buldun! 🎉</h3><div class="strip" role="img" ' +
    'aria-label="çevrenin yarısı çarpı yarıçap eşittir alan"><span class="blk r">çevrenin yarısı</span>' +
    '<span class="op">×</span><span class="blk y">yarıçap</span><span class="op">=</span>' +
    '<span class="blk o">alan</span></div><div class="fm" style="font-size:1.5rem;font-weight:800">' +
    "A = π × yarıçap × yarıçap</div><p>Hesabı kolaylaştırmak için π yerine 3 alırız: " +
    'A = 3 × yarıçap × yarıçap. Artık yufkanın alanını biliyoruz. Şimdi masalara geçelim.</p>' +
    '<button class="btn" id="kgo">Masalara geç ▶</button>';
  $("#kgo").onclick = function () { S.ok(); st.kdone = true; saveGame(); go("map"); };
}
