"use strict";
/* 09 Bitiş: toplam yıldız, rozetler, zorlanılan görevler (yalnızca cihazda), defter albümü, evde dene. */
var KL = { okl: "oklavayla yarıçap bulma", pay: "payın alanı ve kişi sayısı", sort: "payları sıralama",
  num: "yarıçap katlanınca kişi sayısı", fix: "hatalı işlemi bulma" };
var SRC = "Alyakut ve Küçükkömürler (2018); UNESCO somut olmayan kültürel miras listesi.";

function hardList() {
  var map = {}, out = [];
  st.hard.forEach(function (h) {
    var key = h.s + ":" + h.k;
    map[key] = map[key] || { s: h.s, k: h.k, p: 0 };
    map[key].p += h.w + h.h;
  });
  Object.keys(map).forEach(function (k) { out.push(map[k]); });
  out.sort(function (a, b) { return b.p - a.p; });
  return out.slice(0, 3);
}

V.end = function () {
  var total = 0, hl = hardList(), h;
  st.stars.forEach(function (x) { total += x || 0; });
  h = '<div class="talk"><img src="' + merveSrc("kutluyor") + '" alt="Merve Usta" style="height:200px">' +
    '<div class="bub">' +
    "Harikasın çırağım! Bütün köy doydu, şenlik başladı. Artık sen de bir yufka ustası çırağısın! 🏅" +
    '</div></div><div class="pn"><div class="bigstars" aria-hidden="true">⭐ ⭐ ⭐</div>' +
    "<h3>Toplam yıldız: " + total + " / 15</h3><p>";
  for (var i = 0; i < 5; i++) h += '<span class="bd">' + badgeImg(i) + "</span>";
  h += '<span class="bd pop">' + badgeImg(5) + "</span></p>" +
    '<p><small>5 masa rozeti ve final rozeti</small></p></div><div class="pn"><h3>En çok zorlandığın görevler</h3>';
  if (!hl.length) h += "<p>Hepsini zorlanmadan çözdün!</p>";
  else {
    h += '<ol class="lst">' + hl.map(function (x) {
      return "<li>" + M[x.s].n + ": " + KL[x.k] + "</li>";
    }).join("") + "</ol>";
  }
  h += "<small>Bu liste yalnızca bu cihazda tutulur, hiçbir yere gönderilmez.</small></div>" +
    '<div class="pn"><h3>📒 Defter kartları <span class="tag">Kaynak</span></h3>' +
    st.deft.map(function (c) { return "<p><b>" + c[0] + ":</b> " + c[1] + "</p>"; }).join("") +
    "<small>Kaynak: " + SRC + "</small><br><small>Masalar, karakterler ve diyaloglar oyun kurgusudur." +
    "</small></div>" +
    '<div class="pn"><h3>🏠 Evde dene</h3><p>Bir tabağın ya da yufkanın çapını ölç, alanını hesapla.</p></div>' +
    '<p><button class="btn" id="rp">Yeniden oyna</button></p>';
  return h;
};
A.end = function () {
  S.win();
  /* Yıldızlar ekran açılır açılmaz dökülür (hareketi azalt açıkken yalnızca üstteki yıldız şeridi görünür). */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (var i = 0; i < 44; i++) {
      var e = document.createElement("span");
      e.className = "cf"; e.textContent = i % 5 === 4 ? "🫓" : "⭐";
      e.style.left = Math.random() * 94 + "%"; e.style.animationDelay = (Math.random() * 0.5) + "s";
      e.style.animationDuration = (2.2 + Math.random() * 1.6) + "s";
      document.body.appendChild(e);
      setTimeout(function (x) { x.remove(); }, 5000, e);
    }
  }
  $("#rp").onclick = function () { newGame(true); st.s = "map"; render(); };
};
