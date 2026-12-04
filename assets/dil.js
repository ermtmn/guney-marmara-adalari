// Dil seçimi: Türkçe (varsayılan) ve İngilizce. Tüm sayfalarda <head> içinde, diğer betiklerden önce yüklenir.
//
// Seçim bu cihazda saklanır ("adalar-dil"). Bağlantıyla da açılabilir: index.html?dil=en
// Telefonun dili ne olursa olsun site Türkçe açılır; İngilizceye menüdeki EN düğmesiyle geçilir.
//
// Sayfalarda kullanım:
//   HTML : <h1 data-en="Island Guide">Ada Rehberi</h1>   (data-en-aria-label, data-en-placeholder, data-en-title de olur)
//   JS   : Dil.L("Türkçe metin", "English text")
//   Veri : Dil.alan(kayit, "ozet")  -> kayit.en.ozet varsa onu, yoksa kayit.ozet
(function () {
  const ANAHTAR = "adalar-dil";
  const oku = () => { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } };
  const yaz = v => { try { localStorage.setItem(ANAHTAR, v); } catch (e) {} };

  const param = new URLSearchParams(location.search).get("dil");
  let dil = param === "en" || param === "tr" ? param : (oku() === "en" ? "en" : "tr");
  if (param === "en" || param === "tr") yaz(param);
  const en = dil === "en";
  document.documentElement.lang = dil;

  const L = (tr, ing) => (en && ing != null ? ing : tr);
  const alan = (kayit, k) => (en && kayit && kayit.en && kayit.en[k] != null ? kayit.en[k] : kayit ? kayit[k] : undefined);

  // Yer adlarındaki Türkçe ekler: "Saraylar (Marmara Adası)" -> "Saraylar (Marmara Island)", gemi "(sabah)" -> "(morning)"
  const YER = [[/ Adası\b/g, " Island"], [/\(sabah\)/g, "(morning)"], [/\(akşam\)/g, "(evening)"], [/ gişe\b/g, " ticket office"]];
  const yer = s => (en && s ? YER.reduce((t, [a, b]) => t.replace(a, b), String(s)) : s);

  // Tarih yazımı için yerel ayar
  const yerel = en ? "en-GB" : "tr-TR";

  function statikCevir() {
    if (!en) return;
    if (document.title && document.querySelector("title[data-en]")) document.title = document.querySelector("title").dataset.en;
    document.querySelectorAll("[data-en]").forEach(el => { if (el.tagName !== "TITLE") el.textContent = el.dataset.en; });
    document.querySelectorAll("[data-en-html]").forEach(el => { el.innerHTML = el.dataset.enHtml; });
    for (const at of ["aria-label", "placeholder", "title"]) {
      document.querySelectorAll(`[data-en-${at}]`).forEach(el => el.setAttribute(at, el.getAttribute(`data-en-${at}`)));
    }
  }

  // Menüye TR / EN düğmesi
  function dugmeEkle() {
    const menu = document.querySelector("nav.menu");
    if (!menu || menu.querySelector(".dil-dugme")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "dil-dugme";
    b.innerHTML = en ? `<span>TR</span>` : `<span>EN</span>`;
    b.setAttribute("aria-label", en ? "Türkçe'ye geç" : "Switch to English");
    b.setAttribute("lang", en ? "tr" : "en");
    b.onclick = () => {
      const yeni = en ? "tr" : "en";
      yaz(yeni);
      window.dispatchEvent(new CustomEvent("dil-degisti", { detail: yeni }));
      const u = new URL(location.href);
      if (u.searchParams.has("dil")) { u.searchParams.delete("dil"); location.replace(u.href); }
      else location.reload();
    };
    menu.appendChild(b);
  }

  document.addEventListener("DOMContentLoaded", () => { statikCevir(); dugmeEkle(); });

  window.Dil = { dil, en, L, alan, yer, yerel };
})();
