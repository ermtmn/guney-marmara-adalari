// Dil seçimi: Türkçe (varsayılan), İngilizce, Almanca. Tüm sayfalarda <head> içinde, diğer betiklerden önce yüklenir.
// Almanca metinler assets/dil-de.js sözlüğündedir (bu dosyadan önce yüklenir).
//
// Seçim bu cihazda saklanır ("adalar-dil"). Bağlantıyla da açılabilir: index.html?dil=en  /  ?dil=de
// Telefonun dili ne olursa olsun site Türkçe açılır; menüdeki bayrak düğmesiyle dil değiştirilir.
//
// Sayfalarda kullanım:
//   HTML : <h1 data-en="Island Guide">Ada Rehberi</h1>   (Almancası sözlükten; data-de="..." ile ayrıca verilebilir)
//          data-en-aria-label, data-en-placeholder, data-en-title de olur
//   JS   : Dil.L("Türkçe", "English")            -> Almancası sözlükten
//          Dil.L("Türkçe", "English", "Deutsch") -> değişken içeren metinlerde Almanca ayrıca verilir
//   Veri : Dil.alan(kayit, "ozet")  -> kayit.de.ozet / kayit.en.ozet varsa onu, yoksa kayit.ozet
(function () {
  const ANAHTAR = "adalar-dil";
  const DILLER = [
    { kod: "tr", ad: "Türkçe", yerel: "tr-TR" },
    { kod: "en", ad: "English", yerel: "en-GB" },
    { kod: "de", ad: "Deutsch", yerel: "de-DE" }
  ];
  const gecerli = k => DILLER.some(d => d.kod === k);
  const oku = () => { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } };
  const yaz = v => { try { localStorage.setItem(ANAHTAR, v); } catch (e) {} };

  const param = new URLSearchParams(location.search).get("dil");
  const dil = gecerli(param) ? param : (gecerli(oku()) ? oku() : "tr");
  if (gecerli(param)) yaz(param);
  const en = dil === "en", de = dil === "de", yabanci = dil !== "tr";
  document.documentElement.lang = dil;
  const DE = window.DIL_DE || {};

  // İngilizce metnin Almancası (sözlükte yoksa İngilizce kalır)
  const almanca = ing => (ing != null && DE[ing] != null ? DE[ing] : ing);
  function L(tr, ing, alm) {
    if (dil === "tr" || ing == null) return tr;
    if (dil === "en") return ing;
    return alm != null ? alm : almanca(ing);
  }
  // Dile göre seçim: Dil.sec(tr, en, de)
  const sec = (tr, ing, alm) => (de && alm !== undefined ? alm : yabanci && ing !== undefined ? ing : tr);
  const alan = (kayit, k) => {
    if (!kayit) return undefined;
    if (de && kayit.de && kayit.de[k] != null) return kayit.de[k];
    if (yabanci && kayit.en && kayit.en[k] != null) return kayit.en[k];
    return kayit[k];
  };

  // Yer adlarındaki Türkçe ekler: "Saraylar (Marmara Adası)" -> "Saraylar (Marmara Island)" / "(Insel Marmara)"
  // ("ı" harfi \b ile çalışmadığı için kelime sınırı kullanılmaz)
  const YER_EN = [[/ Adası/g, " Island"], [/\(sabah\)/g, "(morning)"], [/\(akşam\)/g, "(evening)"], [/ gişe\b/g, " ticket office"]];
  const YER_DE = [[/([A-Za-zÇĞİÖŞÜçğıöşü]+) Adası/g, "Insel $1"], [/\(sabah\)/g, "(morgens)"], [/\(akşam\)/g, "(abends)"], [/ gişe\b/g, " Ticketschalter"]];
  const yer = s => (!yabanci || !s ? s : (de ? YER_DE : YER_EN).reduce((t, [a, b]) => t.replace(a, b), String(s)));

  const yerel = DILLER.find(d => d.kod === dil).yerel;

  // --- Bayraklar (SVG: Windows'ta emoji bayraklar görünmediği için) ---
  let bayrakNo = 0;
  function bayrak(kod) {
    const n = ++bayrakNo;
    if (kod === "de") return `<svg class="bayrak" viewBox="0 0 5 3" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#DD0000"/><rect y="2" width="5" height="1" fill="#FFCE00"/></svg>`;
    if (kod === "en") return `<svg class="bayrak" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><clipPath id="gbS${n}"><path d="M0,0v30h60V0z"/></clipPath><clipPath id="gbT${n}"><path d="M30,15h30v15zv15H0zH0V0zV0h30z"/></clipPath><g clip-path="url(#gbS${n})"><path d="M0,0v30h60V0z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#gbT${n})" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g></svg>`;
    // Türkiye: ay ve yıldız (resmi oranlara yakın)
    const yildiz = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 38.2 : 100, a = Math.PI + i * Math.PI / 5;
      yildiz.push(`${(583.3 + r * Math.cos(a)).toFixed(1)},${(400 + r * Math.sin(a)).toFixed(1)}`);
    }
    return `<svg class="bayrak" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1200" height="800" fill="#E30A17"/><circle cx="425" cy="400" r="200" fill="#fff"/><circle cx="475" cy="400" r="160" fill="#E30A17"/><polygon points="${yildiz.join(" ")}" fill="#fff"/></svg>`;
  }

  function statikCevir() {
    if (!yabanci) return;
    const t = document.querySelector("title[data-en]");
    if (t) document.title = L(t.textContent, t.dataset.en, t.dataset.de);
    document.querySelectorAll("[data-en]").forEach(el => { if (el.tagName !== "TITLE") el.textContent = L(el.textContent, el.dataset.en, el.dataset.de); });
    for (const at of ["aria-label", "placeholder", "title"]) {
      document.querySelectorAll(`[data-en-${at}]`).forEach(el =>
        el.setAttribute(at, L(el.getAttribute(at), el.getAttribute(`data-en-${at}`), el.getAttribute(`data-de-${at}`))));
    }
  }

  function dilDegistir(yeni) {
    if (yeni === dil) return;
    yaz(yeni);
    window.dispatchEvent(new CustomEvent("dil-degisti", { detail: yeni }));
    const u = new URL(location.href);
    if (u.searchParams.has("dil")) { u.searchParams.delete("dil"); location.replace(u.href); }
    else location.reload();
  }

  // Üst çubuğun sağında bayrak düğmesi; dokununca dil listesi açılır
  function seciciEkle() {
    const menu = document.querySelector(".dil-yeri") || document.querySelector("nav.menu");
    if (!menu || menu.querySelector(".dil-secici")) return;
    const kap = document.createElement("div");
    kap.className = "dil-secici";
    const simdiki = DILLER.find(d => d.kod === dil);
    kap.innerHTML = `
      <button type="button" class="dil-dugme" aria-haspopup="true" aria-expanded="false" aria-label="${L("Dil", "Language")}: ${simdiki.ad}">
        ${bayrak(dil)}<span class="dil-kod">${dil.toUpperCase()}</span><span class="dil-ok" aria-hidden="true">▾</span>
      </button>
      <div class="dil-liste" role="menu" hidden>
        ${DILLER.map(d => `<button type="button" role="menuitemradio" aria-checked="${d.kod === dil}" lang="${d.kod}" data-dil="${d.kod}">
          ${bayrak(d.kod)}<span>${d.ad}</span>${d.kod === dil ? `<span class="dil-tik" aria-hidden="true">✓</span>` : ""}</button>`).join("")}
      </div>`;
    menu.appendChild(kap);
    const dugme = kap.querySelector(".dil-dugme"), liste = kap.querySelector(".dil-liste");
    const kapat = () => { liste.hidden = true; dugme.setAttribute("aria-expanded", "false"); };
    dugme.addEventListener("click", e => {
      e.stopPropagation();
      liste.hidden = !liste.hidden;
      dugme.setAttribute("aria-expanded", String(!liste.hidden));
      if (!liste.hidden) liste.querySelector('[aria-checked="true"]').focus();
    });
    liste.addEventListener("click", e => { const b = e.target.closest("[data-dil]"); if (b) dilDegistir(b.dataset.dil); });
    document.addEventListener("click", e => { if (!kap.contains(e.target)) kapat(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !liste.hidden) { kapat(); dugme.focus(); } });
  }

  document.addEventListener("DOMContentLoaded", () => { statikCevir(); seciciEkle(); });

  window.Dil = { dil, en, de, yabanci, L, sec, alan, yer, yerel, diller: DILLER };
})();
