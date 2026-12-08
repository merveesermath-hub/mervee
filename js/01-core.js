"use strict";
/* 01 Çekirdek: kısayollar, tohumlu rastgele sayı, kayıt, ses, çizim, sürükleme. */
var $ = function (s) { return document.querySelector(s); };
var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
var app = $("#app"), ac = null;
var V = {}, A = {};
var KEY = "yufka-ilerleme-1";
var usedKbd = false;   /* odak halkası ve otomatik odak yalnızca klavye kullanılırken */
if (window.addEventListener) {
  window.addEventListener("keydown", function () { usedKbd = true; });
  window.addEventListener("pointerdown", function () { usedKbd = false; });
}
var lockAns = false;   /* doğru cevap verildikten sonra ikinci gönderimi engeller */

/* Tohumlu rastgele sayı: aynı tohum her zaman aynı sayıları üretir. */
var rngState = 1;
function seedRng(s) { rngState = s >>> 0; }
function rand() {
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  var t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function rnd(a, b) { return a + Math.floor(rand() * (b - a + 1)); }

function newState(snd, kdone) {
  return {
    s: "title", cur: 0, sel: 0, stage: "", r: 2, flips: 0, stars: [], deft: [],
    snd: snd !== false, kdone: !!kdone, kn: 0, slots: [], occ: {}, cnt: 0,
    ti: 0, wrong: 0, hl: 0, di: 0, seed: 0, all: null, tk: [], saved: null,
    pd: false, tw: 0, hard: [], from: -1
  };
}
var st = newState();

function freshSeed() {
  return (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0;
}

/* Kayıt: depolama kapalıysa oyun yine çalışır. */
function saveGame() {
  try {
    var d = {
      v: 1, seed: st.seed, cur: st.cur, stars: st.stars, kdone: st.kdone, snd: st.snd,
      hard: st.hard, deft: st.deft.map(function (c) { return c[0]; })
    };
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
}
function loadGame() {
  try {
    var d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!d || d.v !== 1 || typeof d.seed !== "number") return null;
    if (!(d.cur >= 0 && d.cur <= 5) || !Array.isArray(d.stars)) return null;
    if (!d.kdone && d.cur === 0) return null;
    return d;
  } catch (e) { return null; }
}
function clearGame() { try { localStorage.removeItem(KEY); } catch (e) {} }
function applyGame(d) {
  st.seed = d.seed; st.cur = d.cur | 0; st.kdone = !!d.kdone; st.snd = d.snd !== false;
  st.stars = d.stars.map(function (x) { return x | 0; });
  st.hard = Array.isArray(d.hard) ? d.hard.filter(function (h) { return h && h.s >= 0 && h.s < 5; }) : [];
  st.deft = M.filter(function (m) { return d.deft.indexOf(m.c[0]) > -1; })
    .map(function (m) { return m.c; });
}
function newGame(keepKdone) {
  st = newState(st.snd, keepKdone);
  st.seed = freshSeed();
  saveGame();
}

/* Yazı boyutu (küçük, orta, büyük): ilerlemeden ayrı saklanır. */
var FS = [["küçük", "90%"], ["orta", "100%"], ["büyük", "120%"]], fsIdx = 1;
function applyFs() { document.documentElement.style.fontSize = FS[fsIdx][1]; }
function loadFs() {
  try {
    var raw = localStorage.getItem("yufka-yazi"), v = +raw;
    if (raw !== null && v >= 0 && v <= 2) fsIdx = v;
  } catch (e) {}
  applyFs();
}
function cycleFs() {
  fsIdx = (fsIdx + 1) % 3; applyFs();
  try { localStorage.setItem("yufka-yazi", String(fsIdx)); } catch (e) {}
}
function fsLabel() { return "Yazı boyutu: " + FS[fsIdx][0]; }

/* Ses */
function ctx() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
  } catch (e) {}
}
function tone(f, d, ty, v, dl) {
  if (!st.snd || !ac) return;
  try {
    var o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + (dl || 0);
    o.type = ty || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(v || .1, s + .02);
    g.gain.exponentialRampToValueAtTime(.001, s + d);
    o.connect(g); g.connect(ac.destination);
    o.start(s); o.stop(s + d + .05);
  } catch (e) {}
}
var S = {
  ok: function () { tone(523, .25, "sine", .12); tone(659, .3, "sine", .12, .12); },
  no: function () { tone(300, .3, "triangle", .07); },
  tik: function () { tone(700, .06, "triangle", .07); },
  win: function () {
    [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .4, "sine", .12, i * .15); });
  },
  roll: function () { tone(200, .25, "sawtooth", .03); }
};

/* Ekran çizimi */
function go(s) { st.s = s; render(); }
function hd() {
  return '<div class="hd"><button class="ib" id="hm" aria-label="Haritaya dön">🏠</button>' +
    '<b>Merve Usta’nın Yufka Şenliği</b>' +
    '<button class="ib" id="fs" aria-label="' + fsLabel() + '">Aa</button>' +
    '<button class="ib" id="hp" aria-label="İpucu">💡</button>' +
    '<button class="ib" id="sd" aria-label="Ses">' + (st.snd ? "🔊" : "🔇") + '</button></div>';
}
function render() {
  app.innerHTML = (st.s === "title" ? "" : hd()) + "<main>" + V[st.s]() + "</main>";
  lockAns = false;
  var h = $("#hm");
  if (h) {
    h.onclick = function () { go("map"); };
    $("#hp").onclick = function () { S.tik(); hintBtn(); };
    $("#fs").onclick = function () { cycleFs(); this.setAttribute("aria-label", fsLabel()); S.tik(); };
    $("#sd").onclick = function () {
      st.snd = !st.snd; ctx(); this.textContent = st.snd ? "🔊" : "🔇"; S.tik(); saveGame();
    };
  }
  if (A[st.s]) A[st.s]();
}

/* Sürükleme: işaretçi, hareketten ÖNCE değil, eleman taşındıktan SONRA yakalanır.
   Hareket ve bırakma window üzerinde dinlenir, pointerId ile süzülür. */
function svgPt(svg, e) {
  var p = svg.createSVGPoint();
  p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function drag(el, svg, down, move, up) {
  el.addEventListener("pointerdown", function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    var id = e.pointerId, over = false, last = svgPt(svg, e);
    if (down) down(last);
    try { el.setPointerCapture(id); } catch (x) {}
    function mv(ev) {
      if (ev.pointerId !== id) return;
      ev.preventDefault(); last = svgPt(svg, ev);
      if (move) move(last);
    }
    function end(ev, cancel) {
      if (over || ev.pointerId !== id && ev.type !== "lostpointercapture") return;
      over = true;
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("lostpointercapture", onCancel);
      if (!cancel) last = svgPt(svg, ev);
      if (up) up(last, cancel);
    }
    function onUp(ev) { end(ev, false); }
    function onCancel(ev) { end(ev, true); }
    window.addEventListener("pointermove", mv, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    el.addEventListener("lostpointercapture", onCancel);
  });
}
