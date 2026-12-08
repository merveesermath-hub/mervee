"use strict";
/* 05 Ekranlar: başlık, harita, görev ekranı parçaları, bitiş. */
function MM() { return st.sel < 0 ? { ch: 4, dlg: INTRO, c: ["", ""], thx: "", pr: 8 } : M[st.sel]; }
function T() { return st.tk[st.ti]; }
function fmt(s) {
  var a = st.tk[0] || {};
  return s.replace("{D}", a.D).replace("{N}", a.N).replace("{P}", a.P);
}
function startMasa(i) {
  st.sel = i; st.tk = [tierOf(i, 0, START(i))]; st.stage = "dlg"; st.di = 0; st.ti = 0;
  st.wrong = 0; st.tw = 0; st.hl = 0; st.flips = 0; st.pd = false; go("task");
}
function startIntro() { st.sel = -1; st.tk = []; st.stage = "dlg"; st.di = 0; st.hl = 0; go("task"); }
function startKesif() {
  st.sel = -1; st.stage = "kesif"; st.kn = 0; st.slots = []; st.occ = {}; st.cnt = 0;
  st.hl = 0; st.tk = []; go("task");
}

/* Görseller: yeni adlı dosya yoksa yedek görsel ya da çizim kullanılır. */
function merveSrc(k) { return NEWIMG.merve ? "assets/merve_" + k + ".webp" : IM.ch[4]; }
function chSrc(i) { return i === 4 ? merveSrc("mutlu") : IM.ch[i]; }
function coverImg() {
  return NEWIMG.baslik ? '<img class="cov" src="assets/baslik_arkaplan.webp" alt="">' : "";
}
function merveImg(k, h) {
  return '<img id="mv" src="' + merveSrc(k) + '" alt="Merve Usta" style="height:' + h +
    'px" onerror="this.onerror=null;this.src=\'' + IM.ch[4] + '\'">';
}
function setMerve(k) {
  var m = $("#mv");
  if (!m) return;
  m.onerror = function () { m.onerror = null; m.src = IM.ch[4]; };
  m.src = merveSrc(k);
}
function starImg(kind) {
  var fb = kind === "dolu" ? "⭐" : kind === "gumus" ? "✨" : "☆";
  if (!NEWIMG.yildiz) return "<span>" + fb + "</span>";
  return '<img class="stp" src="assets/yildiz_' + kind + '.webp" alt="" ' +
    "onerror=\"this.outerHTML='<span>" + fb + "</span>'\">";
}
function starsHTML(n) {
  var h = "", i;
  for (i = 0; i < 3; i++) h += starImg(i < n ? "dolu" : "bos");
  return '<span role="img" aria-label="' + n + ' yıldız">' + h + "</span>";
}
function badgeImg(k) {
  if (!NEWIMG.rozet) return '<span class="badge">🏅</span>';
  return '<img class="badge" src="assets/rozet_' + (k + 1) + '.webp" alt="Rozet ' + (k + 1) + '" ' +
    "onerror=\"this.outerHTML='<span class=badge>🏅</span>'\">";
}

/* Deftere eklendi: defter ekrana gelir, kalemle kart başlığı ve bilgisi yazılır. */
function noteHTML(m) {
  var lab = "Deftere eklendi: " + m.c[0] + ". " + m.c[1];
  if (!NEWIMG.defter) return "<h3>📒 Deftere eklendi: " + m.c[0] + "</h3><p>" + m.c[1] + "</p>";
  return '<div class="note" id="note" role="img" aria-label="' + lab + '"><img src="assets/defter.webp" ' +
    'alt=""><div class="nl" id="nt"></div><div class="nr' +
    (m.c[1].length > 110 ? " long" : "") + '" id="nd"></div></div>';
}

/* Başlık */
V.title = function () {
  var sv = !!st.saved;
  return coverImg() + '<div class="covp" style="margin:auto"><img src="' + merveSrc("mutlu") +
    '" alt="Merve Usta" style="height:230px;filter:drop-shadow(0 4px 3px rgba(0,0,0,.4))">' +
    '<h1 class="ttl">Merve Usta’nın<br>Yufka Şenliği</h1><div class="talk"><div class="bub">' +
    'Merhaba çırak! Köyde şenlik var, masalar yufka bekliyor. Gel, tezgâhıma geç!</div></div>' +
    '<p><button class="btn" id="go">' + (sv ? "Devam et ▶" : "Başla ▶") + '</button></p>' +
    (sv ? '<p><button class="btn alt" id="rs">Yeniden başla</button></p>' : "") +
    '<p><button class="btn alt" id="fs0" style="min-height:44px;padding:4px 14px">Aa ' + fsLabel() +
    '</button></p><small>Tam ekranda açılır</small></div>';
};
A.title = function () {
  $("#go").onclick = function () {
    ctx();
    try {
      var e = document.documentElement, p = e.requestFullscreen && e.requestFullscreen();
      if (p && p.catch) p.catch(function () {});
    } catch (x) {}
    S.ok();
    if (st.saved) { var d = st.saved; st.saved = null; applyGame(d); go("map"); }
    else { newGame(false); startIntro(); }
  };
  $("#fs0").onclick = function () { cycleFs(); this.textContent = "Aa " + fsLabel(); S.tik(); };
  var rs = $("#rs");
  if (rs) rs.onclick = askRestart(rs, function () { clearGame(); st.saved = null; render(); });
};
/* Yanlışlıkla silinmesin: ilk dokunuş soru sorar, ikincisi onaylar. */
function askRestart(btn, fn) {
  var armed = false;
  return function () {
    if (!armed) { armed = true; btn.textContent = "Emin misin? Tekrar dokun"; S.no(); return; }
    fn();
  };
}

/* Harita: son masada köylüler durur, Merve Usta en son oraya yürüyerek gelir. */
var KOY = [[59, 6.2], [64.2, 4.6], [69.6, 6.6], [75.4, 7.1]];
function koyluHTML(m) {
  return KOY.map(function (k, i) {
    return '<img class="chr" src="assets/koylu_' + (i + 1) + '.webp" alt="" style="left:' + k[0] + "%;top:" +
      m.cy + "%;width:" + k[1] + '%">';
  }).join("");
}
function wkX(i) { return i === 4 ? 85 : M[i].cx - 7; }

/* Harita */
V.map = function () {
  var kd = st.kdone;
  var h = '<div class="talk"><img src="' + merveSrc("mutlu") + '" alt="Merve Usta"><div class="bub">' +
    (!kd ? "Önce sırrı öğrenelim! Merve Usta’nın tezgâhına gel." : st.cur === 0 ?
      "Şenlik başlıyor! Masaya dokun, ben de yanında olacağım. Herkes eşit pay alacak!" :
      "Sıradaki masa seni bekliyor!") +
    '</div></div><div class="mapw"><img class="map" src="' + IM.map + '" alt="Şenlik krokisi">';
  M.forEach(function (m, i) {
    var lk = !kd || i > st.cur, c = lk ? "lk" : i === st.cur ? "cur" : "dn";
    h += '<button class="hot ' + c + '" data-i="' + i + '" style="left:' + m.x + '%;top:' + m.y +
      '%" aria-label="' + m.n + (lk ? " (kilitli)" : "") + '">' + (lk ? "🔒" : i < st.cur ? "⭐" : "") +
      '</button>' + (i === 4 && NEWIMG.koylu ? koyluHTML(m) : '<img class="chr" src="' + chSrc(m.ch) +
      '" alt="" style="left:' + m.cx + '%;top:' + m.cy + '%;width:6.5%">');
  });
  if (kd && st.cur < 5) {
    h += '<img class="walker" id="wk" src="' + merveSrc("mutlu") + '" alt="" style="left:' + wkX(st.cur) +
      '%;top:' + M[st.cur].cy + '%">';
  }
  h += '</div><div class="prog">';
  M.forEach(function (m, i) {
    h += '<img src="' + (i < st.cur ? IM.op[i] : IM.lk[i]) + '" alt="Masa ' + (i + 1) + '">';
  });
  return h + "</div>" + (kd ? "" : '<p><button class="btn" id="kb">🪵 Tezgâha git</button></p>') +
    '<p><button class="btn alt" id="rs2">↺ Yeniden başla</button></p>';
};
A.map = function () {
  if (st.cur >= 5) { go("end"); return; }
  var kb = $("#kb");
  if (kb) kb.onclick = function () { S.tik(); startKesif(); };
  walk();
  $("#rs2").onclick = askRestart($("#rs2"), function () {
    clearGame(); st.saved = null; st = newState(st.snd); render();
  });
  $$(".hot").forEach(function (b) {
    b.onclick = function () {
      var i = +b.dataset.i;
      if (!st.kdone || i > st.cur) { S.no(); return; }
      S.tik(); startMasa(i);
    };
  });
};

/* Merve Usta önceki masadan yeni masaya tek kareli kayarak yürür (yalnızca transform). */
function walk() {
  var w = $("#wk"), f = st.from;
  st.from = -1;
  if (!w || f < 0 || f >= st.cur || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var mp = $(".mapw").getBoundingClientRect();
  w.style.setProperty("--dx", ((wkX(f) - wkX(st.cur)) * mp.width / 100) + "px");
  w.style.setProperty("--dy", ((M[f].cy - M[st.cur].cy) * mp.height / 100) + "px");
  w.style.transition = "none";
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      w.style.transition = "transform 1.1s ease-in-out";
      w.style.setProperty("--dx", "0px"); w.style.setProperty("--dy", "0px");
    });
  });
}

/* Görev ekranı parçaları */
function im(k, cx, cy, h, x) {
  var w = h * AR[k];
  return '<image href="' + OB[k] + '" x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w +
    '" height="' + h + '" ' + (x || "") + "/>";
}
function bgs() {
  return '<rect x="4" y="4" width="352" height="292" rx="22" fill="#8a5226"/>' + im("tz", 180, 150, 292);
}
function lbl(x, y, t, s) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#fff" stroke="#3a1a08" ' +
    'stroke-width="3" paint-order="stroke" style="font-size:' + (s || 13) + 'px">' + t + "</text>";
}
function bubText() {
  var t = T();
  if (!t.say) { var d = MM().dlg[2]; return NM[d[0]] + ": “" + fmt(d[1]) + "”"; }
  return t.say;
}
function sayText() {
  var g = st.stage;
  if (g === "kesif") return "Merve Usta: “" + kMsg() + "”";
  if (g === "task") return bubText();
  if (g === "pis") {
    return "Merve Usta: “Yufkayı pişirelim! Pişirgeci yufkanın üstüne getir, yufka ters yüz olur.”";
  }
  return MM().thx;
}
function hint() {
  return st.stage === "kesif" ? "İpucu: " + kHint() :
    "İpucu: Masalar sırayla açılır, her masayı bitirince bir sonrakine geçersin.";
}
function showHint() {
  var t = T(), b = $("#hb");
  if (!b || !t) return;
  var h = "";
  for (var i = 0; i < st.hl; i++) h += "<p>💡 <b>İpucu " + (i + 1) + ":</b> " + t.hs[i] + "</p>";
  b.innerHTML = h; b.style.display = st.hl ? "block" : "none";
}
function hintBtn() {
  if (st.s === "task" && st.stage === "task" && T()) {
    st.hl = Math.min(3, st.hl + 1); showHint(); setMerve("ipucu"); return;
  }
  var s = $("#sy"); if (s) s.textContent = hint();
}
function wbHTML() {
  return '<div class="wb"><button class="btn" id="wbt" style="min-height:44px;padding:6px 16px">' +
    '✏️ Çözüm tahtası</button><div id="wbw" style="display:' + (st.sel === 1 ? "block" : "none") +
    '"><canvas id="wbc" width="640" height="260" aria-label="Çözüm tahtası"></canvas>' +
    '<button class="btn" id="wbx" style="min-height:40px;padding:4px 14px">🧽 Sil</button></div></div>';
}
function wbInit() {
  var t = $("#wbt"), w = $("#wbw"), c = $("#wbc");
  if (!c) return;
  var cx = c.getContext("2d"), dr = false, lx = 0, ly = 0;
  function wipe() {
    cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height);
    cx.strokeStyle = "#222"; cx.lineWidth = 3; cx.lineCap = "round";
  }
  function xy(e) {
    var r = c.getBoundingClientRect();
    return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height];
  }
  wipe();
  c.onpointerdown = function (e) {
    e.preventDefault(); dr = true; var p = xy(e); lx = p[0]; ly = p[1];
    try { c.setPointerCapture(e.pointerId); } catch (x) {}
  };
  c.onpointermove = function (e) {
    if (!dr) return;
    var p = xy(e);
    cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(p[0], p[1]); cx.stroke();
    lx = p[0]; ly = p[1];
  };
  c.onpointerup = c.onpointercancel = function () { dr = false; };
  t.onclick = function () { w.style.display = w.style.display === "none" ? "block" : "none"; };
  $("#wbx").onclick = wipe;
}
function oklSVG(t) {
  return '<svg id="bs" viewBox="0 0 360 300" role="img" aria-label="Tezgâh">' + bgs() +
    im("un", 180, 150, 300, 'opacity=".5"') + '<image id="yu" class="wob" href="' + OB.y0 + '"/>' +
    im("tb", 64, 38, 66) + lbl(64, 43, "çap = " + t.D + " cm", 9) +
    '<ellipse id="osh" cx="180" cy="160" rx="150" ry="7" fill="#000" opacity=".25"/>' +
    '<image id="okg" href="' + OB.ok + '" style="cursor:ns-resize" tabindex="0" role="slider" ' +
    'aria-label="Oklava, yukarı aşağı oklarla yarıçapı değiştir, Enter ile onayla"/>' +
    '<rect x="120" y="104" width="120" height="22" rx="8" fill="#2b170a"/>' +
    '<text id="rtx" x="180" y="119" text-anchor="middle" fill="#fff">yarıçap = 10 cm</text></svg>';
}
function paySVG(t) {
  return '<svg id="pv" viewBox="0 0 220 130" style="max-height:140px" role="img" aria-label="Yufka">' +
    im("y0", 110, 65, 100) + lbl(110, 70, t.lab, 12) + "</svg>";
}
function slices(n) {
  var R = 48, h = "", i, a1, a2;
  for (i = 0; i < n; i++) {
    a1 = i * 2 * Math.PI / n - Math.PI / 2; a2 = (i + 1) * 2 * Math.PI / n - Math.PI / 2;
    h += '<path d="M110 65L' + (110 + R * Math.cos(a1)) + " " + (65 + R * Math.sin(a1)) + "A" + R + " " + R +
      " 0 0 1 " + (110 + R * Math.cos(a2)) + " " + (65 + R * Math.sin(a2)) +
      'Z" fill="#f6e3ad" stroke="#c9a25a" stroke-width="1" ' +
      'style="transition:transform .9s cubic-bezier(.2,.8,.2,1)"/>';
  }
  return h;
}
function share(n) {
  var sv = $("#pv");
  if (!sv) return;
  sv.innerHTML = slices(n);
  setTimeout(function () {
    $$("#pv path").forEach(function (p, i) {
      var a = (i + .5) * 2 * Math.PI / n - Math.PI / 2;
      p.style.transform = "translate(" + Math.cos(a) * 10 + "px," + Math.sin(a) * 10 + "px)";
    });
  }, 60);
}
function inp() {
  return '<input type="number" inputmode="numeric" id="in" aria-label="Cevap">' +
    '<div class="fb" id="fb" aria-live="polite"></div><small>Yazdıktan sonra Merve Usta’ya dokun</small>';
}
function dataBox(t) {
  return '<div class="dt">' + t.data.map(function (x) { return "<span>" + x + "</span>"; }).join("") +
    "</div><p><b>" + t.ask + "</b></p>";
}
function pisSVG() {
  var d = 2 * U * 8;
  return '<svg id="ps" viewBox="0 0 360 300" role="img" aria-label="Sac">' + bgs() + im("sac", 180, 150, d) +
    '<g class="wob"><g id="pyf">' + im("y0", 180, 150, d) + '</g></g><g id="pg" tabindex="0" ' +
    'role="button" aria-label="Pişirgeç, Enter ile yufkayı çevir" transform="translate(0 0)" ' +
    'style="cursor:grab;touch-action:none"><rect x="215" y="252" width="150" height="34" ' +
    'fill="transparent"/>' + im("pg", 290, 268, 22) + "</g></svg>";
}
function sortBody(t) {
  return '<div class="pn"><p>Masalara, bir kişiye düşen alan en küçükten en büyüğe doğru sırayla dokun.</p>' +
    t.cards.map(function (c, i) {
      return '<button class="tile sc" data-i="' + i + '" style="display:block;width:100%;' +
        'text-align:left;font-size:1.05rem">Masa ' + "ABCD"[i] + ": " + c.lab + "</button>";
    }).join("") + '<div class="fb" id="fb" aria-live="polite"></div></div>';
}
function fixBody(t) {
  return '<div class="pn"><p>' + t.q + '</p><div class="ln">' + t.line.map(function (x, i) {
    return '<button class="tile fx" data-i="' + i + '">' + x + "</button>";
  }).join("") + '</div><div id="fx"></div><div class="fb" id="fb" aria-live="polite"></div></div>';
}
V.task = function () {
  var m = MM(), g = st.stage, t = g === "task" ? T() : null, o = g === "kesif" || g === "pis" ? 4 : m.ch, b = "";
  if (g === "dlg") {
    var d = m.dlg[st.di];
    return coverImg() + '<div class="talk" style="margin-top:8px"><img src="' + chSrc(d[0]) + '" alt="' + NM[d[0]] +
      '" style="height:190px"><div class="bub" id="sy" tabindex="0" role="button" ' +
      'style="cursor:pointer;font-size:1.1rem;min-height:4.4em"><b>' + NM[d[0]] + ":</b> “</div></div>" +
      '<p><small class="pill">Konuşmaya dokun ▶ (' +
      (st.di + 1) + "/" + m.dlg.length + ")</small></p>";
  }
  if (g === "kesif") b = kBody();
  else if (g === "pis") {
    b = '<div class="pn">' + pisSVG() + '<div class="fb" id="fb" aria-live="polite">' +
      "Pişirgeci yufkanın üstüne getir.</div></div>";
  } else if (g === "done") {
    b = '<div class="pn"><div class="pop">' + badgeImg(st.sel) + "</div>" + noteHTML(m) + "<p>" +
      starsHTML(st.stars[st.sel] || 1) + '</p><button class="btn" id="mp">Haritaya dön ▶</button></div>';
  } else {
    if (t.k === "okl") {
      b = '<div class="pn">' + oklSVG(t) + '<div class="fb" id="fb" aria-live="polite">Yufkanın çapı ' +
        "verildi. Oklava yarıçapı gösterir. Oklavayı sürükle ve bırak.</div></div>";
    } else if (t.plates && !st.pd) {
      b = '<div class="pn">' + platesSVG(t) + '<div class="fb" id="fb" aria-live="polite">' +
        "Dilimleri tabaklara dağıt: her tabağa bir dilim. Dokunarak da yerleştirebilirsin.</div></div>";
    } else if (t.k === "pay") b = '<div class="pn">' + paySVG(t) + dataBox(t) + inp() + "</div>";
    else if (t.k === "sort") b = sortBody(t);
    else if (t.k === "fix") b = fixBody(t);
    else b = '<div class="pn">' + dataBox(t) + inp() + "</div>";
    b += '<div class="hb" id="hb" style="display:none"></div>' + wbHTML();
  }
  return '<div class="talk"><img src="' + chSrc(o) + '" alt=""><div class="bub" id="sy">' + sayText() +
    "</div>" + (st.sel >= 0 && st.sel < 4 && g === "task" ?
      merveImg("dusunceli", 92) : "") + "</div>" + b;
};
