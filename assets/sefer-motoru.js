// Sefer arama motoru: tarifelerden "A'dan B'ye, şu gün hangi seferler var" hesabı.
// Arayüzden bağımsızdır; hem web sitesi hem ileride mobil uygulama aynı dosyayı kullanır.
// Tarayıcıda window.SeferMotoru olarak, Node/uygulama paketlerinde require/import ile kullanılır.
//
// Tüm fonksiyonlar sefer verisini (data/seferler.js veya api/v1/seferler.json) parametre olarak alır.
// Gün numaraları: 0=Pazartesi ... 6=Pazar.
// filtre: { kapaliFirmalar: ["gestas", ...], sadeceArac: true/false } (isteğe bağlı)

(function (kok, fabrika) {
  if (typeof module === "object" && module.exports) module.exports = fabrika();
  else kok.SeferMotoru = fabrika();
})(typeof self !== "undefined" ? self : this, function () {

  // "dongu" tipi: A'daki her kalkış için sonraki ilk B durağı.
  // Arada gemi yine A'ya uğruyorsa daha geç A kalkışı kullanılır.
  function donguAra(hat, gun, a, b) {
    const saat = hat.saatler[gun], d = hat.duraklar, sonuc = [];
    if (!saat) return sonuc;
    for (let i = 0; i < d.length; i++) {
      if (d[i] !== a || !saat[i]) continue;
      for (let j = i + 1; j < d.length; j++) {
        if (!saat[j]) continue;
        if (d[j] === a) break;
        if (d[j] === b) {
          const ara = [];
          for (let k = i + 1; k < j; k++) if (saat[k]) ara.push(d[k]);
          sonuc.push({ hat, kalkis: saat[i], varis: saat[j], varisKesin: j === d.length - 1, ara });
          break;
        }
      }
    }
    return sonuc;
  }

  // "kalkislar" tipi: A'dan kalkan ve uğrak listesinde B olan seferler (varış saati tarifede yok).
  function kalkisAra(hat, gun, a, b) {
    return hat.kalkislar
      .filter(s => s.gunler.includes(gun) && s.kalkis === a && s.duraklar.includes(b))
      .map(s => ({ hat, kalkis: s.saat, varis: null, ara: s.duraklar.slice(0, s.duraklar.indexOf(b)), sonra: s.duraklar.slice(s.duraklar.indexOf(b) + 1) }));
  }

  // "seferler" tipi: her seferde A'dan sonraki ilk B. Arada yine A varsa daha geç A kullanılır.
  function seferlerAra(hat, gun, a, b) {
    const sonuc = [];
    hat.seferler.filter(s => s.gunler.includes(gun)).forEach(s => {
      const d = s.duraklar;
      for (let i = 0; i < d.length - 1; i++) {
        if (d[i][0] !== a) continue;
        for (let j = i + 1; j < d.length; j++) {
          if (d[j][0] === a) break;
          if (d[j][0] === b) {
            sonuc.push({ hat, kalkis: d[i][2], varis: d[j][1], varisKesin: true, gemi: s.gemi,
              ara: d.slice(i + 1, j).map(x => x[0]) });
            break;
          }
        }
      }
    });
    return sonuc;
  }

  const ARAYICILAR = { dongu: donguAra, kalkislar: kalkisAra, seferler: seferlerAra };
  const siraSaati = s => s.kalkis || s.varis || "99:99";

  // Filtreye göre gösterilecek hatlar
  function aktifHatlar(veri, filtre) {
    const f = filtre || {}, kapali = f.kapaliFirmalar || [];
    return veri.hatlar.filter(h => !kapali.includes(h.id) && (!f.sadeceArac || h.arac));
  }

  // A -> B, seçilen gün: tüm firmaların seferleri, kalkış saatine göre sıralı
  function seferBul(veri, gun, a, b, filtre) {
    return aktifHatlar(veri, filtre)
      .flatMap(h => ARAYICILAR[h.tip] ? ARAYICILAR[h.tip](h, gun, a, b) : [])
      .sort((x, y) => siraSaati(x).localeCompare(siraSaati(y)));
  }

  // Seçilen gün A'dan sefer bulunan varış iskeleleri (Set)
  function gidilebilir(veri, gun, a, filtre) {
    const hedef = new Set();
    Object.keys(veri.iskeleler).forEach(b => { if (b !== a && seferBul(veri, gun, a, b, filtre).length) hedef.add(b); });
    return hedef;
  }

  // Tarifelerde geçen tüm iskele kodları, iskele adına göre sıralı
  function tumIskeleler(veri) {
    const s = new Set();
    veri.hatlar.forEach(h => {
      if (h.tip === "dongu") h.duraklar.forEach(d => s.add(d));
      else if (h.tip === "kalkislar") h.kalkislar.forEach(k => { s.add(k.kalkis); k.duraklar.forEach(d => s.add(d)); });
      else if (h.tip === "seferler") h.seferler.forEach(k => k.duraklar.forEach(d => s.add(d[0])));
    });
    const ad = k => veri.iskeleler[k] || k;
    return [...s].sort((x, y) => ad(x).localeCompare(ad(y), "tr"));
  }

  // Bir seferde aranacak numara: kalkış iskelesinin gişesi, yoksa firmanın genel numarası.
  // Sonuç: { numara, etiket, tel } (tel: "tel:" bağlantısında kullanılacak biçim) ya da null
  function seferTelefonu(veri, hat, iskele) {
    const t = hat.telefon || {};
    let numara, etiket;
    if (t.iskele && t.iskele[iskele]) { numara = t.iskele[iskele]; etiket = `${veri.iskeleler[iskele] || iskele} gişe`; }
    else if (t.genel) { numara = t.genel; etiket = t.genelAd || ""; }
    else return null;
    // "0541 960 99 33" -> +905419609933, "444 0 752" -> 4440752
    const rakam = numara.replace(/\D/g, "");
    return { numara, etiket, tel: rakam.startsWith("0") ? "+90" + rakam.slice(1) : rakam };
  }

  // Bugünün gün numarası (0=Pazartesi)
  const bugunGun = (tarih) => ((tarih || new Date()).getDay() + 6) % 7;

  // "2026-11-25T21:56" -> "25.11.2026"
  const trTarih = s => s ? s.slice(0, 10).split("-").reverse().join(".") : "";

  // Firmaların sitesinden saatte bir çekilen tarifeleri (data/tarifeler.js) elle girilmiş verinin üzerine uygular.
  // Okunamayan firmada elle girilmiş saatler kalır ve hat.uyari ile kullanıcıya not gösterilir.
  // --- Güvenlik: firmaların sitesinden otomatik gelen veriyi kullanmadan önce temizle ---
  // data/tarifeler.js başka sitelerden okunur; o siteler ele geçirilse bile buradan sayfaya kod sızmasın diye
  // saatler, iskele kodları, renkler ve bağlantılar beklenen biçimde değilse atılır, metinler kısaltılır.
  // (Sayfalar ayrıca her metni HTML'e yazarken kaçışlar; bu ikinci bir korumadır. Mobil uygulama da bu dosyayı kullanır.)
  const SAAT = /^([01]\d|2[0-3]):[0-5]\d$/;
  const KOD = /^[A-Z]{2,24}$/;
  const temizSaat = x => (typeof x === "string" && SAAT.test(x) ? x : null);
  const temizKod = x => (typeof x === "string" && KOD.test(x) ? x : null);
  const temizMetin = (x, n) => (x == null ? "" : String(x).replace(/[<>"`]/g, "").replace(/\s+/g, " ").trim().slice(0, n || 80));
  const temizRenk = x => (typeof x === "string" && /^#[0-9a-fA-F]{3,8}$/.test(x) ? x : "#5d6b78");
  const temizUrl = x => { try { const u = new URL(String(x)); return u.protocol === "https:" ? u.href : ""; } catch (e) { return ""; } };
  const temizGunler = g => (Array.isArray(g) ? g.filter(n => Number.isInteger(n) && n >= 0 && n <= 6) : []);
  function temizSeferler(liste) {
    return (Array.isArray(liste) ? liste : []).map(sf => ({
      gunler: temizGunler(sf && sf.gunler),
      gemi: temizMetin(sf && sf.gemi, 60),
      duraklar: (Array.isArray(sf && sf.duraklar) ? sf.duraklar : [])
        .map(d => Array.isArray(d) ? [temizKod(d[0]), temizSaat(d[1]), temizSaat(d[2])] : [null, null, null])
        .filter(d => d[0])
    })).filter(sf => sf.duraklar.length >= 2 && sf.gunler.length);
  }
  function temizTarife(t) {
    const k = {};
    if (!t || typeof t !== "object") return k;
    k.durum = ["ok", "eski", "hata", "yeni-gorsel", "sezon-disi"].includes(t.durum) ? t.durum : "hata";
    if (typeof t.sonBasarili === "string" && /^\d{4}-\d{2}-\d{2}/.test(t.sonBasarili)) k.sonBasarili = t.sonBasarili.slice(0, 16);
    if (Array.isArray(t.duraklar) && Array.isArray(t.saatler)) {
      k.duraklar = t.duraklar.map(temizKod);
      k.saatler = t.saatler.map(gun => (Array.isArray(gun) ? gun.map(temizSaat) : []));
      if (k.duraklar.includes(null)) { delete k.duraklar; delete k.saatler; }
    }
    if (Array.isArray(t.seferler)) k.seferler = temizSeferler(t.seferler);
    return k;
  }
  function temizEkHat(h) {
    if (!h || typeof h !== "object" || !/^[a-z0-9-]{2,20}$/.test(h.id || "")) return null;
    return {
      id: h.id, tip: "seferler", isletmeci: temizMetin(h.isletmeci, 40), renk: temizRenk(h.renk), arac: !!h.arac,
      ad: temizMetin(h.ad, 60), aciklama: temizMetin(h.aciklama, 160), tarife: temizMetin(h.tarife, 160),
      kaynak: temizUrl(h.kaynak), bilet: temizUrl(h.bilet),
      telefon: h.telefon ? { genel: temizMetin(h.telefon.genel, 20), genelAd: temizMetin(h.telefon.genelAd, 40), iskele: {} } : undefined,
      seferler: temizSeferler(h.seferler)
    };
  }

  function tarifeUygula(veri, tarifeHam) {
    if (!tarifeHam || !tarifeHam.hatlar) return veri;
    const tarife = {
      guncelleme: typeof tarifeHam.guncelleme === "string" ? tarifeHam.guncelleme.slice(0, 16) : "",
      hatlar: Object.fromEntries(Object.entries(tarifeHam.hatlar).map(([id, t]) => [id, temizTarife(t)])),
      ekHatlar: (Array.isArray(tarifeHam.ekHatlar) ? tarifeHam.ekHatlar : []).map(temizEkHat).filter(Boolean),
      ekIskeleler: Object.fromEntries(Object.entries(tarifeHam.ekIskeleler || {})
        .filter(([k]) => KOD.test(k)).map(([k, v]) => [k, temizMetin(v, 60)]))
    };
    const hatlar = veri.hatlar.map(h => {
      const t = tarife.hatlar[h.id];
      if (!t) return h;
      const k = Object.assign({}, h, { tarifeDurum: t.durum });
      if (t.durum === "ok" || t.durum === "eski") {
        if (h.tip === "dongu" && t.duraklar && t.saatler) { k.duraklar = t.duraklar; k.saatler = t.saatler; }
        if (h.tip === "seferler" && t.seferler) k.seferler = t.seferler;
      }
      if (t.durum === "ok" && h.tip !== "kalkislar") k.tarife = "Firmanın sitesinden saatte bir otomatik alınır";
      if (t.durum === "eski") k.uyari = `Tarife ${trTarih(t.sonBasarili)} tarihinde firmanın sitesinden alındı; kesin saat için firmayı arayın.`;
      if (t.durum === "hata") k.uyari = "Tarife şu an firmanın sitesinden alınamadı; kesin saat için firmayı arayın.";
      if (t.durum === "yeni-gorsel") k.uyari = "Firma yeni bir tarife yayımladı, bu saatler henüz güncellenmedi; kesin saat için firmayı arayın.";
      // İngilizce karşılığı (site/uygulama İngilizce açıldığında)
      if (t.durum === "eski") k.uyariEn = `Timetable taken from the operator's website on ${trTarih(t.sonBasarili)}; call the operator for exact times.`;
      if (t.durum === "hata") k.uyariEn = "The timetable could not be retrieved from the operator's website right now; call the operator for exact times.";
      if (t.durum === "yeni-gorsel") k.uyariEn = "The operator has published a new timetable and these times have not been updated yet; call the operator for exact times.";
      return k;
    });
    // Sezonluk firmalar (İDO): data/seferler.js'te olmayan, tamamen siteden gelen hatlar ve iskeleleri
    (tarife.ekHatlar || []).forEach(h => { if (!hatlar.some(x => x.id === h.id)) hatlar.push(Object.assign({ tarifeDurum: "ok" }, h)); });
    const iskeleler = Object.assign({}, veri.iskeleler, tarife.ekIskeleler || {});
    return Object.assign({}, veri, { hatlar, iskeleler, guncelleme: tarife.guncelleme ? tarife.guncelleme.slice(0, 10) : veri.guncelleme });
  }

  // --- Takip edilen yön için iptal/ek sefer duyurusu eşleştirme ---
  // Duyurular serbest metin olduğu için yaklaşık eşleşir: duyuru, o yönde sefer yapan bir firmadan (ya da İDO'dan)
  // gelmeli, sefer durumu bildirmeli (iptal, ek sefer, hava muhalefeti...) ve kalkış ya da varış iskelesinin adını içermeli.

  const normal = s => String(s || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
  // Kelime başında aranır ("Erdek seferleri" içindeki "ek sefer" eşleşmesin)
  const SEFER_DURUMU = /\b(iptal|ek sefer|yapilama|yapilmay|muhalefet|firtina|ertelen|gecik|rotar|durduruldu|kaldirildi)/;
  const EK_ADLAR = { BALIKLI: ["Balıklı", "Paşalimanı"] };

  // Duyurularda aranacak iskele adları: "Saraylar (Marmara Adası)" -> ["Saraylar"]
  const iskeleAdlari = (veri, k) => [(veri.iskeleler[k] || k).split("(")[0].trim(), ...(EK_ADLAR[k] || [])];

  // Takip kaydı: yön, o yönde sefer yapan firmalar ve aranacak adlar (service worker sefer verisi olmadan kullanır)
  function takipBilgisi(veri, a, b) {
    const firmalar = new Set();
    for (let g = 0; g < 7; g++) seferBul(veri, g, a, b).forEach(s => firmalar.add(s.hat.isletmeci));
    return { nereden: a, nereye: b, ad: `${veri.iskeleler[a] || a} → ${veri.iskeleler[b] || b}`,
      firmalar: [...firmalar], adlar: [...new Set([...iskeleAdlari(veri, a), ...iskeleAdlari(veri, b)])] };
  }

  // Kısa ve kararlı bir özet (aynı duyuruyu ikinci kez bildirmemek için)
  const ozet = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) | 0; return (h >>> 0).toString(36); };

  // Duyuru tarihini "YYYY-AA-GG" yapar ("2026-12-03", "2026-12-03T10:00", "03.12.2026" ...); yoksa ""
  function duyuruGunu(tarih) {
    const s = String(tarih || "");
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = s.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);
    return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
  }
  // Cihazın yerel saatine göre bugünün tarihi: "YYYY-AA-GG"
  const bugunTarih = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  function duyuruEslesir(takip, duyuruVeri) {
    const sonuc = [];
    if (!duyuruVeri || !duyuruVeri.firmalar) return sonuc;
    const adlar = takip.adlar.map(normal);
    const bugun = bugunTarih();
    duyuruVeri.firmalar.forEach(f => {
      if (f.durum !== "ok" || !(takip.firmalar.includes(f.isletmeci) || f.isletmeci === "İDO")) return;
      f.duyurular.forEach(d => {
        // Geçmiş günlere ait ya da firmanın sitesinden kalkmış duyurular (arşivdekiler) uyarı vermez
        const gun = duyuruGunu(d.tarih);
        if (gun ? gun < bugun : d.aktif === false) return;
        const metin = normal(`${d.tur} ${d.baslik} ${d.metin}`);
        if (!SEFER_DURUMU.test(metin) || !adlar.some(x => metin.includes(x))) return;
        sonuc.push({ isletmeci: f.isletmeci, renk: f.renk, tur: d.tur, baslik: d.baslik, metin: d.metin, tarih: d.tarih,
          anahtar: `${f.isletmeci}|${ozet(d.baslik + d.metin)}` });
      });
    });
    return sonuc;
  }

  // --- Firma bazlı iptal/ek sefer bildirimleri ---
  // Kullanıcı bildirim almak istediği firmaları seçer; o firmaların güncel duyuruları (bugün ve sonrası ya da
  // firmanın sitesinde hâlâ duran tarihsiz duyurular) bildirilir. Aşağıdaki duyurular hiç bildirilmez.
  const BILDIRIM_HARIC = [
    // CNR RoRo'nun sitesinde sürekli duran tanıtım şeridi, sefer durumu bildirmiyor
    { isletmeci: "CNR RoRo", metin: /adalarimiza yeni hat cnr ?roro/ }
  ];
  const bildirimHaric = (isletmeci, d) =>
    BILDIRIM_HARIC.some(h => h.isletmeci === isletmeci && h.metin.test(normal(`${d.baslik} ${d.metin}`)));

  function bildirimDuyurulari(duyuruVeri, firmalar) {
    const sonuc = [];
    if (!duyuruVeri || !duyuruVeri.firmalar || !firmalar || !firmalar.length) return sonuc;
    const bugun = bugunTarih();
    duyuruVeri.firmalar.forEach(f => {
      if (f.durum !== "ok" || !firmalar.includes(f.isletmeci)) return;
      f.duyurular.forEach(d => {
        const gun = duyuruGunu(d.tarih);
        if (gun ? gun < bugun : d.aktif === false) return;
        if (bildirimHaric(f.isletmeci, d)) return;
        sonuc.push({ isletmeci: f.isletmeci, renk: f.renk, tur: d.tur, baslik: d.baslik, metin: d.metin, tarih: d.tarih,
          anahtar: `${f.isletmeci}|${ozet((d.gorsel || "") + d.baslik + d.metin)}` });
      });
    });
    return sonuc;
  }

  return { bildirimDuyurulari, bildirimHaric, donguAra, kalkisAra, seferlerAra, ARAYICILAR, aktifHatlar, seferBul, gidilebilir, tumIskeleler, seferTelefonu, bugunGun, tarifeUygula,
    takipBilgisi, duyuruEslesir, duyuruGunu, bugunTarih };
});
