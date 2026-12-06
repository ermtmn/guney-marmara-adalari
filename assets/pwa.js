// Tüm sayfalarda: service worker kaydı (çevrimdışı çalışma), "Uygulamayı yükle" önerisi ve internet yok uyarısı.
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {}));
    // Yeni sürüm yüklenip devreye girince sayfayı bir kez yenile (eski dosyalarla açık kalmasın)
    const ilkKontrol = !!navigator.serviceWorker.controller;
    let yenilendi = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (ilkKontrol && !yenilendi) { yenilendi = true; location.reload(); }
    });
  }

  const L = (tr, en) => (window.Dil ? window.Dil.L(tr, en) : tr);
  const kaydet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const oku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yuklu = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  // --- İnternet yok uyarısı ---
  function baglantiCiz() {
    let s = document.getElementById("cevrimdisi");
    if (navigator.onLine) { if (s) s.remove(); return; }
    if (s) return;
    s = document.createElement("div");
    s.id = "cevrimdisi"; s.className = "cevrimdisi"; s.setAttribute("role", "status");
    s.textContent = L("📴 İnternet yok. En son kaydedilen tarife ve bilgiler gösteriliyor.", "📴 No internet. Showing the last saved timetable and information.");
    document.body.prepend(s);
  }
  window.addEventListener("online", baglantiCiz);
  window.addEventListener("offline", baglantiCiz);
  document.addEventListener("DOMContentLoaded", baglantiCiz);

  // --- "Uygulamayı yükle" ---
  if (yuklu || oku("adalar-yukle-kapat")) return;
  let istem = null;

  function seritGoster(metin, dugme) {
    if (document.getElementById("yukleSerit")) return;
    const s = document.createElement("div");
    s.id = "yukleSerit"; s.className = "yukle-serit";
    s.innerHTML = `<img src="assets/ikon/icon-192.png" alt="" width="36" height="36"><div class="yukle-metin">${metin}</div>`
      + (dugme ? `<button type="button" class="yukle-evet">${L("Yükle", "Install")}</button>` : "")
      + `<button type="button" class="yukle-kapat" aria-label="${L("Kapat", "Close")}">✕</button>`;
    document.body.appendChild(s);
    s.querySelector(".yukle-kapat").onclick = () => { s.remove(); kaydet("adalar-yukle-kapat", "1"); };
    const evet = s.querySelector(".yukle-evet");
    if (evet) evet.onclick = async () => {
      s.remove();
      if (!istem) return;
      istem.prompt();
      const secim = await istem.userChoice;
      if (secim.outcome !== "accepted") kaydet("adalar-yukle-kapat", "1");
      istem = null;
    };
  }

  // Android, Windows, Mac: tarayıcı yüklemeye hazır olduğunu bildirir
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    istem = e;
    seritGoster(L("<b>Uygulama olarak yükleyin</b><br>Ana ekrandan açılır, internet yokken de tarifeyi gösterir.",
      "<b>Install as an app</b><br>Opens from your home screen and shows the timetable even offline."), true);
  });
  window.addEventListener("appinstalled", () => { const s = document.getElementById("yukleSerit"); if (s) s.remove(); });

  // iPhone/iPad Safari: yükleme düğmesi yok, nasıl yapılacağını anlat
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) document.addEventListener("DOMContentLoaded", () =>
    seritGoster(L("<b>Ana ekrana ekleyin</b><br>Alttaki Paylaş <span aria-hidden=\"true\">⬆️</span> düğmesine, sonra <b>Ana Ekrana Ekle</b>'ye dokunun.",
      "<b>Add to Home Screen</b><br>Tap the Share <span aria-hidden=\"true\">⬆️</span> button below, then <b>Add to Home Screen</b>."), false));
})();
