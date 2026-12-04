// Tüm sayfalarda ortak "Paylaş" düğmesi.
// Telefonda (iOS/Android, tarayıcı ya da ana ekrana eklenmiş uygulama) sistemin kendi paylaşım ekranı açılır:
// WhatsApp, Instagram, Facebook, Telegram, Mesajlar, Mail... telefonda yüklü ne varsa orada çıkar.
// Bu ekranın olmadığı yerlerde (çoğu masaüstü tarayıcı) kendi seçim penceremiz açılır.
//
// Kullanım: Paylas.ac({ baslik: "...", metin: "...", link: "https://..." })
(function () {
  const L = (tr, en) => (window.Dil ? window.Dil.L(tr, en) : tr);
  const kacis = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // Bağlantı ile paylaşılabilen uygulamalar (Instagram'ın web paylaşım adresi yok; telefonda sistem ekranından çıkar)
  const HEDEFLER = [
    { ad: "WhatsApp", renk: "#25d366", simge: "💬", url: (m, l) => `https://wa.me/?text=${encodeURIComponent(m + (l ? "\n" + l : ""))}` },
    { ad: "Facebook", renk: "#1877f2", simge: "📘", url: (m, l) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(l || location.href)}` },
    { ad: "Telegram", renk: "#229ed9", simge: "✈️", url: (m, l) => `https://t.me/share/url?url=${encodeURIComponent(l || location.href)}&text=${encodeURIComponent(m)}` },
    { ad: "X", renk: "#111111", simge: "𝕏", url: (m, l) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(m)}&url=${encodeURIComponent(l || location.href)}` },
    { ad: "SMS", renk: "#34c759", simge: "✉️", url: (m, l) => `sms:?&body=${encodeURIComponent(m + (l ? "\n" + l : ""))}` },
    { ad: L("E-posta", "Email"), renk: "#6b7785", simge: "📧", url: (m, l, b) => `mailto:?subject=${encodeURIComponent(b || "")}&body=${encodeURIComponent(m + (l ? "\n\n" + l : ""))}` },
  ];

  async function kopyala(metin) {
    try { await navigator.clipboard.writeText(metin); return true; }
    catch (e) {
      const t = document.createElement("textarea");
      t.value = metin; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e2) {}
      t.remove(); return ok;
    }
  }

  function pencereKapat() {
    const p = document.getElementById("paylasPencere");
    if (p) p.remove();
    document.removeEventListener("keydown", escKapat);
  }
  const escKapat = e => { if (e.key === "Escape") pencereKapat(); };

  function pencereAc({ baslik, metin, link }) {
    pencereKapat();
    const p = document.createElement("div");
    p.id = "paylasPencere"; p.className = "paylas-arka";
    p.innerHTML = `
      <div class="paylas-kutu" role="dialog" aria-modal="true" aria-labelledby="paylasBaslik">
        <div class="paylas-ust"><b id="paylasBaslik">${L("Paylaş", "Share")}</b><button type="button" class="paylas-kapat" aria-label="${L("Kapat", "Close")}">✕</button></div>
        ${baslik ? `<p class="paylas-onizleme">${kacis(baslik)}</p>` : ""}
        <div class="paylas-izgara">
          ${HEDEFLER.map((h, i) => `<a class="paylas-hedef" data-i="${i}" href="#" style="--h:${h.renk}"><span>${h.simge}</span>${h.ad}</a>`).join("")}
          <button type="button" class="paylas-hedef" data-kopyala style="--h:#e1306c"><span>📷</span>Instagram</button>
          <button type="button" class="paylas-hedef" data-kopyala style="--h:#0b6fa4"><span>🔗</span>${L("Bağlantıyı Kopyala", "Copy Link")}</button>
        </div>
        <p class="paylas-not" hidden></p>
      </div>`;
    document.body.appendChild(p);
    const not = p.querySelector(".paylas-not");
    p.addEventListener("click", async e => {
      if (e.target === p || e.target.closest(".paylas-kapat")) return pencereKapat();
      const h = e.target.closest("[data-i]");
      if (h) {
        e.preventDefault();
        const hedef = HEDEFLER[+h.dataset.i];
        if (window.Sayac) window.Sayac.olay("paylas-hedef/" + hedef.ad);
        const url = hedef.url(metin, link, baslik);
        if (/^https:/.test(url)) window.open(url, "_blank", "noopener"); else location.href = url;
        return pencereKapat();
      }
      const k = e.target.closest("[data-kopyala]");
      if (k) {
        const ok = await kopyala(metin + (link ? "\n" + link : ""));
        not.hidden = false;
        not.textContent = !ok ? L("Kopyalanamadı.", "Could not copy.") : /Instagram/.test(k.textContent)
          ? L("Metin kopyalandı. Instagram'da mesaj ya da hikâyeye yapıştırabilirsiniz.", "Text copied. You can paste it into an Instagram message or story.")
          : L("Kopyalandı.", "Copied.");
      }
    });
    document.addEventListener("keydown", escKapat);
    p.querySelector(".paylas-kapat").focus();
  }

  async function ac(veri) {
    const v = { baslik: veri.baslik || document.title, metin: veri.metin || veri.baslik || "", link: veri.link || location.href };
    // Telefonun kendi paylaşım ekranı (iOS Safari, Android Chrome, ana ekrana eklenmiş uygulama, mobil uygulama kabuğu)
    if (navigator.share) {
      try { await navigator.share({ title: v.baslik, text: v.metin, url: v.link }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }   // kullanıcı vazgeçti
    }
    pencereAc(v);
  }

  // Düğmelerde kullanılacak paylaş simgesi (kutudan çıkan ok)
  const simge = `<svg class="paylas-simge" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;

  window.Paylas = { ac, simge };
})();
