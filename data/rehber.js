// Ada rehberi: adalar için önemli telefonlar, tek liste (elle girilir).
// Yalnızca resmi kaynaklardan doğrulanan bilgiler girilir; kaynak ve kontrol tarihi "kaynaklar"da yazar.
// Nöbetçi eczaneler ayrı dosyada: data/eczane.js (scripts/eczane-guncelle.ps1 her gün otomatik çeker).
//
// Telefon kalemi: { ad, tel, not, en: { ad, not } }  (en: İngilizce görünen ad, isteğe bağlı)  (tel: "0266 885 50 06" gibi; birden çok numara "|" ile ayrılır)

window.REHBER_VERISI = {
  guncelleme: "2026-11-25",

  // Her yerde geçerli acil numaralar
  acil: [
    { ad: "Acil Çağrı (ambulans, itfaiye, polis, jandarma)", tel: "112", en: { ad: "Emergency (ambulance, fire, police, gendarmerie)" } },
    { ad: "Sahil Güvenlik", tel: "158", en: { ad: "Coast Guard" } },
    { ad: "Sağlık Bakanlığı bilgi hattı (hastane, eczane)", tel: "182", en: { ad: "Ministry of Health line (hospitals, pharmacies)" } }
  ],

  gruplar: [
    { baslik: "Sağlık", en: { baslik: "Health" }, kalemler: [
      { ad: "Marmara Süleyman İlik İlçe Devlet Hastanesi", tel: "0266 885 60 60", not: "Okullar Mahallesi Aba Sokak No:100, Marmara Adası", en: { ad: "Marmara Süleyman İlik District State Hospital" } },
      { ad: "Avşa Aile Sağlığı Merkezi (sağlık ocağı)", tel: "0266 896 12 62", not: "Avşa Mahallesi", en: { ad: "Avşa Family Health Centre (clinic)" } }
    ] },
    { baslik: "Güvenlik ve deniz", en: { baslik: "Security and sea" }, kalemler: [
      { ad: "Marmara İlçe Jandarma Komutanlığı", tel: "0266 885 56 16", en: { ad: "Marmara District Gendarmerie Command" } },
      { ad: "Marmara İlçe Emniyet Amirliği", tel: "0266 885 61 78", en: { ad: "Marmara District Police Office" } },
      { ad: "Kıyı Emniyet", tel: "0266 885 56 20", en: { ad: "Coastal Safety (Kıyı Emniyeti)" } },
      { ad: "Marmara Liman Başkanlığı", tel: "0266 885 59 95", en: { ad: "Marmara Harbour Master" } }
    ] },
  ],

  en: { not: "Marmara, Avşa and Ekinlik belong to Marmara district; Paşalimanı belongs to Erdek district. No separate health unit is listed for Paşalimanı; in an emergency call 112." },
  not: "Marmara, Avşa ve Ekinlik Marmara ilçesine, Paşalimanı Erdek ilçesine bağlıdır. Paşalimanı için ayrı bir sağlık birimi listelenmiyor; acil durumda 112'yi arayın.",

  kaynaklar: [
    { ad: "Marmara Süleyman İlik İlçe Devlet Hastanesi · Adres ve Telefon", url: "https://suleymanilikdh.saglik.gov.tr/TR-1018598/adres-ve-telefon.html", tarih: "2026-11-25" },
    { ad: "Marmara Belediyesi · Önemli Telefonlar", url: "https://www.marmara.bel.tr/sayfalar/onemli-telefonlar", tarih: "2026-11-25" },
    { ad: "Balıkesir İl Sağlık Müdürlüğü · Aile Sağlığı Merkezleri", url: "https://balikesirism.saglik.gov.tr/TR-128167/aile-sagligi-merkezleri-asm.html", tarih: "2026-11-25" }
  ]
};
