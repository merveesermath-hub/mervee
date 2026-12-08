"use strict";
/* 06 Görev mantığı: diyalog, cevap kontrolü, yıldız, pişirme ve görev türleri. */
function fbEl() { return $("#fb"); }
/* Zamanlayıcı yalnızca hâlâ aynı görevdeysek çalışır (ana ekrana dönülmüşse hiçbir şey yapmaz). */
function tkey() { return st.sel + ":" + st.ti + ":" + st.stage; }
function later(fn, ms) {
  var k = tkey();
  setTimeout(function () { if (tkey() === k) fn(); }, ms);
}
function no(x) {
  S.no(); st.wrong++; st.tw++; st.hl = Math.min(3, st.hl + 1); showHint(); setMerve("cesaret");
  var fb = fbEl(); fb.className = "fb no"; fb.textContent = x;
}
function fin2() {
  st.stars[st.sel] = st.wrong === 0 ? 3 : st.wrong <= 2 ? 2 : 1;
  st.stage = "done"; saveGame();
}
/* Sıradaki görev: ipucusuz çözen bir kademe zor, çok yanlış ya da ipucu gerektiren bir kademe kolay görür. */
function nx() {
  var t = T(), d = st.hl === 0 ? 1 : st.hl >= 2 ? -1 : 0;
  if (st.tw || st.hl) st.hard.push({ s: st.sel, k: t.k, w: st.tw, h: st.hl });
  st.hl = 0; st.tw = 0; st.pd = false; st.ti++;
  if (st.ti >= NT[st.sel]) {
    if (st.sel === 3) { st.stage = "pis"; st.flips = 0; } else fin2();
  } else st.tk[st.ti] = tierOf(st.sel, st.ti, t.tier + d);
  render();
}
/* Doğru cevapta kısa parıltı (yalnızca transform ve opacity). */
function sparkle(fb) {
  fb.insertAdjacentHTML("beforeend", ' <span class="spk" aria-hidden="true">✨</span>');
}
function chk(a, n) {
  var v = $("#in").value, t = T(), fb = fbEl();
  if (v === "" || lockAns) return;
  var val = +v;
  if (val === a) {
    lockAns = true; S.ok(); fb.className = "fb ok"; fb.textContent = "Doğru!"; sparkle(fb);
    setMerve(st.ti + 1 >= NT[st.sel] ? "kutluyor" : "mutlu");
    if (n) share(n);
    later(nx, n ? 1800 : 700);
  } else {
    var h = t.hm ? t.hm(val) : null;
    no(h || "Bu sefer olmadı, ipucuna bak ve bir daha dene.");
  }
}
/* Merve Usta’ya dokunmak ya da konuşma balonuna dokunmak cevabı gönderir. */
function onSubmit(fn) {
  var mv = $("#mv");
  if (mv) { mv.style.cursor = "pointer"; mv.onclick = fn; } else $("#sy").onclick = fn;
}
function dlgLogic(m) {
  var L = m.dlg, d = L[st.di], el = $("#sy"), txt = fmt(d[1]);
  var pre = "<b>" + NM[d[0]] + ":</b> “", i = 0, tm = null, dn = false;
  function fin() { clearInterval(tm); dn = true; el.innerHTML = pre + txt + "”"; }
  function next() {
    if (!dn) { fin(); return; }
    S.tik(); st.di++;
    if (st.di >= L.length) {
      if (st.sel < 0) { startKesif(); return; }
      st.stage = "task"; st.hl = 0;
    }
    render();
  }
  tm = setInterval(function () {
    i++; el.innerHTML = pre + txt.slice(0, i);
    if (i >= txt.length) fin();
  }, 18);
  el.onclick = next;
  el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } };
  if (usedKbd) el.focus();
}
function pisLogic() {
  var s = $("#ps"), pg = $("#pg"), R = U * 8, ins = false, busy = false, fb = fbEl();
  function flip() {
    if (busy) return;
    busy = true; S.roll();
    var y = $("#pyf");
    y.style.transition = "transform .2s ease-in"; y.style.transformOrigin = "180px 150px";
    y.style.transform = "scaleX(0)";
    setTimeout(function () {
      st.flips++;
      y.innerHTML = im(["y0", "y1", "y2"][Math.min(st.flips, 2)], 180, 150, 2 * R);
      y.style.transition = "transform .25s ease-out"; y.style.transform = "scaleX(1)";
      busy = false;
      if (st.flips >= 2) { S.win(); fin2(); later(render, 800); }
      else {
        fb.className = "fb ok";
        fb.textContent = "Yufka ters yüz oldu! Bir kez daha çevir: pişirgeci yufkadan çıkarıp tekrar getir.";
      }
    }, 200);
  }
  drag(pg, s, null, function (p) {
    pg.setAttribute("transform", "translate(" + (p.x - 290) + " " + (p.y - 268) + ")");
    var inn = Math.hypot(p.x - 180, p.y - 150) < R * .8;
    if (inn && !ins && !busy) { ins = true; flip(); }
    else if (!inn) ins = false;
  }, null);
  pg.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
}
function oklLogic(t) {
  var b = $("#bs"), ok = $("#okg"), yu = $("#yu"), sh = $("#osh"), ow = 330, oh = ow / AR.ok;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function setY(y) {
    y = Math.max(10 * KS, Math.min(50 * KS, y)); st.r = Math.round(y / KS);
    var d = 2 * KS * st.r, w = d * AR.y0, tilt = calm ? 0 : Math.sin(y / 7) * 2;
    yu.setAttribute("x", 180 - w / 2); yu.setAttribute("y", 150 - d / 2);
    yu.setAttribute("width", w); yu.setAttribute("height", d);
    ok.setAttribute("x", 180 - ow / 2); ok.setAttribute("y", 150 + y - oh / 2);
    ok.setAttribute("width", ow); ok.setAttribute("height", oh);
    ok.setAttribute("transform", "rotate(" + tilt + " 180 " + (150 + y) + ")");
    sh.setAttribute("cy", 150 + y + 12);
    $("#rtx").textContent = "yarıçap = " + st.r + " cm";
    ok.setAttribute("aria-valuenow", st.r); ok.setAttribute("aria-valuemin", 10);
    ok.setAttribute("aria-valuemax", 50);
  }
  function submit() {
    if (lockAns) return;
    if (st.r === t.r) {
      lockAns = true; S.win(); setMerve("kutluyor");
      b.insertAdjacentHTML("beforeend", '<g><rect x="4" y="4" width="352" height="292" rx="22" ' +
        'fill="#000" opacity=".5"/>' + im("sac", 180, 150, 2 * KS * t.r) +
        im("y0", 180, 150, 2 * KS * st.r, 'opacity=".92"') + "</g>");
      var fb = fbEl(); fb.className = "fb ok"; fb.textContent = "Yufka sacı tam kapladı!";
      later(nx, 1600);
    } else {
      no(st.r === t.D ? "Oklava yarıçapı gösterir, çapı değil. Yarıçap çapın yarısıdır." :
        "Yufkanın yarıçapı, çapın yarısı olmalı.");
    }
  }
  setY(10 * KS);
  drag(ok, b, null, function (p) { setY(p.y - 150); S.roll(); }, function (p, c) { if (!c) submit(); });
  ok.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); setY((st.r - 1) * KS); }
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); setY((st.r + 1) * KS); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); submit(); }
  });
}
function sortLogic(t) {
  var rk = [], cs = t.cards;
  var order = cs.map(function (c, i) { return i; }).sort(function (a, b) { return cs[a].pay - cs[b].pay; });
  function alt(f) {
    var o = cs.map(function (c, i) { return i; }).sort(function (a, b) { return f(cs[a]) - f(cs[b]); });
    return o.every(function (v, q) { return v === rk[q]; });
  }
  function wrongMsg() {
    if (alt(function (c) { return 3 * c.val * c.val / c.n; })) {
      return "Çapı yarıçap sanmışsın. Yarıçap çapın yarısıdır.";
    }
    if (alt(function (c) { return 3 * c.r * c.r; })) {
      return "Kişi sayısını unutmuşsun. Payı bulmak için alanı kişi sayısına bölmelisin.";
    }
    if (alt(function (c) { return 3 * c.r * c.r * c.n; })) {
      return "Kişi sayısı arttıkça pay küçülür, bölmelisin.";
    }
    return "Sıralama tutmadı. Payları tek tek hesapla.";
  }
  $$(".sc").forEach(function (e) {
    e.dataset.l = e.innerHTML;
    e.onclick = function () {
      if (e.disabled) return;
      S.tik(); rk.push(+e.dataset.i); e.disabled = true;
      e.innerHTML = e.dataset.l + " → " + rk.length + ". sıra";
      if (rk.length < 4) return;
      var okk = rk.every(function (v, q) { return cs[v].pay === cs[order[q]].pay; });
      if (okk) {
        S.ok(); var fb = fbEl(); fb.className = "fb ok"; fb.textContent = "Sıralama doğru!";
        later(nx, 900);
      } else {
        var msg = wrongMsg();
        rk = [];
        $$(".sc").forEach(function (x) { x.disabled = false; x.innerHTML = x.dataset.l; });
        no(msg);
      }
    };
  });
}
function fixLogic(t) {
  $$(".fx").forEach(function (e) {
    e.onclick = function () {
      if (+e.dataset.i !== t.bad) { no("Bu kısım doğru, hatayı başka yerde ara."); return; }
      S.tik();
      $("#fx").innerHTML = '<p>Doğrusu nedir?</p><input type="number" inputmode="numeric" id="in" ' +
        'aria-label="Doğrusu">';
      var c = function () { chk(t.ans); };
      $("#in").onchange = c; onSubmit(c);
    };
  });
}
/* Kalemle yazma: önce başlık, sonra bilgi harf harf yazılır. Dokunursan hemen biter. */
function writeNote(m) {
  var nt = $("#nt"), nd = $("#nd"), note = $("#note");
  if (!nt) return;
  var title = m.c[0], body = m.c[1], i = 0, j = 0, tm = null, pen = '<span class="pen">✏️</span>';
  function fin() { clearInterval(tm); nt.textContent = title; nd.textContent = body; }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { fin(); return; }
  note.onclick = fin;
  tm = setInterval(function () {
    if (!nt.isConnected) { clearInterval(tm); return; }
    if (i < title.length * 3) {
      i++; nt.textContent = title.slice(0, Math.ceil(i / 3)); nt.insertAdjacentHTML("beforeend", pen); return;
    }
    if (j < body.length) {
      j += Math.max(1, Math.round(body.length / 90)); nt.textContent = title;
      nd.textContent = body.slice(0, j); nd.insertAdjacentHTML("beforeend", pen); return;
    }
    fin();
  }, 35);
}
A.task = function () {
  var m = MM(), g = st.stage, t = g === "task" ? T() : null;
  if (g === "dlg") { dlgLogic(m); return; }
  if (g === "task") { wbInit(); showHint(); }
  if (t && t.plates && !st.pd) { platesInit(t); return; }
  if (g === "kesif") { kInit(); return; }
  if (g === "done") {
    writeNote(m);
    $("#mp").onclick = function () {
      var c = m.c;
      if (!st.deft.some(function (x) { return x[0] === c[0]; })) st.deft.push(c);
      if (st.sel === st.cur) { st.from = st.cur; st.cur++; }
      saveGame(); go("map");
    };
    return;
  }
  if (g === "pis") { pisLogic(); return; }
  if (t.k === "okl") { oklLogic(t); return; }
  if (t.k === "sort") { sortLogic(t); return; }
  if (t.k === "fix") { fixLogic(t); return; }
  var sn = t.k === "pay" ? (t.ask === "Yufka kaç kişiye yeter?" ? t.ans : t.n) : 0;
  var send = function () { chk(t.ans, sn); };
  $("#in").onchange = send; onSubmit(send);
};
