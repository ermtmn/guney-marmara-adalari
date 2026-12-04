// adalar.html sayfasının betiği. Sayfanın içine gömülü değil, ayrı dosyada: içerik güvenlik politikası (CSP)
// yalnızca bu siteden gelen betiklere izin verir; sayfaya sızdırılmaya çalışılan kod bu yüzden çalışmaz.
const $ = id => document.getElementById(id);
const kacis = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const sefer = window.SEFER_VERISI, dernek = window.DERNEK_VERISI;
const { L, alan } = window.Dil;

$("atla").innerHTML = ADA_VERISI.adalar.map(a => `<a class="chip" style="text-decoration:none" href="#${a.id}">${a.simge} ${kacis(alan(a, "ad"))}</a>`).join("");

$("adalar").innerHTML = ADA_VERISI.adalar.map(a => {
  const dSayi = dernek.dernekler.filter(d => d.ada === a.dernekAdi).length;
  return `
  <article class="ada" id="${a.id}" style="--adarenk:${a.renk}">
    <div class="ada-bas">
      <span class="ada-simge" aria-hidden="true">${a.simge}</span>
      <div>
        <h2>${kacis(alan(a, "ad"))}</h2>
        <p class="ada-slogan">${kacis(alan(a, "slogan"))}</p>
      </div>
    </div>
    <p class="ada-ozet">${kacis(alan(a, "ozet"))}</p>
    <dl class="ada-bilgi">${alan(a, "bilgiler").map(([k, v]) => `<div><dt>${kacis(k)}</dt><dd>${kacis(v)}</dd></div>`).join("")}</dl>
    <h3>${L("Öne Çıkanlar", "Highlights")}</h3>
    <ul class="ada-liste">${alan(a, "onecikanlar").map(o => `<li>${kacis(o)}</li>`).join("")}</ul>
    <div class="ada-dugmeler">
      <a class="ana" href="index.html?nereden=${a.seferNereden}&nereye=${a.iskeleler[0]}">⛴️ ${L("Sefer Saatlerine Bak", "See Ferry Times")}</a>
      <a href="rehber.html">🧭 ${L("Önemli Telefonlar", "Important Phone Numbers")}</a>
      ${dSayi ? `<a href="dernekler.html?ada=${encodeURIComponent(a.dernekAdi)}">🤝 ${L("Adanın Dernekleri", "Island Associations", "Vereine der Insel")} (${dSayi})</a>` : ""}
      <button type="button" class="paylas-dugme" data-paylas="${a.id}">${Paylas.simge} ${L("Paylaş", "Share")}</button>
    </div>
  </article>`;
}).join("");

$("adalar").onclick = e => {
  const b = e.target.closest("[data-paylas]");
  if (!b) return;
  const a = ADA_VERISI.adalar.find(x => x.id === b.dataset.paylas);
  if (window.Sayac) Sayac.olay("paylas/ada");
  Paylas.ac({ baslik: alan(a, "ad"), metin: `${a.simge} ${alan(a, "ad")}: ${alan(a, "slogan")}`,
    link: `${location.href.split(/[?#]/)[0]}${Dil.yabanci ? "?dil=" + Dil.dil : ""}#${a.id}` });
};
