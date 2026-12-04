// Görsel olarak paylaşılan sefer duyurularını (ör. Marmara RoRo) okur: tarih, tür ve metni çıkarır.
// Kullanım: node scripts/gorsel-oku.js <resim>   ->  stdout'a JSON: { metin, tarih, tur }
// Gerekenler: tesseract (Türkçe dil paketiyle) ve ImageMagick (convert).
// GitHub Actions'ta: sudo apt-get install -y tesseract-ocr tesseract-ocr-tur imagemagick
//
// Duyurularda hem beyaz zemin üstünde koyu yazı hem de mavi şerit üstünde beyaz yazı olduğu için
// resim iki kez okunur (normal ve renkleri ters çevrilmiş). Kelimeler konumlarına göre satırlara
// yerleştirilir; böylece "12:00" ile "TEKİRDAĞ - SARAYLAR" aynı satırda birleşir.

const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

function tsvOku(resim) {
  const cikti = execFileSync("tesseract", [resim, "-", "-l", "tur", "--psm", "6", "tsv"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const kelimeler = [];
  for (const satir of cikti.split("\n").slice(1)) {
    const s = satir.split("\t");
    if (s.length < 12 || s[0] !== "5") continue;
    const metin = s[11].trim(), guven = +s[10];
    if (!metin || guven < 60) continue;
    // Yalnızca harf/rakam içeren, anlamlı görünen kelimeler
    if (!/[0-9A-Za-zÇĞİÖŞÜçğıöşü]/.test(metin)) continue;
    kelimeler.push({ metin, x: +s[6], y: +s[7], g: +s[8], h: +s[9], guven });
  }
  return kelimeler;
}

function cakisir(a, b) {
  const x = Math.max(0, Math.min(a.x + a.g, b.x + b.g) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return x * y > 0.4 * Math.min(a.g * a.h, b.g * b.h);
}

function oku(resim) {
  const gecici = fs.mkdtempSync(path.join(os.tmpdir(), "ocr-"));
  try {
    const normal = path.join(gecici, "n.png"), ters = path.join(gecici, "t.png");
    const ortak = [resim, "-colorspace", "gray", "-resize", "200%", "-threshold", "55%"];
    execFileSync("convert", [...ortak, normal]);
    execFileSync("convert", [...ortak, "-negate", ters]);

    // İki geçişin kelimelerini birleştir; aynı yerde iki kez okunan kelimeden güveni yüksek olanı tut
    const hepsi = [];
    for (const k of [...tsvOku(normal), ...tsvOku(ters)]) {
      const i = hepsi.findIndex(o => cakisir(o, k));
      if (i < 0) hepsi.push(k);
      else if (k.guven > hepsi[i].guven) hepsi[i] = k;
    }

    // Dikey merkezi yakın olan kelimeler aynı satır
    hepsi.sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2));
    const satirlar = [];
    for (const k of hepsi) {
      const m = k.y + k.h / 2;
      const s = satirlar.find(s => Math.abs(s.m - m) < Math.max(s.h, k.h) * 0.6);
      if (s) { s.k.push(k); s.h = Math.max(s.h, k.h); }
      else satirlar.push({ m, h: k.h, k: [k] });
    }
    const metinSatirlari = satirlar
      .map(s => s.k.sort((a, b) => a.x - b.x).map(k => k.metin).join(" ").replace(/\s*-\s*/g, " - ").trim())
      // Görselin üst/alt süsleri: "DUYURU" etiketi, logo yazısı ve tek harflik kırıntılar
      .filter(t => t.replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü]/g, "").length >= 3)
      .filter(t => !/^DUYURU$/i.test(t) && !/^(marmara)?roro$/i.test(t.replace(/\s/g, "")));

    return cozumle(metinSatirlari.join("\n"));
  } finally {
    fs.rmSync(gecici, { recursive: true, force: true });
  }
}

// Okunan metinden tarih ve tür çıkar
function cozumle(metin) {
  const t = metin.toLocaleUpperCase("tr-TR");
  let tarih = "";
  const m = t.match(/\b(\d{1,2})[.\/](\d{1,2})[.\/](20\d{2})\b/);
  if (m) tarih = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  let tur = "Duyuru";
  if (/İPTAL|IPTAL|YAPILAMAYACAK/.test(t)) tur = "İptal";
  else if (/EK\s+SEFER/.test(t)) tur = "Ek Sefer";
  else if (/BAŞLAYACAK|DEĞİŞ|ERTELE|SAAT\S*\s+DEĞİŞ/.test(t)) tur = "Sefer Değişikliği";
  return { metin, tarih, tur };
}

module.exports = { oku, cozumle };

if (require.main === module) {
  const resim = process.argv[2];
  if (!resim) { console.error("Kullanım: node scripts/gorsel-oku.js <resim>"); process.exit(2); }
  process.stdout.write(JSON.stringify(oku(resim)));
}
