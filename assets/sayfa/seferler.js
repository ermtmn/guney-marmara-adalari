// index.html sayfasının betiği. Sayfanın içine gömülü değil, ayrı dosyada: içerik güvenlik politikası (CSP)
// yalnızca bu siteden gelen betiklere izin verir; sayfaya sızdırılmaya çalışılan kod bu yüzden çalışmaz.
const { L } = window.Dil;
const GUNLER = Dil.sec(["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"],
  ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);
// Elle girilmiş veri (data/seferler.js) + firmaların sitesinden saatte bir çekilen tarifeler (data/tarifeler.js)
const veri = window.SeferMotoru.tarifeUygula(window.SEFER_VERISI, window.TARIFE_VERISI);
const iskeleler = veri.iskeleler;
const ad = k => Dil.yer(iskeleler[k] || k);
// HTML'e yazılacak her dış veri kaçışlanır (iskele adları, gemi adları vb. firmaların sitesinden gelir)
const kacis = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const adH = k => kacis(ad(k));
// Bağlantılar yalnızca https ise kullanılır (javascript: vb. engellenir)
const guvenliUrl = u => { try { const x = new URL(String(u)); return x.protocol === "https:" ? x.href : "#"; } catch (e) { return "#"; } };
const sayi = n => (n !== null && n !== "" && Number.isFinite(+n) ? +n : "–");
const $ = id => document.getElementById(id);

const durum = {
  nereden: "ERDEK", nereye: "AVSA",
  gun: window.SeferMotoru.bugunGun(),
  seciliFirmalar: [], kapaliFirmalar: []
};
// Firma filtresi: hiçbiri seçili değilse hepsi görünür; seçilenler varsa yalnız onlar.
// Sefer motoru "kapalı firmalar" listesiyle çalıştığı için seçimden türetilir.
const firmaFiltresiUygula = () => {
  const tumu = veri.hatlar.map(h => h.id);
  durum.seciliFirmalar = durum.seciliFirmalar.filter(id => tumu.includes(id));
  durum.kapaliFirmalar = durum.seciliFirmalar.length ? tumu.filter(id => !durum.seciliFirmalar.includes(id)) : [];
};

// Kayıtlı seçimleri geri yükle (yalnızca bu tarayıcıda)
try {
  const k = JSON.parse(localStorage.getItem("adalar-secim") || "null");
  if (k && iskeleler[k.nereden] && iskeleler[k.nereye]) { durum.nereden = k.nereden; durum.nereye = k.nereye; }
  if (k && Array.isArray(k.seciliFirmalar)) durum.seciliFirmalar = k.seciliFirmalar;
} catch (e) {}
firmaFiltresiUygula();
// Başka sayfadan gelen seçim: index.html?nereden=ERDEK&nereye=AVSA
const adresParam = new URLSearchParams(location.search);
if (iskeleler[adresParam.get("nereden")]) durum.nereden = adresParam.get("nereden");
if (iskeleler[adresParam.get("nereye")]) durum.nereye = adresParam.get("nereye");
// Paylaşılan sefer bağlantısı belirli bir günü açar: &gun=0..6 (0=Pazartesi)
const adresGun = /^[0-6]$/.test(adresParam.get("gun") || "") ? +adresParam.get("gun") : null;
if (adresGun !== null) durum.gun = adresGun;

// Bir seferde gösterilecek numara (hesap assets/sefer-motoru.js'te)
function seferTelefonu(hat, iskele) {
  const t = Motor.seferTelefonu(veri, hat, iskele);
  const etiket = t && t.etiket ? Dil.yer(t.etiket === "Çağrı merkezi" ? L(t.etiket, "Call centre") : t.etiket) : "";
  return t ? `<a class="tel" href="tel:${kacis(String(t.tel).replace(/[^\d+]/g, ""))}">📞 ${etiket ? kacis(etiket) + ": " : ""}${kacis(t.numara)}</a>` : "";
}

const aracRozet = h => h.arac
  ? `<span class="badge car">🚗 ${L("Araç da Taşır", "Takes Vehicles")}</span>`
  : `<span class="badge foot">🚶 ${L("Yalnız Yolcu", "Passengers Only")}</span>`;

// --- Sefer arama: assets/sefer-motoru.js (mobil uygulama da aynı dosyayı kullanır) ---
const Motor = window.SeferMotoru;
const seferBul = (gun, a, b) => Motor.seferBul(veri, gun, a, b, durum);
const gidilebilir = (gun, a) => Motor.gidilebilir(veri, gun, a, durum);
const tumIskeleler = () => Motor.tumIskeleler(veri);

// --- Arayüz ---

function kur() {
  $("nereden").innerHTML = tumIskeleler().map(k => `<option value="${kacis(k)}">${adH(k)}</option>`).join("");
  $("nereden").value = durum.nereden;
  ["nereden", "nereye"].forEach(alan => {
    $(alan).onchange = e => { durum[alan] = e.target.value; ciz(); };
  });

  $("gunler").innerHTML = GUNLER.map((g, i) =>
    `<button type="button" class="chip" data-gun="${i}">${g}</button>`).join("");
  $("gunler").onclick = e => {
    const b = e.target.closest("[data-gun]");
    if (b) { durum.gun = +b.dataset.gun; ciz(); }
  };

  $("filtreler").innerHTML = veri.hatlar.map(h =>
    `<button type="button" class="chip op" data-firma="${kacis(h.id)}" style="--opc:${kacis(h.renk)}"><span class="dot"></span>${kacis(h.isletmeci)}</button>`).join("");
  $("filtreler").onclick = e => {
    const f = e.target.closest("[data-firma]");
    if (f) {
      const id = f.dataset.firma, i = durum.seciliFirmalar.indexOf(id);
      i >= 0 ? durum.seciliFirmalar.splice(i, 1) : durum.seciliFirmalar.push(id);
      firmaFiltresiUygula(); ciz();
    }
  };

  $("degistir").onclick = () => {
    if (!durum.nereye) return;
    [durum.nereden, durum.nereye] = [durum.nereye, durum.nereden];
    $("nereden").value = durum.nereden; $("nereye").value = durum.nereye; ciz();
  };


  // Sefer kartlarındaki "Takvime Ekle" / "Paylaş" düğmeleri
  $("sonuclar").onclick = e => {
    if (e.target.closest("#kalkanDugme")) { kalkanlariGoster = !kalkanlariGoster; ciz(); return; }
    const d = e.target.closest("[data-eylem]");
    if (!d) return;
    const s = gosterilen[+d.closest(".trip").dataset.i];
    if (!s) return;
    d.dataset.eylem === "takvim" ? takvimeEkle(s) : seferPaylas(s);
  };
  // "Şimdi" kutusundaki "Göster": sonraki seferin gününe geç
  $("simdi").onclick = e => {
    const d = e.target.closest("[data-gun-git]");
    if (d) { durum.gun = +d.dataset.gunGit; ciz(); }
  };
  setInterval(simdiCiz, 30000);   // kalan süre yarım dakikada bir yenilenir
  setInterval(duyurulariTazele, 600000);   // sayfa açık kaldıkça iptal/ek sefer duyuruları 10 dakikada bir

  // İptal/ek sefer bildirimleri: firma kartlarındaki 🔔 düğmeleri ve izin düğmesi
  $("iptalListe").addEventListener("click", e => {
    const b = e.target.closest("[data-bildirim]");
    if (b) bildirimDegistir(b.dataset.bildirim);
  });
  $("bildirimIzinNot").addEventListener("click", async e => {
    if (e.target.closest("#bildirimIzni")) { await bildirimIzniIste(); bildirimCiz(); }
  });

  duyurulariCiz();


  // İDO sezonu açılınca seferleri data/tarifeler.js ile otomatik gelir; o zamana kadar not gösterilir
  const idoVar = veri.hatlar.some(h => h.id === "ido");
  $("kaynak").innerHTML = (idoVar ? "" : `<div>${L("İDO'nun ada seferleri (Avşa, Marmara, Ekinlik) yalnızca yaz sezonunda yapılıyor; sezon açılınca otomatik eklenecek.",
      "İDO's island sailings (Avşa, Marmara, Ekinlik) run only in the summer season; they will be added automatically when the season opens.")}</div>`);
}

// --- İptal/Ek sefer duyuruları (data/duyurular.js, scripts/duyurular-guncelle.ps1 üretir) ---

// Tarih filtresi: "guncel" = bugün ve sonrası (+ firmanın sitesinde hâlâ duran tarihsiz duyurular),
// "tumu" = geçmiş dahil, "tarih" = seçilen gün. Tarihsiz duyurular ilk görüldükleri güne (yayin) göre seçilir.
const dyFiltre = { mod: "guncel", tarih: "" };
const HAFTA_GUNU = [GUNLER[6], ...GUNLER.slice(0, 6)];   // Date.getDay(): 0 = Pazar
// Duyuru türleri (firmalar Türkçe yayımlar; etiketler çevrilir)
const TUR_EN = { "İptal": "Cancelled", "Ek Sefer": "Extra sailing", "Sefer Değişikliği": "Schedule change" };
const gunYaz = g => { const [y, a, d] = g.split("-"); return `${d}.${a}.${y} ${HAFTA_GUNU[new Date(+y, a - 1, +d).getDay()]}`; };

function dyGoster(x, bugun) {
  const g = Motor.duyuruGunu(x.tarih);
  if (dyFiltre.mod === "tarih") return (g || Motor.duyuruGunu(x.yayin)) === dyFiltre.tarih;
  if (dyFiltre.mod === "tumu") return true;
  return g ? g >= bugun : x.aktif !== false;
}

document.getElementById("dyFiltre").addEventListener("click", e => {
  const b = e.target.closest("button[data-mod]");
  if (!b) return;
  dyFiltre.mod = b.dataset.mod; dyFiltre.tarih = ""; $("dyTarih").value = "";
  duyurulariCiz();
});
document.getElementById("dyTarih").addEventListener("change", e => {
  dyFiltre.tarih = e.target.value;
  dyFiltre.mod = e.target.value ? "tarih" : "guncel";
  duyurulariCiz();
});

function duyurulariCiz() {
  const d = window.DUYURU_VERISI;
  document.querySelectorAll("#dyFiltre button").forEach(b => b.classList.toggle("secili", b.dataset.mod === dyFiltre.mod));
  if (!d) { $("iptalListe").innerHTML = `<p class="empty">${L("Duyurular şu an yüklenemedi.", "Announcements could not be loaded right now.")}</p>`; return; }
  const bugun = Motor.bugunTarih();
  const bosMesaj = dyFiltre.mod === "tarih" ? L(`${gunYaz(dyFiltre.tarih)} için iptal/ek sefer duyurusu yok.`, `No cancellation or extra sailing announcements for ${gunYaz(dyFiltre.tarih)}.`,
      `Keine Ausfall- oder Zusatzfahrtmeldungen für ${gunYaz(dyFiltre.tarih)}.`)
    : dyFiltre.mod === "tumu" ? L("Kayıtlı iptal/ek sefer duyurusu yok.", "No saved cancellation or extra sailing announcements.")
    : L("Güney Marmara için güncel iptal/ek sefer duyurusu yok.", "No current cancellation or extra sailing announcements for the South Marmara islands.");
  $("iptalListe").innerHTML = d.firmalar.map(f => {
    let govde;
    const liste = f.durum === "ok" ? f.duyurular.filter(x => dyGoster(x, bugun) && !Motor.duyuruGizli(f.isletmeci, x)) : [];
    if (f.durum !== "ok") govde = `<p class="dy-yok">${L("Duyurular alınamadı.", "Announcements could not be retrieved.")}</p>`;
    else if (!liste.length) govde = `<p class="dy-yok">${bosMesaj}</p>`;
    else govde = liste.map(x => {
      const g = Motor.duyuruGunu(x.tarih);
      const tur = x.tur && x.tur !== "Duyuru" ? x.tur : "";
      const y = Motor.duyuruGunu(x.yayin);
      const gecmis = g ? g < bugun : x.aktif === false;
      return `
      <div class="dy${gecmis ? " gecmis" : ""}">
        ${g ? `<span class="dy-gun">${gunYaz(g)}${g === bugun ? L(" · Bugün", " · Today") : g < bugun ? L(" · Geçmiş", " · Past") : ""}</span>`
          : y ? `<span class="dy-gun">${L("Yayın", "Published")}: ${gunYaz(y)}${x.aktif === false ? L(" · Kaldırıldı", " · Removed") : ""}</span>` : ""}
        ${tur ? `<span class="dy-tur${/ptal/i.test(tur) ? " iptal" : /ek sefer/i.test(tur) ? " ek" : /de.i.ikli/i.test(tur) ? " degisik" : ""}">${kacis(L(tur, TUR_EN[tur]))}</span>` : ""}
        ${x.baslik ? `<b>${kacis(x.baslik)}</b>` : ""}
        <div class="dy-metin">${kacis(x.metin).replace(/\n/g, "<br>")}</div>
        ${x.tarih && !g ? `<div class="small">${kacis(x.tarih)}</div>` : ""}
        ${x.gorsel && /^https:\/\//.test(x.gorsel) ? `<a class="dy-gorsel" href="${kacis(x.gorsel)}" target="_blank" rel="noopener">${L("Duyuru Görselini Aç", "Open Announcement Image")} ↗</a>` : ""}
      </div>`;
    }).join("");
    const acik = bildirimFirmalari.includes(f.isletmeci);
    return `<div class="dy-firma" style="--opc:${kacis(f.renk)}">
      <div class="ophead dy-ust"><span class="dot"></span>${kacis(f.isletmeci)}
        <button type="button" class="bildirim-dugme" data-bildirim="${kacis(f.isletmeci)}" aria-pressed="${acik}"
          title="${kacis(acik ? L("Bildirimi kapatmak için dokunun", "Tap to turn off notifications") : L("Bu firmanın iptal/ek sefer duyurularında bildirim al", "Get notified of this operator's cancellations and extra sailings"))}">${acik ? L("🔔 Bildirim Açık", "🔔 Notifications On") : L("🔕 Bildirim Al", "🔕 Notify Me")}</button>
      </div>${govde}</div>`;
  }).join("")
  + `<p class="small">${L("Son güncelleme", "Last updated")}: ${kacis(String(d.guncelleme).replace(/(\d+)-(\d+)-(\d+)T/, "$3.$2.$1 "))}</p>`;
}

// --- Hava tahmini (MGM; data/hava.js) ---
// Konum bazlı günlük tahmin (iskelenin bağlı olduğu ilçe) + Marmara deniz bülteni

const HADISE = {
  A: ["☀️", "Açık"], AB: ["🌤️", "Az bulutlu"], PB: ["⛅", "Parçalı bulutlu"], CB: ["☁️", "Çok bulutlu"],
  HY: ["🌦️", "Hafif yağmurlu"], Y: ["🌧️", "Yağmurlu"], KY: ["🌧️", "Kuvvetli yağmurlu"],
  KKY: ["🌨️", "Karla karışık yağmurlu"], HKY: ["🌨️", "Hafif kar yağışlı"], K: ["🌨️", "Kar yağışlı"], YKY: ["❄️", "Yoğun kar yağışlı"],
  HSY: ["🌦️", "Hafif sağanak yağışlı"], SY: ["🌧️", "Sağanak yağışlı"], KSY: ["🌧️", "Kuvvetli sağanak yağışlı"],
  MSY: ["🌦️", "Mevzi sağanak yağışlı"], DY: ["🌨️", "Dolu"], GSY: ["⛈️", "Gök gürültülü sağanak yağışlı"],
  KGY: ["⛈️", "Kuvvetli gök gürültülü sağanak"], SIS: ["🌫️", "Sisli"], PUS: ["🌫️", "Puslu"], DMN: ["🌫️", "Dumanlı"],
  KF: ["🌪️", "Toz veya kum fırtınası"], R: ["💨", "Rüzgârlı"], GKR: ["💨", "Güneyli kuvvetli rüzgâr"],
  KKR: ["💨", "Kuzeyli kuvvetli rüzgâr"], SCK: ["🌡️", "Sıcak"], SGK: ["🥶", "Soğuk"], HHY: ["🌧️", "Yağışlı"]
};
const YONLER = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];
const RUZGAR_ADI = Dil.de ? { K: "N", KD: "NO", D: "O", GD: "SO", G: "S", GB: "SW", B: "W", KB: "NW" }
  : Dil.en ? { K: "N", KD: "NE", D: "E", GD: "SE", G: "S", GB: "SW", B: "W", KB: "NW" }
  : { K: "Yıldız", KD: "Poyraz", D: "Gündoğusu", GD: "Keşişleme", G: "Kıble", GB: "Lodos", B: "Batı", KB: "Karayel" };
const HADISE_EN = {
  A: "Clear", AB: "Mostly clear", PB: "Partly cloudy", CB: "Cloudy", HY: "Light rain", Y: "Rain", KY: "Heavy rain",
  KKY: "Sleet", HKY: "Light snow", K: "Snow", YKY: "Heavy snow", HSY: "Light showers", SY: "Showers", KSY: "Heavy showers",
  MSY: "Local showers", DY: "Hail", GSY: "Thunderstorms", KGY: "Severe thunderstorms", SIS: "Fog", PUS: "Mist", DMN: "Haze",
  KF: "Dust or sand storm", R: "Windy", GKR: "Strong southerly wind", KKR: "Strong northerly wind", SCK: "Hot", SGK: "Cold", HHY: "Rainy"
};
const ruzgarAdi = d => RUZGAR_ADI[YONLER[Math.round(d / 45) % 8]];
const BOFOR_SINIR = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
const bofor = k => { const i = BOFOR_SINIR.findIndex(s => k < s); return i === -1 ? 12 : i; };
// "3 ila 5, akşam saatlerinden itibaren yer yer 6 kuvvetinde" -> 6
const enYuksekKuvvet = t => Math.max(0, ...(t.match(/\b(1[0-2]|[1-9])\b/g) || []).map(Number));

// Seçilen gün düğmesine karşılık gelen tarih (bugünden itibaren ilk o gün)
function seciliTarih() {
  const bugun = new Date();
  const fark = (durum.gun - (bugun.getDay() + 6) % 7 + 7) % 7;
  const t = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() + fark);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}
const kisaTarih = s => { const [y, a, g] = s.split("-").map(Number); return new Date(y, a - 1, g).toLocaleDateString(Dil.yerel, { day: "numeric", month: "long", weekday: "long" }); };

function konumKutusu(iskele, tarih, h) {
  const ist = veri.mgmIstasyon[iskele];
  const lok = ist && h.lokasyon && h.lokasyon[ist];
  const g = lok && lok.gunler.find(x => x.tarih === tarih);
  const bas = `<div class="hv-ad">${adH(iskele)}${lok && lok.ad !== ad(iskele) ? ` <span>(${kacis(lok.ad)})</span>` : ""}</div>`;
  if (!g) return `<div class="hv">${bas}<div class="hv-satir">${lok ? L("Bu gün için tahmin yok", "No forecast for this day") : L("Tahmin yok", "No forecast")}</div></div>`;
  const [ikon, metinTr] = HADISE[g.hadise] || ["🌡️", g.hadise];
  const metin = kacis(L(metinTr, HADISE_EN[g.hadise]));
  const bf = bofor(+g.ruzgarHiz || 0);
  const kuvvetli = bf >= 6;
  return `<div class="hv${kuvvetli ? " uyari" : ""}">
    ${bas}
    <div class="hv-ust"><span class="hv-ikon">${ikon}</span><span class="hv-derece">${sayi(g.enYuksek)}°<small> / ${sayi(g.enDusuk)}°</small></span></div>
    <div class="hv-satir">${metin}</div>
    <div class="hv-satir">${L("Rüzgâr", "Wind")}: <b>${ruzgarAdi(g.ruzgarYon)} ${bf} ${L("bofor", "Beaufort")}</b> (${sayi(g.ruzgarHiz)} ${L("km/s", "km/h")})</div>
    <div class="hv-satir">${L(`Nem: %${sayi(g.nemMin)}–${sayi(g.nemMax)}`, `Humidity: ${sayi(g.nemMin)}–${sayi(g.nemMax)}%`, `Luftfeuchte: ${sayi(g.nemMin)}–${sayi(g.nemMax)} %`)}</div>
    ${kuvvetli ? `<div class="hv-uyari">⚠️ ${L("Kuvvetli rüzgâr, sefer iptali olabilir", "Strong wind, sailings may be cancelled")}</div>` : ""}
  </div>`;
}

function denizBulteni(tarih, h) {
  const g = h.durum === "ok" && h.gunler.find(x => x.tarih === tarih);
  if (!g) return "";
  const kuvvet = enYuksekKuvvet(g.ruzgar);
  const uyari = kuvvet >= 6 || g.firtinaMarmara;
  return `<div class="hv-deniz${uyari ? " uyari" : ""}">
    <div class="hv-ad">🌊 ${L("Marmara Denizi", "Sea of Marmara")}${Dil.yabanci ? ` <span>${L("", "(in Turkish)", "(auf Türkisch)")}</span>` : ""}</div>
    <dl class="hv-liste">
      <dt>${L("Rüzgâr", "Wind")}</dt><dd>${kacis(g.ruzgar)}</dd>
      <dt>${L("Dalga", "Waves")}</dt><dd>${kacis(g.dalga)}</dd>
      ${g.gorus ? `<dt>${L("Görüş", "Visibility")}</dt><dd>${kacis(g.gorus)}</dd>` : ""}
    </dl>
    ${g.firtinaMarmara ? `<div class="hv-uyari">⚠️ ${kacis(g.firtina)}</div>` : ""}
    ${kuvvet >= 6 ? `<div class="hv-uyari">⚠️ ${L(`Denizde ${kuvvet} kuvvetine varan rüzgâr bekleniyor.`, `Winds up to force ${kuvvet} expected at sea.`, `Auf See wird Wind bis Stärke ${kuvvet} erwartet.`)}</div>` : ""}
  </div>`;
}

function havaCiz() {
  const h = window.HAVA_VERISI;
  // Hava her zaman bugünü gösterir (seçilen sefer gününden bağımsız)
  const b = new Date();
  const tarih = `${b.getFullYear()}-${String(b.getMonth() + 1).padStart(2, "0")}-${String(b.getDate()).padStart(2, "0")}`;
  $("havaAlt").textContent = `${L("Bugün", "Today")} · ${kisaTarih(tarih)}`;
  if (!h) {
    $("hava").innerHTML = `<p class="empty">${L("Hava tahmini şu an alınamadı.", "The weather forecast could not be retrieved right now.")}</p>`;
    $("havaNot").textContent = "";
    return;
  }
  const iskeleListe = [durum.nereden, durum.nereye].filter(Boolean);
  $("hava").innerHTML = `<div class="hava">${iskeleListe.map(i => konumKutusu(i, tarih, h)).join("")}</div>` + denizBulteni(tarih, h);
  // MGM yanıt vermediğinde güncelleme betiği Open-Meteo'ya geçer (scripts/duyurular-guncelle.ps1)
  $("havaNot").textContent = h.kaynak === "open-meteo" ? L("Kaynak: Open-Meteo", "Source: Open-Meteo", "Quelle: Open-Meteo")
    : h.kaynak === "karma" ? L("Kaynak: Meteoroloji Genel Müdürlüğü ve Open-Meteo", "Source: Turkish State Meteorological Service (MGM) and Open-Meteo", "Quelle: Türkischer Wetterdienst (MGM) und Open-Meteo")
    : L("Kaynak: Meteoroloji Genel Müdürlüğü", "Source: Turkish State Meteorological Service (MGM)");
}

// "Nereye" listesi: yalnızca seçilen gün, "Nereden"den gidilebilen iskeleler
function nereyeDoldur() {
  const hedefler = tumIskeleler().filter(k => gidilebilir(durum.gun, durum.nereden).has(k));
  const sel = $("nereye");
  if (!hedefler.length) {
    sel.innerHTML = `<option value="">${L("Bu gün sefer yok", "No sailings this day")}</option>`;
    sel.disabled = true;
    durum.nereye = "";
    return;
  }
  sel.disabled = false;
  sel.innerHTML = hedefler.map(k => `<option value="${kacis(k)}">${adH(k)}</option>`).join("");
  if (!hedefler.includes(durum.nereye)) durum.nereye = hedefler[0];
  sel.value = durum.nereye;
}

function ciz() {
  nereyeDoldur();
  havaCiz();
  try { localStorage.setItem("adalar-secim", JSON.stringify(durum)); } catch (e) {}
  document.querySelectorAll("[data-gun]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.gun === durum.gun));
  document.querySelectorAll("[data-firma]").forEach(b => b.setAttribute("aria-pressed", durum.seciliFirmalar.includes(b.dataset.firma)));
  $("filtreler").classList.toggle("secimli", durum.seciliFirmalar.length > 0);

  const a = durum.nereden, b = durum.nereye, g = durum.gun;
  if (b && window.Sayac) Sayac.olay(`rota/${a}-${b}`, `${iskeleler[a] || a} → ${iskeleler[b] || b}`);
  $("sonucBaslik").textContent = `${ad(a)} → ${ad(b)} | ${GUNLER[g]}`;

  if (!b) {
    $("sonucBaslik").textContent = `${ad(a)} | ${GUNLER[g]}`;
    const filtreNot = durum.kapaliFirmalar.length ? L(" (filtreleri kontrol edin)", " (check the filters)") : "";
    $("sonuclar").innerHTML = `<p class="empty">${L(`${GUNLER[g]} günü ${adH(a)} iskelesinden sefer yok`, `No sailings from ${adH(a)} on ${GUNLER[g]}`, `Am ${GUNLER[g]} keine Abfahrten ab ${adH(a)}`)}${filtreNot}.</p>`;
  } else {
    const tum = seferBul(g, a, b);
    // Bugün seçiliyse kalkmış seferler listelenmez (istenirse "Göster" ile soluk olarak açılır)
    const simdiDk = (() => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); })();
    const bugunMu = g === Motor.bugunGun();
    const kalkti = s => bugunMu && s.kalkis && dk(s.kalkis) < simdiDk;
    const kalkanlar = tum.filter(kalkti);
    const liste = [...(kalkanlariGoster ? kalkanlar : []), ...tum.filter(s => !kalkti(s))];
    gosterilen = liste;
    const kalkanSatir = kalkanlar.length ? `<button type="button" class="kalkan-dugme" id="kalkanDugme" aria-expanded="${kalkanlariGoster}">
      ${kalkanlariGoster ? L("Kalkmış seferleri gizle", "Hide departed sailings", "Abgefahrene Fahrten ausblenden")
        : L(`Bugün kalkmış ${kalkanlar.length} sefer · Göster`, `${kalkanlar.length} sailing${kalkanlar.length > 1 ? "s" : ""} already departed today · Show`, `Heute bereits ${kalkanlar.length} ${kalkanlar.length > 1 ? "Fahrten" : "Fahrt"} abgefahren · Anzeigen`)}</button>` : "";
    const bugunBos = bugunMu && tum.length && liste.length === kalkanlar.length * (kalkanlariGoster ? 1 : 0);
    $("sonuclar").innerHTML = (bugunBos ? `<p class="empty">${L(`Bugün ${adH(a)} → ${adH(b)} için başka sefer yok. En yakın sefer yukarıda.`,
        `No more ${adH(a)} → ${adH(b)} sailings today. The next sailing is shown above.`,
        `Heute keine weiteren Fahrten ${adH(a)} → ${adH(b)}. Die nächste Abfahrt steht oben.`)}</p>` : "")
      + kalkanSatir + (liste.length ? liste.map((s, i) => {
      const varis = s.varis
        ? `${adH(b)}<br><b>${kacis(s.varis)}</b>`
        : `${adH(b)}<br>${L("varış saati<br>tarifede yok", "arrival time<br>not in timetable")}`;
      const guzergah = s.ara.length ? L("Uğradığı: ", "Calls at: ") + s.ara.map(adH).join(", ") : L("Direkt", "Direct");
      const devam = s.sonra && s.sonra.length ? ` · ${L("sonra", "then")} ${s.sonra.map(adH).join(", ")}` : "";
      const kalkis = s.kalkis ? kacis(s.kalkis) : `<span style="font-size:1rem">${L("Kalkış saati<br>tarifede yok", "Departure time<br>not in timetable")}</span>`;
      return `
      <div class="trip${kalkti(s) ? " kalkti" : ""}" data-i="${i}" data-anahtar="${kacis(seferAnahtari(s))}" style="--opc:${kacis(s.hat.renk)}">
        <div>
          <div class="t-dep" data-etiket="${kacis(kalkti(s) ? L("Kalktı", "Departed", "Abgefahren") : L("Sıradaki", "Next", "Nächste"))}">${kalkis}</div>
          <span class="opname">${kacis(s.hat.isletmeci)}</span>${s.gemi ? ` <span class="op" style="color:var(--muted);font-size:.8rem">· ${kacis(Dil.yer(s.gemi))}</span>` : ""}
        </div>
        <div class="t-arr">${varis}</div>
        <div class="t-meta">${aracRozet(s.hat)}<span>${guzergah}${devam}</span></div>
        <div class="t-meta t-alt">${seferTelefonu(s.hat, a)}<span class="eylemler">${s.kalkis ? `<button type="button" class="eylem" data-eylem="takvim">📅 ${L("Takvime Ekle", "Add to Calendar")}</button>` : ""}<button type="button" class="eylem" data-eylem="paylas">${Paylas.simge} ${L("Paylaş", "Share")}</button></span></div>
      </div>`;
    }).join("")
    : bugunBos ? "" : `<p class="empty">${L(`Bu gün için ${adH(a)} → ${adH(b)} seferi yok`, `No ${adH(a)} → ${adH(b)} sailings on this day`, `An diesem Tag keine Fahrten ${adH(a)} → ${adH(b)}`)}${durum.kapaliFirmalar.length ? L(" (filtreleri kontrol edin)", " (check the filters)") : ""}.</p>`);
  }
  if (!b) gosterilen = [];
  simdiCiz();
}

// --- Firma bazlı iptal/ek sefer bildirimleri ---
// Seçilen firmalar bu cihazda saklanır ("adalar-bildirim"). Bildirimleri service worker (sw.js) gösterir:
// sayfa açıkken 10 dakikada bir, Android'de yüklü uygulamada tarayıcının uygun gördüğü aralıklarla.
// Hangi duyuruların bildirileceği assets/sefer-motoru.js -> bildirimDuyurulari() (CNR RoRo tanıtım şeridi hariç).

let bildirimFirmalari = [];
try { bildirimFirmalari = JSON.parse(localStorage.getItem("adalar-bildirim") || "null") || []; } catch (e) {}
// Eski "yön takibi" kullananlar: takip ettikleri yönlerdeki firmalar bildirim listesine aktarılır
try {
  const eski = JSON.parse(localStorage.getItem("adalar-takip") || "[]");
  if (eski.length && !localStorage.getItem("adalar-bildirim")) {
    bildirimFirmalari = [...new Set(eski.flatMap(t => t.firmalar || []))];
  }
  localStorage.removeItem("adalar-takip");
} catch (e) {}

async function bildirimKaydet(simdikileriGorulduSay) {
  try { localStorage.setItem("adalar-bildirim", JSON.stringify(bildirimFirmalari)); } catch (e) {}
  if (!("caches" in window)) return;
  try {
    const c = await caches.open("adalar-takip");
    const eski = await c.match("__takip.json").then(r => r ? r.json() : {});
    let gorulen = eski.gorulen || [];
    // Yeni açılan firmanın o anki duyuruları tekrar bildirilmesin; yalnızca bundan sonra gelenler
    if (simdikileriGorulduSay) gorulen = [...new Set([...gorulen, ...Motor.bildirimDuyurulari(window.DUYURU_VERISI, simdikileriGorulduSay).map(d => d.anahtar)])];
    await c.put("__takip.json", new Response(JSON.stringify({ firmalar: bildirimFirmalari, dil: Dil.dil, gorulen: gorulen.slice(-300) }),
      { headers: { "Content-Type": "application/json" } }));
  } catch (e) {}
}

// service worker'dan seçili firmaların duyurularını kontrol etmesini iste (yeni duyuru varsa bildirim gösterir)
function bildirimKontrol() {
  if (!("serviceWorker" in navigator) || !bildirimFirmalari.length) return;
  navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage("duyuru-kontrol")).catch(() => {});
}

async function bildirimIzniIste() {
  if (!("Notification" in window)) return;
  if (Notification.permission === "default") { try { await Notification.requestPermission(); } catch (e) {} }
  if (Notification.permission !== "granted") return;
  // Android'de yüklenmiş uygulama: sayfa kapalıyken de tarayıcının uygun gördüğü aralıklarla kontrol
  try {
    const r = await navigator.serviceWorker.ready;
    if (r.periodicSync) await r.periodicSync.register("duyuru-kontrol", { minInterval: 60 * 60 * 1000 });
  } catch (e) {}
  bildirimKontrol();
}

async function bildirimDegistir(firma) {
  const acilacak = !bildirimFirmalari.includes(firma);
  bildirimFirmalari = acilacak ? [...bildirimFirmalari, firma] : bildirimFirmalari.filter(f => f !== firma);
  await bildirimKaydet(acilacak ? [firma] : null);
  if (window.Sayac && acilacak) Sayac.olay("bildirim/" + firma);
  duyurulariCiz();
  bildirimCiz();
  if (acilacak) { await bildirimIzniIste(); bildirimCiz(); }
}

// İzin durumu notu (bildirim seçili ama izin yoksa)
function bildirimCiz() {
  const n = $("bildirimIzinNot");
  if (!bildirimFirmalari.length) { n.hidden = true; return; }
  const izin = !("Notification" in window) ? L("Bu tarayıcı bildirim göstermiyor. Telefonda siteyi ana ekrana ekleyip oradan açarsanız bildirim alabilirsiniz.",
      "This browser cannot show notifications. On your phone, add the site to your home screen and open it from there to get notifications.")
    : Notification.permission === "granted" ? ""
    : Notification.permission === "denied" ? L("Bildirim izni kapalı. Telefonunuzun ayarlarından bu site için bildirimlere izin verin.",
      "Notifications are blocked. Allow notifications for this site in your phone's settings.")
    : `<button type="button" class="eylem" id="bildirimIzni">🔔 ${L("Telefon Bildirimlerine İzin Ver", "Allow Phone Notifications")}</button>`;
  n.hidden = !izin;
  n.innerHTML = izin;
}

async function duyurulariTazele() {
  try {
    const d = await fetch("api/v1/duyurular.json?t=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.json() : null);
    if (d && d.firmalar) { window.DUYURU_VERISI = d; duyurulariCiz(); bildirimKontrol(); }
  } catch (e) {}
}

// --- "Şimdi": seçilen yönde bir sonraki gemi ve kalan süre (Türkiye saatiyle) ---

let gosterilen = [];   // ekranda listelenen seferler (takvim/paylaş düğmeleri için)
let kalkanlariGoster = false;   // bugün kalkmış seferler açıldı mı
const seferAnahtari = s => `${s.hat.id}|${s.kalkis}|${s.gemi || ""}`;
const dk = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

// Cihaz hangi saat diliminde olursa olsun İstanbul saati
function istanbulSimdi() {
  const p = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Istanbul" });   // "2026-11-25 22:10:05"
  const [tarih, saat] = p.split(" ");
  const [y, a, g] = tarih.split("-").map(Number);
  return { tarih, saat: saat.slice(0, 5), gun: (new Date(y, a - 1, g).getDay() + 6) % 7 };
}

// Şu andan sonraki ilk sefer (bugün kalmadıysa sonraki günler)
function sonrakiSefer(a, b) {
  const s = istanbulSimdi();
  for (let fark = 0; fark < 8; fark++) {
    const gun = (s.gun + fark) % 7;
    const aday = seferBul(gun, a, b).filter(x => x.kalkis && (fark > 0 || dk(x.kalkis) > dk(s.saat)));
    if (aday.length) return { gun, fark, sefer: aday[0], kalan: fark * 1440 + dk(aday[0].kalkis) - dk(s.saat) };
  }
  return null;
}

const SURE = Dil.sec(["dk", "sa"], ["min", "h"], ["Min.", "Std."]);
const sureYaz = d => d < 60 ? `${d} ${SURE[0]}` : `${Math.floor(d / 60)} ${SURE[1]}${d % 60 ? ` ${d % 60} ${SURE[0]}` : ""}`;

function simdiCiz() {
  const kutu = $("simdi");
  document.querySelectorAll(".trip.siradaki").forEach(t => t.classList.remove("siradaki"));
  if (!durum.nereye) { kutu.innerHTML = ""; return; }
  const n = sonrakiSefer(durum.nereden, durum.nereye);
  if (!n) { kutu.innerHTML = ""; return; }
  const s = n.sefer;
  const ne = n.fark === 0 ? L(`<b>${sureYaz(n.kalan)}</b> sonra`, `in <b>${sureYaz(n.kalan)}</b>`, `in <b>${sureYaz(n.kalan)}</b>`) : n.fark === 1 ? L("yarın", "tomorrow") : GUNLER[n.gun];
  const ust = L("En Yakın Sefer", "Next Sailing", "Nächste Abfahrt")
    + (n.fark === 0 ? "" : ` · ${L("bugün başka sefer yok", "no more sailings today")}`);
  const goster = durum.gun !== n.gun ? `<button type="button" class="simdi-git" data-gun-git="${n.gun}">${L("Göster", "Show")}</button>` : "";
  kutu.innerHTML = `<div class="simdi${n.fark === 0 && n.kalan <= 30 ? " yakin" : ""}" style="--opc:${kacis(s.hat.renk)}">
    <span class="simdi-ikon" aria-hidden="true">⛴️</span>
    <div class="simdi-metin">
      <div class="simdi-ust">${ust}</div>
      <div><span class="simdi-saat">${kacis(s.kalkis)}</span> ${ne} · <span class="opname">${kacis(s.hat.isletmeci)}</span></div>
    </div>${goster}</div>`;
  if (durum.gun === n.gun) {
    const kart = document.querySelector(`.trip[data-anahtar="${CSS.escape(seferAnahtari(s))}"]`);
    if (kart) kart.classList.add("siradaki");
  }
}

// --- Takvime ekle (.ics) ve paylaş ---

// Seferin gerçek tarihi: seçilen günün bu haftaki (bugün dahil) karşılığı; bugün kalkmışsa gelecek hafta
function seferTarihi(s) {
  const simdi = istanbulSimdi();
  const fark = (durum.gun - simdi.gun + 7) % 7 || (s.kalkis && dk(s.kalkis) <= dk(simdi.saat) ? 7 : 0);
  const [y, a, g] = simdi.tarih.split("-").map(Number);
  const t = new Date(Date.UTC(y, a - 1, g + fark));
  return t.toISOString().slice(0, 10);
}

// Türkiye UTC+3 (yaz saati uygulaması yok) -> takvim için UTC zaman damgası
function icsZaman(tarih, saat, ekGun) {
  const [y, a, g] = tarih.split("-").map(Number), [h, m] = saat.split(":").map(Number);
  return new Date(Date.UTC(y, a - 1, g + (ekGun || 0), h - 3, m)).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
}
const icsKacis = t => String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

function seferMetni(s, tarih) {
  const a = durum.nereden, b = durum.nereye;
  return {
    baslik: `⛴️ ${ad(a)} → ${ad(b)} (${s.hat.isletmeci})`,
    satirlar: [
      `📅 ${kisaTarih(tarih)}`,
      `🕐 ${L("Kalkış", "Departs")} ${s.kalkis || L("tarifede yok", "not in timetable")}${s.varis ? ` · ${L("Varış", "Arrives")} ${s.varis}` : ""}`,
      `🚢 ${s.hat.isletmeci}${s.gemi ? ` · ${Dil.yer(s.gemi)}` : ""} · ${s.hat.arac ? L("araç da taşır", "takes vehicles") : L("yalnız yolcu", "passengers only")}`,
      s.ara.length ? `${L("Uğradığı", "Calls at")}: ${s.ara.map(ad).join(", ")}` : L("Direkt", "Direct")
    ]
  };
}

function takvimeEkle(s) {
  const tarih = seferTarihi(s), m = seferMetni(s, tarih);
  if (window.Sayac) Sayac.olay("takvim/sefer");
  const bitisGun = s.varis && dk(s.varis) < dk(s.kalkis) ? 1 : 0;   // gece yarısını geçen sefer
  const bitis = s.varis ? icsZaman(tarih, s.varis, bitisGun)
    : icsZaman(tarih, `${String(Math.floor(dk(s.kalkis) / 60) + 1).padStart(2, "0")}:${s.kalkis.slice(3)}`);
  const tel = Motor.seferTelefonu(veri, s.hat, durum.nereden);
  const aciklama = [...m.satirlar, s.varis ? "" : L("Varış saati tarifede yok.", "Arrival time not in timetable."), tel ? `📞 ${tel.numara}` : "",
    L("Saatler yanaşma sürelerine göre değişebilir; hava muhalefetinde iptal olabilir.",
      "Times may vary with docking; sailings may be cancelled in bad weather.")].filter(Boolean).join("\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Guney Marmara Adalari//Seferler//TR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@guney-marmara-adalari`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${icsZaman(tarih, s.kalkis)}`, `DTEND:${bitis}`,
    `SUMMARY:${icsKacis(m.baslik)}`, `LOCATION:${icsKacis(ad(durum.nereden) + L(" İskelesi", " Pier"))}`,
    `DESCRIPTION:${icsKacis(aciklama)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT30M", `DESCRIPTION:${icsKacis(m.baslik)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  const dosyaAdi = `sefer-${durum.nereden}-${durum.nereye}-${tarih}-${s.kalkis.replace(":", "")}.ics`.toLowerCase();
  // iPhone/iPad: dosyayı doğrudan açınca "Takvime Ekle" ekranı gelir; diğerleri dosyayı indirip takvimle açar
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    location.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
    return;
  }
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const l = document.createElement("a");
  l.href = url; l.download = dosyaAdi;
  document.body.appendChild(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Telefonda sistemin paylaşım ekranı (WhatsApp, Instagram, Facebook...), masaüstünde seçim penceresi (assets/paylas.js)
function seferPaylas(s) {
  const tarih = seferTarihi(s), m = seferMetni(s, tarih);
  const link = `${location.href.split(/[?#]/)[0]}?nereden=${durum.nereden}&nereye=${durum.nereye}&gun=${durum.gun}${Dil.yabanci ? "&dil=" + Dil.dil : ""}`;
  if (window.Sayac) Sayac.olay("paylas/sefer");
  Paylas.ac({ baslik: m.baslik, metin: [m.baslik, ...m.satirlar, "", L("Tüm seferler:", "All sailings:")].join("\n"), link });
}

// Adresle gelinen hedefe bugün sefer yoksa, sefer olan ilk günü seç
if (adresGun === null && adresParam.get("nereye") === durum.nereye) {
  for (let i = 0; i < 7; i++) {
    const g = (durum.gun + i) % 7;
    if (gidilebilir(g, durum.nereden).has(durum.nereye)) { durum.gun = g; break; }
  }
}

// Bilet bağlantılarına tıklanma sayısı (yönetici istatistiği)
document.addEventListener("click", e => {
  const a = e.target.closest("[data-sayac]");
  if (a && window.Sayac) Sayac.olay(a.dataset.sayac);
});

kur();
ciz();
bildirimCiz();
if (bildirimFirmalari.length) { bildirimKaydet(); bildirimKontrol(); }
