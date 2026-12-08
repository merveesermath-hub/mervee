# Merve Usta’nın Yufka Şenliği

7. sınıf, dairenin alanı (π = 3). Derleme yok, kütüphane yok: statik dosyalar.

## Dosyalar

- `index.html`: JavaScript dosyalarını sırayla yükler. Sıra önemlidir.
- `css/style.css`: tüm stiller.
- `js/01-core.js`: kısayollar, tohumlu rastgele sayı, kayıt, ses, sürükleme.
- `js/02-data.js`: görsel adları, masalar, diyaloglar, defter kartları, `NEWIMG` anahtarı.
- `js/03-geo.js`: dilim şekli, daire ve dikdörtgen yerleşimi.
- `js/04-tasks.js`: görev üreticileri, üç zorluk kademesi.
- `js/05-screens.js`: başlık, harita, görev ekranı.
- `js/06-logic.js`: cevap kontrolü, ipucu, yıldız, pişirme.
- `js/07-kesif.js`: keşif bölümü.
- `js/08-plates.js`: Ayşe Teyze’nin tabak dağıtımı.
- `js/09-end.js`: bitiş özeti ve albüm.
- `js/10-main.js`: başlangıç.
- `tools/smoke.js`: duman testi.

## Oyun akışı

Başla, açılış diyaloğu, zorunlu keşif, harita (5 masa), her masada diyalog ve görevler,
Zeynep masasında pişirme, defter kartı, bitiş.

- Sayılar oyun başında bir tohumdan bir kez üretilir ve oyun boyunca sabit kalır.
  “Yeniden oyna” yeni tohum üretir. Yanlış cevapta yeni sayı gelmez.
- Her görev için kolay, orta, zor sayılar önceden üretilir. Masanın ilk görevi kolay ya da
  orta başlar. İpucusuz çözen öğrenciye ikinci görev bir kademe zor, iki ya da daha fazla
  ipucu gerektirene bir kademe kolay gelir.
- İlerleme, yıldızlar ve zorlanılan görevler yalnızca cihazın `localStorage` alanında tutulur,
  hiçbir yere gönderilmez. Depolama kapalıysa oyun yine çalışır.

## Görseller

`assets/` içinde eski görseller (`image-01` ... `image-25`) ve yeni görseller var:
`merve_mutlu`, `merve_dusunceli`, `merve_saskin`, `merve_kutluyor`, `merve_ipucu`, `merve_cesaret`,
`tabak_bos`, `tabak_yufkali`, `rozet_1` ... `rozet_6`, `baslik_arkaplan` (kapak), `defter`.
Hepsi `.webp`, her biri 300 KB altında.

`js/02-data.js` içindeki `NEWIMG` grup grup açılıp kapanır. Bir grubun dosyaları yoksa `false` yap,
hiç istek atılmaz ve yedek çizim ya da emoji kullanılır. `yildiz_dolu`, `yildiz_gumus`, `yildiz_bos`
henüz eklenmedi, bu yüzden `yildiz: false`. Eklediğinde `true` yap.

Keşif akışı: dilimleri diz, çevre geçişi, dilim sayısı sürgüsü, daire ⇄ dikdörtgen sürgüsü (kendiliğinden
ilerler), kenarlara dokun (kendiliğinden ilerler), kartlar (kendiliğinden ilerler), özet.

## Güncelleme adımları (GitHub Pages)

1. Dosyaları değiştir ya da ekle.
2. Terminalde `node tools/smoke.js` çalıştır. “Duman testi geçti” yazmalı.
3. Değişiklikleri commit’le ve ana dala gönder.
4. Birkaç dakika sonra sayfayı sert yenile (Ctrl+Shift+R, telefonda sekmeyi kapat-aç).

## Test listesi

Her cihazda: konsolda hata yok, “undefined” ya da NaN görünmüyor.

PC fare:

- Keşif: 8 dilimi sürükle, yanlış izde bırakınca geri döner. Sürgülerle 200 dilime çık.
- Dilim sürgüsü ve daire ⇄ dikdörtgen sürgüsü akıcı. Üç kenara dokun. Kartları sırala.
- Tab ile dilimlere, izlere, kenarlara ve kartlara git. Enter ile seç. Odak halkası görünür.
- Oklava: fare ile sürükle ve ok tuşlarıyla ayarla. Pişirgeç: sürükle ve Enter.

Android telefon (dikey ve yatay):

- Keşifte dilimi sürüklerken sayfa kaymıyor. Dokun-yerleştir de çalışıyor.
- 200 dilimde sürgü takılmıyor.
- Zeynep’in hatalı işlem satırı dikey ekranda taşmıyor.
- Yazı boyutu (Aa) küçük, orta, büyük arasında değişiyor.

iPhone (Safari):

- Keşifte sürükleme sırasında sayfa kaymıyor, dilim parmağı izliyor.
- Tam ekran düğmesi hata vermeden devam ediyor (iPhone tam ekranı desteklemeyebilir).
- Sesler ilk dokunuştan sonra çalıyor.

Tablet:

- Keşifte sahne ve panel yan yana, dokunmatik sürükleme ve dokun-yerleştir çalışıyor.
- Ayşe Teyze’de tabaklar ve dilimler rahat dokunulacak boyutta.

Tüm cihazlar:

- Sayfayı yenile: başlıkta “Devam et” çıkıyor, “Yeniden başla” iki dokunuşla siliyor.
- Cihazın “hareketi azalt” ayarı açıkken animasyonlar duruyor.
