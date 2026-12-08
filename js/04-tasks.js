"use strict";
/* 04 Görevler: sayılar oyun başında tohumdan bir kez üretilir, oyun boyunca sabit kalır.
   Her görev için kolay (0), orta (1), zor (2) kademe önceden üretilir; hangisinin gösterileceği
   oyuncunun performansına göre seçilir. Bölme sonuçları her zaman tam sayıdır. */
var RR = [[2, 4], [4, 7], [6, 10]];          /* yarıçap = 5 × aralık: 10-20, 20-35, 30-50 */
var NR = [[4, 8], [8, 16], [12, 30]];        /* bir payı bölme: kişi sayısı */
var NA = [[4, 6], [6, 8], [8, 10]];          /* Ayşe Teyze: tabak sayısı */
var NY = [[8, 12], [12, 20], [20, 40]];      /* meydan yufkası: kişi sayısı */
var NP = [[4, 5], [5, 6, 8], [8, 10, 12]];   /* oran görevi: ev yufkasının kişi sayısı */
function START(i) { return i < 2 ? 0 : 1; }  /* masanın ilk görevi kolay ya da orta başlar */
function pr(t) { return 5 * rnd(RR[t][0], RR[t][1]); }
function pick(a) { return a[rnd(0, a.length - 1)]; }
function pickN(a, lo, hi, cap) {
  var c = [], n, m;
  for (n = lo; n <= hi; n++) if (a % n === 0) c.push(n);
  if (!c.length) for (m = 2; m <= (cap || hi * 2); m++) if (a % m === 0) c.push(m);
  return c[rnd(0, c.length - 1)];
}

function payHm(r, n, D) {
  return function (v) {
    var a = 3 * r * r;
    if (v === 3 * D * D / n) return "Çapı yarıçap sanmışsın. Yarıçap, çapın yarısıdır.";
    if (v === a) return "Bu tüm yufkanın alanı. Kişi sayısına bölmelisin.";
    if (v === a * n) {
      return "Bölmek yerine çarpmışsın. Bir payın alanı, alanın kişi sayısına bölünmesidir.";
    }
    if (v === 6 * r || v === 6 * r / n) return "Bu çevre işlemi. Alan için yarıçap iki kez çarpılır.";
    if (v === r * r / n) return "π = 3 değerini katmayı unutmuşsun.";
    if (v === 3 * r || v === 3 * r / n) {
      return "Yarıçapı yalnızca bir kez kullanmışsın, kendisiyle çarpmalısın.";
    }
    if (v === 3 * r * 2 || v === 3 * r * 2 / n) {
      return "Yarıçapı 2 ile çarpmışsın. Alan için yarıçap kendisiyle çarpılır.";
    }
    return null;
  };
}

function ratHm(N, k) {
  return function (v) {
    if (v === N * k) {
      return "Yarıçap " + k + " katı olunca alan " + k + " × " + k + " = " + k * k + " katı olur.";
    }
    if (v === N) return "Yeni yufka daha büyük, daha çok kişiye yeter.";
    if (v === N + k) return "Toplama değil, alanın kaç katına çıktığına bakmalısın.";
    return null;
  };
}

/* Oran görevi: yarıçap k katına çıkınca kaç kişiye yeter. a = eski yufka, b = yeni yufka adı. */
function ratTask(N, k, say, a, b) {
  var w = k === 2 ? "iki" : "üç";
  var ex = k === 2 ? "3 × 1 × 1 ve 3 × 2 × 2" : "3 × 1 × 1 ve 3 × 3 × 3";
  var an = a.charAt(0).toUpperCase() + a.slice(1), bn = b.charAt(0).toUpperCase() + b.slice(1);
  var pos = b === "yeni" ? bn + " yufkanın" : bn + " yufkasının";
  return {
    k: "num", N: N, kk: k,
    data: [an + " yufkası " + N + " kişiye yetiyor.",
      pos + " yarıçapı, " + a + " yufkasının yarıçapının " + w + " katı."],
    ask: (b === "yeni" ? "Bu yeni yufka" : bn + " yufkası") + " kaç kişiye yeter?",
    ans: N * k * k, hm: ratHm(N, k), say: say,
    hs: ["Yarıçap " + w + " katına çıkınca alan nasıl değişir? Yarıçap 1 ve " + k +
      " iken alanları karşılaştır: " + ex + ".",
      "Yarıçap " + k + " katına çıkınca alan " + k + " × " + k + " = " + k * k + " katına çıkar.",
      "Alan " + k * k + " katı olduğuna göre kişi sayısı da " + k * k + " katı olur: " +
      N + " × " + k * k + " = ?"]
  };
}

/* Masa 1: oklava ile yarıçap bul, sonra yufkayı tabaklara dağıt ve bir payın alanını yaz. */
function genAyse(j, t, pv) {
  var r, D, A, n;
  if (j === 0) {
    r = pr(t); D = 2 * r;
    return { k: "okl", tier: t, r: r, D: D, say: "", hs: [
      "Oklava yarıçapı gösterir, çapı değil.",
      "Yarıçap, çapın yarısıdır. Çapı ikiye bölmelisin.",
      "Çap " + D + " cm ise yarıçap " + D + " ÷ 2 = ? cm olur. Oklavayı oraya getir."] };
  }
  r = pv.r; D = 2 * r; A = 3 * r * r; n = pickN(A, NA[t][0], NA[t][1], 16);
  return {
    k: "pay", tier: t, plates: true, lab: "çap = " + D + " cm", D: D, r: r, n: n,
    ask: "Bir payın alanı kaç cm²?",
    data: ["Yufkanın çapı: " + D + " cm", "Yufka " + n + " kişiye bölünecek."], ans: A / n,
    say: "Ayşe Teyze: “Yufka sacıma tam oturdu. Şimdi bu yufkanın bir yüzünü, alanları eşit " +
      "olacak şekilde " + n + " kişiye bölelim. Bir payın alanı kaç cm²? (π=3 olarak hesaplayalım.)”",
    hm: payHm(r, n, D),
    hs: ["Önce yufkanın tüm yüzünün alanını bulmalısın. Çap verilmiş, yarıçapı bulmak için " +
      "çapı ikiye böl.",
      "Yarıçap " + r + " cm. Alan = 3 × yarıçap × yarıçap = 3 × " + r + " × " + r + ".",
      "Yufkanın alanı " + A + " cm². Bunu " + n + " kişiye eşit böl: " + A + " ÷ " + n + " = ?"]
  };
}

/* Masa 2: dört masayı payın alanına göre sırala. */
function genSort(j, t) {
  var cs = [], g = 0, used, r, A, ns, n, nn, p, cap, ps, ok, q;
  while (g++ < 600) {
    cs = []; used = {};
    while (cs.length < 4) {
      r = pr(t); A = 3 * r * r; ns = [];
      for (n = 4; n <= 12; n++) if (A % n === 0) ns.push(n);
      if (!ns.length) continue;
      nn = ns[rnd(0, ns.length - 1)]; p = A / nn;
      if (used[p]) continue;
      used[p] = 1; cap = rand() < .5;
      cs.push({ lab: "Yufkanın " + (cap ? "çapı " + 2 * r : "yarıçapı " + r) + " cm, " + nn + " kişi var.",
        r: r, n: nn, val: cap ? 2 * r : r, cap: cap, pay: p, A: A });
    }
    ps = cs.map(function (c) { return c.pay; }).sort(function (a, b) { return a - b; });
    ok = true;
    for (q = 1; q < 4; q++) if (ps[q] / ps[q - 1] < 1.15) ok = false;
    if (ok) break;
  }
  var c0 = cs[0];
  return { k: "sort", tier: t, cards: cs, say: "", hs: [
    "Her masada önce yufkanın tüm alanını bul.",
    "Çapı verilen masada yarıçapı bulmak için çapı ikiye böl. Alan = 3 × yarıçap × yarıçap. " +
      "Sonra alanı kişi sayısına böl.",
    "Örnek (Masa A): yarıçap " + c0.r + " cm, alan 3 × " + c0.r + " × " + c0.r + " = " + c0.A +
      " cm², bir pay " + c0.A + " ÷ " + c0.n + " = " + c0.pay + " cm². Diğer üç masayı sen çöz."] };
}

/* Masa 3: yarıçap katlanınca kaç kişiye yeter. */
function genMuhtar(j, t) {
  var N = pick(NP[t]), x;
  if (!j) x = ratTask(N, 2, "", "ev", "yeni");
  else {
    x = ratTask(N, 3, "Muhtar Amca: “Misafirler çoğaldı! Ev yufkası " + N + " kişiye yetiyor. " +
      "Bu sefer yarıçapı üç katına çıkararak yeni bir yufka açtık. Her kişiye ev yufkasındaki " +
      "kadar yufka düşecek. Bu yufka kaç kişiye yeter? (π=3 olarak hesaplayalım.)”", "ev", "yeni");
  }
  x.tier = t;
  return x;
}

/* Masa 4: Zeynep'in defterindeki hata (tek görev). */
function genZeynep(j, t) {
  var r = pr(t), D = 2 * r;
  return {
    k: "fix", tier: t, q: "Zeynep, çapı " + D + " cm olan yufkanın alanını aşağıdaki gibi " +
      "hesaplamış. Hatalı sayıyı bul ve doğrusunu yaz.",
    line: ["3", "×", "" + r, "×", "" + D, "=", 3 * r * D + " cm²"], bad: 4, ans: r, say: "",
    hm: function (v) {
      return v === D ? "Çapı olduğu gibi yazmışsın, yarıçap çapın yarısıdır." : null;
    },
    hs: ["Dairenin alanı hesaplanırken yarıçap kendisiyle çarpılır. " +
      "Çarpımdaki sayılardan hangisi yarıçap değil?",
      "Yufkanın çapı " + D + " cm. Yarıçap, çapın yarısıdır: " + D + " ÷ 2 = ?",
      "Doğru işlem: 3 × " + r + " × ? Sorulan yere yarıçapı yaz."]
  };
}

/* Masa 5: meydan yufkası. */
function genMeydan(j, t) {
  var r, D, A, n, P, N;
  var x;
  if (j === 0) {
    r = pr(t); D = 2 * r; A = 3 * r * r; n = pickN(A, NY[t][0], NY[t][1]); P = A / n;
    return {
      k: "pay", tier: t, lab: "çap = " + D + " cm", D: D, r: r, P: P, n: n, ask: "Yufka kaç kişiye yeter?",
      data: ["Meydan yufkasının çapı: " + D + " cm", "Bir payın alanı: " + P + " cm²"], ans: n, say: "",
      hm: function (v) {
        return v === 3 * D * D / P ? "Çapı yarıçap sanmışsın. Yarıçap, çapın yarısıdır." :
          v === A ? "Bu yufkanın alanı. Kişi sayısı için alanı payın alanına bölmelisin." :
          v === P ? "Bu bir payın alanı, kişi sayısını soruyoruz." : null;
      },
      hs: ["Önce yufkanın tüm alanını bul. Çap verilmiş, yarıçapı bulmak için çapı ikiye böl.",
        "Yarıçap " + r + " cm. Alan = 3 × " + r + " × " + r + ".",
        "Alan " + A + " cm², bir pay " + P + " cm². Kişi sayısı: " + A + " ÷ " + P + " = ?"]
    };
  }
  N = pick(NP[t]);
  x = ratTask(N, 3, "Merve Usta: “Son soru! Meydanda şenlik var. Köy yufkası " + N +
    " kişiye yetiyor. Meydan yufkasının yarıçapı, köy yufkasının yarıçapının üç katı. Her kişiye " +
    "köy yufkasındaki kadar yufka düşerse meydan yufkası kaç kişiye yeter? (π=3 olarak hesaplayalım.)”",
    "köy", "meydan");
  x.tier = t;
  return x;
}

var G = [genAyse, genSort, genMuhtar, genZeynep, genMeydan];

/* st.all[masa][görev][kademe]: üç kademenin hepsi oyun başında üretilir. */
function ALL() {
  if (!st.all) {
    seedRng(st.seed);
    st.all = [];
    for (var i = 0; i < 5; i++) {
      var row = [], first = null;
      for (var j = 0; j < NT[i]; j++) {
        var v = [0, 1, 2].map(function (t) { return G[i](j, t, first); });
        if (j === 0) first = v[START(i)];
        row.push(v);
      }
      st.all.push(row);
    }
  }
  return st.all;
}
function tierOf(i, j, t) { return ALL()[i][j][Math.max(0, Math.min(2, t))]; }
