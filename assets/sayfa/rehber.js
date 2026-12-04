// rehber.html sayfasının betiği. Sayfanın içine gömülü değil, ayrı dosyada: içerik güvenlik politikası (CSP)
// yalnızca bu siteden gelen betiklere izin verir; sayfaya sızdırılmaya çalışılan kod bu yüzden çalışmaz.
const $ = id => document.getElementById(id);
const kacis = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const R = window.REHBER_VERISI, ADALAR = window.ADA_VERISI.adalar;
const { L, alan } = window.Dil;
const trTarih = s => s ? s.slice(0, 10).split("-").reverse().join(".") : "";
const adaAdi = id => { const a = ADALAR.find(x => x.id === id); return a ? alan(a, "ad") : id; };

// "0266 885 50 06" -> tel:+902668855006, "112" -> tel:112
function telLink(numara) {
  const rakam = numara.replace(/\D/g, "");
  const href = rakam.startsWith("0") ? "+90" + rakam.slice(1) : rakam;
  return `<a class="tel" href="tel:${href}">📞 ${kacis(numara)}</a>`;
}
const telSatiri = k => `<div class="tel-satir">
    <div class="tel-ad">${kacis(alan(k, "ad"))}${k.not ? `<span class="small">${kacis(k.not)}</span>` : ""}</div>
    <div class="tel-no">${k.tel ? k.tel.split("|").map(telLink).join("") : ""}</div>
  </div>`;

// Bugünkü nöbetçi eczaneler: tüm adalar tek listede (data/eczane.js)
function eczaneKart() {
  const e = window.ECZANE_VERISI;
  let govde;
  if (!e || e.durum !== "ok") {
    govde = `<p class="empty">${L("Nöbet listesi şu an alınamadı. Nöbetçi eczane için 182'yi arayabilirsiniz.",
      "The on-duty list could not be retrieved right now. Call 182 for the on-duty pharmacy.")}</p>`;
  } else if (e.eczaneler.length) {
    govde = e.eczaneler.map(x => `
      <div class="eczane">
        <b>${kacis(x.ad)}</b> <span class="small">· ${kacis(adaAdi(x.ada))}</span>
        ${x.adres ? `<div class="small">${kacis(x.adres)}</div>` : ""}
        <div class="eczane-alt">${x.tel ? telLink(x.tel) : ""}${x.konum ? `<a class="eylem" href="https://www.google.com/maps?q=${encodeURIComponent(x.konum)}" target="_blank" rel="noopener">📍 ${L("Haritada Aç", "Open in Maps")}</a>` : ""}</div>
      </div>`).join("");
  } else {
    govde = `<p class="empty">${L(`Bugün adalarda nöbetçi eczane listelenmiyor; Balıkesir Eczacı Odası'nın nöbet çizelgesinde ada eczaneleri yer almıyor.
      Gece ve tatil günlerinde ilaç ihtiyacı için 182'yi ya da acil durumda 112'yi arayın.`,
      "No on-duty pharmacy is listed on the islands today; island pharmacies are not on the Balıkesir Chamber of Pharmacists' rota. For medicines at night or on holidays call 182, or 112 in an emergency.")}</p>`;
  }
  return `<section class="card">
    <h2>💊 ${L("Bugünkü Nöbetçi Eczane", "Today's On-Duty Pharmacy")}</h2>
    ${govde}
    <p class="small">${L("Kaynak", "Source")}: <a href="https://www.balikesireczaciodasi.org.tr/nobetci-eczaneler" target="_blank" rel="noopener">${L("Balıkesir Eczacı Odası", "Balıkesir Chamber of Pharmacists")}</a>${e && typeof e.guncelleme === "string" ? ` · ${L("Son kontrol", "Last checked")}: ${kacis(trTarih(e.guncelleme))} ${kacis(e.guncelleme.slice(11, 16))}` : ""}</p>
  </section>`;
}

$("acil").innerHTML = R.acil.map(telSatiri).join("");
$("rehber").innerHTML = `
  ${eczaneKart()}
  <section class="card">
    <h2>📞 ${L("Önemli Telefonlar", "Important Phone Numbers")}</h2>
    ${R.gruplar.map(g => `<h3 class="rehber-grup">${kacis(alan(g, "baslik"))}</h3><div class="tel-liste">${g.kalemler.map(telSatiri).join("")}</div>`).join("")}
    ${R.not ? `<p class="small" style="margin-top:12px">ℹ️ ${kacis(alan(R, "not"))}</p>` : ""}
  </section>`;
