"use strict";
/* 02 Veri: görseller, masalar, diyaloglar. Yeni görseller eklenince yalnızca adlar değişir. */
var IM = {
  map: "assets/image-01.webp",
  ch: ["assets/image-02.webp", "assets/image-03.webp", "assets/image-04.webp",
    "assets/image-05.webp", "assets/image-06.webp"],
  lk: ["assets/image-07.webp", "assets/image-08.webp", "assets/image-09.webp",
    "assets/image-10.webp", "assets/image-11.webp"],
  op: ["assets/image-12.webp", "assets/image-13.webp", "assets/image-14.webp",
    "assets/image-15.webp", "assets/image-16.webp"]
};
var OB = {
  sac: "assets/image-17.webp", y0: "assets/image-18.webp", y1: "assets/image-19.webp",
  y2: "assets/image-20.webp", ok: "assets/image-21.webp", pg: "assets/image-22.webp",
  tz: "assets/image-23.webp", tb: "assets/image-24.webp", un: "assets/image-25.webp"
};
var AR = { sac: 1.1433, y0: 1.01, y1: 1.0233, y2: 1.02, ok: 13.3333, pg: 6.7742,
  tz: 1.031, tb: 1.2264, un: 1.1429 };
/* Yeni görsel grupları: dosyalar assets/ klasöründeyse true, yoksa false (false iken hiç istek
   atılmaz, yedek çizimler ve emojiler kullanılır). yildiz_dolu, yildiz_gumus, yildiz_bos henüz yok. */
var NEWIMG = { merve: true, tabak: true, rozet: true, yildiz: false, baslik: true, defter: true, koylu: true };
var U = 11.6, KS = 2.8;
var NM = ["Ayşe Teyze", "Hatice Abla", "Muhtar Amca", "Zeynep", "Merve Usta"];
var NT = [2, 1, 2, 1, 2];

var INTRO = [
  [4, "Hoş geldin çırak! Köyde şenlik var. Yufka ortak yenir, herkes eşit pay alır."],
  [4, "Yufka çok incedir, 1-2 mm kadar. Onu düz bir daire gibi düşünür, bir yüzünün alanına bakarız."],
  [4, "Gel tezgâhıma, yufkanın alanını nasıl bulduğumuzu birlikte keşfedelim."]
];

var M = [
  { n: "Ayşe Teyze’nin Masası", ch: 0, pr: 8, x: 23, y: 23, cx: 35, cy: 38,
    c: ["Yuwka", "Yufka sözü Orta Asya Türkçesindeki “yuwka”dan gelir, yumuşak ve nazik anlamına gelir."],
    thx: "Ayşe Teyze: “Eline sağlık çırağım, herkese eşit pay düştü!”",
    dlg: [
      [0, "Merve Usta, yufka sözü eskiden “yuwka” diye söylenirmiş, yumuşak ve nazik demekmiş!"],
      [4, "Doğru! Yufka nazikçe paylaşılır. Bugün kimse eksik kalmasın."],
      [0, "Çapı {D} cm olan yufkayı açalım. Sonra bu yufkanın bir yüzünü, alanları eşit olacak " +
        "şekilde kişilere bölelim. (π=3 olarak hesaplayalım.)"]
    ] },
  { n: "Hatice Abla’nın Masası", ch: 1, pr: 8, x: 78.5, y: 28, cx: 65, cy: 41,
    c: ["Mayasız ekmek", "Yufka mayasız yapılır ve uzun süre dayanır. Göçebe yaşamda çok işe yarardı."],
    thx: "Hatice Abla: “Sağ ol, her masanın payını doğru sıraladın!”",
    dlg: [
      [1, "Eskiden göçerken de yufka yapardık. Mayasız olduğu için uzun süre bozulmaz, " +
        "yolculukta bizimle gelirdi."],
      [4, "Uzun yolda yufka herkese yetmeli. Biz de bugün dört masada bir kişiye düşen alanı karşılaştıralım."],
      [1, "Dört masada da yufka, alanları eşit olacak şekilde kişilere bölünüyor. Her masada bir kişiye " +
        "düşen yufka alanı birbirinden farklı. Bir kişiye düşen alanı küçükten büyüğe sıralayalım. " +
        "(π=3 olarak hesaplayalım.)"]
    ] },
  { n: "Muhtar Amca’nın Masası", ch: 2, pr: 8, x: 15.5, y: 54, cx: 27, cy: 63,
    c: ["Oklava", "Dinlenmiş hamur, oklavayla istenen kalınlık ve büyüklükte açılır."],
    thx: "Muhtar Amca: “Misafirlerin hepsi doydu, eline sağlık!”",
    dlg: [
      [2, "Usta, dinlenmiş hamuru oklavayla istenen büyüklükte açar."],
      [4, "Büyük yufka, küçüğünden çok daha fazla kişiye yeter. Ne kadar fazla olduğunu hesaplayalım!"],
      [2, "Köye misafir geldi. Ev yufkası {N} kişiye yetiyor. Yarıçapı iki katına çıkararak yeni " +
        "bir yufka açtık. Her kişiye ev yufkasındaki kadar yufka düşecek. Bu yeni yufka kaç " +
        "kişiye yeter? (π=3 olarak hesaplayalım.)"]
    ] },
  { n: "Küçük Zeynep’in Masası", ch: 3, pr: 8, x: 87, y: 61, cx: 73, cy: 71,
    c: ["Sac ve pişirgeç", "Yufka sacda pişerken pişirgeç denen araçla çevrilir."],
    thx: "Zeynep: “Defterimi düzelttik, yufkam da güzel pişti!”",
    dlg: [
      [3, "Annem yufkayı sacda, pişirgeç denen aletle çeviriyor. Ben de defterime alanı hesapladım " +
        "ama bir yerde hata yapmışım!"],
      [4, "Defterine bakalım, bir hata olabilir."],
      [3, "Hatalı sayıya dokun, doğrusunu yaz. (π=3 olarak hesaplayalım.)"]
    ] },
  { n: "Büyük Şenlik Sofrası", ch: 4, pr: 8, x: 53.8, y: 84, cx: 62, cy: 93,
    c: ["İmece", "İnce ekmek yapma ve paylaşma geleneği UNESCO’nun somut olmayan kültürel miras " +
      "listesinde yer alır. Yufka imeceyle, birlikte yapılır."],
    thx: "Merve Usta: “Bütün köy doyacak, imece böyle olur!”",
    dlg: [
      [0, "Yufka imeceyle yapılır, komşular yufkayı paylaşır. Bu gelenek UNESCO listesinde bile!"],
      [4, "O yüzden meydana dev bir yufka açtık. Herkes eşit pay alacak."],
      [4, "Meydan yufkasının çapı {D} cm. Her payın alanı {P} cm² olacak. Yufka kaç kişiye " +
        "yeter? (π=3 olarak hesaplayalım.)"]
    ] }
];
