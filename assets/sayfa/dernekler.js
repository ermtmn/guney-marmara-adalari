// dernekler.html sayfasının betiği. Sayfanın içine gömülü değil, ayrı dosyada: içerik güvenlik politikası (CSP)
// yalnızca bu siteden gelen betiklere izin verir; sayfaya sızdırılmaya çalışılan kod bu yüzden çalışmaz.
const veri = window.DERNEK_VERISI;
const { L, alan } = window.Dil;
// Bağlantı etiketleri
const LINK_EN = { "Web sitesi": "Website", "İletişim": "Contact", "E-posta": "Email", "Projeler": "Projects", "Çalışmalar": "Activities",
  "Bağış yap": "Donate", "Gönüllü ol": "Volunteer", "Üye ol": "Join", "Adadaki STK'lar": "NGOs on the island",
  "Çocuk Köyü şubesi": "Children's Village branch", "Kalben Çocuk Köyü": "Kalben Children's Village" };
const linkAdi = t => !Dil.yabanci ? t : LINK_EN[t] ? L(t, LINK_EN[t])
  : t.replace(/^Projeler:/, L("", "Projects:", "Projekte:")).replace(/^Bilgi kaynağı:/, L("", "Source:", "Quelle:"));
const $ = id => document.getElementById(id);
const kacis = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Bağlantılar yalnızca https ve mailto ise kullanılır
const guvenliUrl = u => { try { const x = new URL(String(u), location.href); return ["https:", "mailto:"].includes(x.protocol) || x.origin === location.origin ? x.href : "#"; } catch (e) { return "#"; } };
// Başka sayfadan gelen seçim: dernekler.html?ada=Ekinlik%20Adası
let seciliAda = new URLSearchParams(location.search).get("ada") || "Tümü";
if (seciliAda !== "Tümü" && !veri.dernekler.some(d => d.ada === seciliAda)) seciliAda = "Tümü";
// Ada sırası: Ekinlik, Marmara, Avşa, Paşalimanı; listede olmayan adalar sonda alfabetik
const ADA_SIRASI = ["Ekinlik Adası", "Marmara Adası", "Avşa Adası", "Paşalimanı Adası"];
const adaKarsilastir = (a, b) => {
  const x = ADA_SIRASI.indexOf(a), y = ADA_SIRASI.indexOf(b);
  return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.localeCompare(b, "tr");
};
// Ada renk ve simgeleri Adalar sayfasının verisinden (data/adalar.js)
const ADA_BILGI = Object.fromEntries((window.ADA_VERISI ? ADA_VERISI.adalar : []).map(a => [a.ad, a]));
const adaGoster = ada => ADA_BILGI[ada] ? alan(ADA_BILGI[ada], "ad") : Dil.yer(ada);
const adaRenk = ada => (ADA_BILGI[ada] || {}).renk || "#7d6a50";
const adaSimge = ada => (ADA_BILGI[ada] || {}).simge || "🏝️";
// Logosu olmayan dernekler için baş harfler: "Topağaç Köyü Kalkındırma..." -> "TK"
const basHarfler = ad => ad.split(/\s+/).filter(k => !/^(ve|ile)$/i.test(k)).slice(0, 2).map(k => k[0]).join("").toLocaleUpperCase("tr");

function ciz() {
  const adalar = ["Tümü", ...new Set(veri.dernekler.map(d => d.ada))].sort((a, b) => a === "Tümü" ? -1 : b === "Tümü" ? 1 : adaKarsilastir(a, b));
  $("adalar").innerHTML = adalar.map(a => {
    const sayi = a === "Tümü" ? veri.dernekler.length : veri.dernekler.filter(d => d.ada === a).length;
    const renk = a === "Tümü" ? "" : ` style="--accent:${adaRenk(a)}"`;
    const simge = a === "Tümü" ? "" : `${adaSimge(a)} `;
    const yazi = a === "Tümü" ? L("Tümü", "All") : adaGoster(a);
    return `<button type="button" class="chip ada-chip" data-ada="${kacis(a)}"${renk} aria-pressed="${a === seciliAda}">${simge}${kacis(yazi)} (${sayi})</button>`;
  }).join("");

  const liste = veri.dernekler
    .filter(d => seciliAda === "Tümü" || d.ada === seciliAda)
    .map((d, i) => [d, i]).sort(([x, i], [y, j]) => adaKarsilastir(x.ada, y.ada) || i - j).map(([d]) => d);
  $("liste").innerHTML = liste.map(d => `
    <article class="dernek dernek-renkli" style="--accent:${adaRenk(d.ada)};--accent-soft:${adaRenk(d.ada)}1f">
      <div class="dernek-ust">
        <div class="dernek-bas">
          ${d.logo ? `<img class="dernek-logo" src="${kacis(d.logo)}" alt="${kacis(L(`${d.ad} logosu`, `${d.ad} logo`, `Logo: ${d.ad}`))}" loading="lazy"${d.logoZemin ? ` style="background:${kacis(d.logoZemin)};border-color:${kacis(d.logoZemin)}"` : ""}>`
            : `<div class="dernek-logo dernek-logo-yok" aria-hidden="true">${kacis(basHarfler(d.ad))}</div>`}
          <h2>${kacis(d.ad)}</h2>
        </div>
        <span class="ada-rozet">${adaSimge(d.ada)} ${kacis(adaGoster(d.ada))}</span>
      </div>
      ${d.konum ? `<p class="dernek-konum">📍 ${kacis(Dil.yer(d.konum))}</p>` : ""}
      <p class="tanim">${kacis(alan(d, "tanim"))}</p>
      ${d.calismalar && d.calismalar.length ? `<div class="dernek-calisma">${alan(d, "calismalar").map(c => `<span>${kacis(c)}</span>`).join("")}</div>` : ""}
      <div class="dernek-linkler">
        ${d.linkler.map(([ad, url], i) => `<a href="${kacis(guvenliUrl(url))}" rel="noopener noreferrer"${i === 0 ? ' class="ana"' : ""}>${kacis(linkAdi(ad))}</a>`).join("")}
        <button type="button" class="paylas-dugme" data-paylas="${veri.dernekler.indexOf(d)}">${Paylas.simge} ${L("Paylaş", "Share")}</button>
      </div>
    </article>`).join("");

}

$("liste").onclick = e => {
  const b = e.target.closest("[data-paylas]");
  if (!b) return;
  const d = veri.dernekler[+b.dataset.paylas];
  const link = `${location.href.split(/[?#]/)[0]}?ada=${encodeURIComponent(d.ada)}${Dil.yabanci ? "&dil=" + Dil.dil : ""}`;
  if (window.Sayac) Sayac.olay("paylas/dernek");
  Paylas.ac({ baslik: d.ad, metin: `🤝 ${d.ad} (${adaGoster(d.ada)})\n${alan(d, "tanim")}`, link });
};

// --- Dernek ekleme formu ---
// GELİŞTİRİLECEK: gönderim adresi (mail, Formspree, Google Form vb.) henüz belli değil.
// Karar verilince yalnızca formGonder() değişecek; şimdilik bilgiler hiçbir yere gönderilmez.
async function formGonder(bilgi) {
  console.info("Dernek formu (test, gönderilmedi):", bilgi);
  return { tamam: true, test: true };
}

$("dernekForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target, sonuc = $("formSonuc");
  form.querySelectorAll("input, textarea").forEach(el => el.value = el.value.trim());
  const tel = $("fTel");
  tel.setCustomValidity(tel.value && tel.value.replace(/\D/g, "").length < 10 ? L("Telefon numarası eksik görünüyor.", "The phone number looks incomplete.") : "");
  const web = $("fWeb");
  if (web.value && !/^https?:\/\//i.test(web.value)) web.value = "https://" + web.value;
  if (!form.checkValidity()) {
    const ilk = form.querySelector(":invalid");
    sonuc.hidden = false; sonuc.className = "form-sonuc hata";
    const alanAdi = ilk.labels[0].textContent.replace("*", "").trim();
    sonuc.textContent = L(`Lütfen "${alanAdi}" alanını kontrol edin.`, `Please check the "${alanAdi}" field.`, `Bitte prüfen Sie das Feld „${alanAdi}“.`);
    ilk.focus();
    return;
  }
  const bilgi = Object.fromEntries(new FormData(form));
  // Spam tuzağı doluysa (bot) gönderme, ama başarılı gibi görün
  const tuzak = bilgi.site_adresi; delete bilgi.site_adresi;
  if (tuzak) { sonuc.hidden = false; sonuc.className = "form-sonuc"; sonuc.textContent = L("Teşekkürler!", "Thank you!", "Vielen Dank!"); form.reset(); return; }
  const dugme = form.querySelector(".form-gonder");
  dugme.disabled = true;
  try {
    const r = await formGonder(bilgi);
    sonuc.hidden = false; sonuc.className = "form-sonuc";
    if (window.Sayac) Sayac.olay("form/dernek-ekle");
    sonuc.textContent = r.test
      ? L("Test: form doğru dolduruldu. Gönderim adresi henüz bağlı olmadığı için bilgiler iletilmedi.",
        "Test: the form was filled in correctly. Nothing was sent because no destination is connected yet.")
      : L("Teşekkürler! Bilgileriniz bize ulaştı, en kısa sürede inceleyeceğiz.", "Thank you! We have received your details and will review them soon.");
    if (!r.test) form.reset();
  } catch (err) {
    sonuc.hidden = false; sonuc.className = "form-sonuc hata";
    sonuc.textContent = L("Gönderilemedi. Lütfen daha sonra tekrar deneyin.", "Could not send. Please try again later.");
  } finally { dugme.disabled = false; }
});

$("adalar").onclick = e => {
  const b = e.target.closest("[data-ada]");
  if (b) { seciliAda = b.dataset.ada; ciz(); }
};
ciz();
