// Kullanım istatistiği (yalnızca yönetici görür): GoatCounter
//
// - Çerez kullanmaz, IP adresi ya da kişisel bilgi saklamaz; ziyaretçiye izin ekranı göstermek gerekmez.
// - Sayılanlar: hangi sayfa açıldı (adres parametreleri olmadan), hangi güzergâha bakıldı, hangi dil seçildi,
//   paylaş / takvim / bilet düğmeleri.
// - Sonuçlar yalnızca https://KOD.goatcounter.com panelinde, hesaba giriş yapınca görünür. Panel varsayılan olarak
//   herkese kapalıdır; GoatCounter ayarlarında "public" açılmadığı sürece başkası göremez.
//
// KURULUM: goatcounter.com'da ücretsiz hesap açın, seçtiğiniz kodu aşağıya yazın. Kod boşken hiçbir şey sayılmaz.
//
// Kendi ziyaretlerinizin sayılmaması için bu cihazda bir kez şu adresi açın:  ...?sayma=hayir
// (geri açmak için ?sayma=evet). Ayar o tarayıcıda saklanır.
(function () {
  const GOATCOUNTER_KODU = "erman";   // panel: https://erman.goatcounter.com

  const oku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  const p = new URLSearchParams(location.search).get("sayma");
  if (p === "hayir") yaz("adalar-sayma", "hayir");
  if (p === "evet") yaz("adalar-sayma", "evet");
  const kapali = !GOATCOUNTER_KODU || oku("adalar-sayma") === "hayir"
    || /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);

  const bekleyen = [];
  const gonderilen = new Set();
  let hazir = false;

  function gonder(v) {
    if (kapali) return;
    if (!hazir) { bekleyen.push(v); return; }
    try { window.goatcounter.count(v); } catch (e) {}
  }

  // Olay: "rota/ERDEK-AVSA", "dil/en", "paylas/sefer" ... Aynı olay bir sayfa açılışında bir kez sayılır.
  function olay(ad, baslik) {
    if (gonderilen.has(ad)) return;
    gonderilen.add(ad);
    gonder({ path: ad, title: baslik || ad, event: true });
  }

  if (!kapali) {
    window.goatcounter = { no_onload: true };
    const s = document.createElement("script");
    s.async = true;
    // Sürümlü dosya + bütünlük kontrolü: dosya değiştirilirse tarayıcı çalıştırmaz (goatcounter.com/help/countjs-versions)
    s.src = "https://gc.zgo.at/count.v5.js";
    s.integrity = "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ";
    s.crossOrigin = "anonymous";
    s.dataset.goatcounter = `https://${GOATCOUNTER_KODU}.goatcounter.com/count`;
    s.onload = () => {
      hazir = true;
      // Sayfa görüntüleme: yalnızca sayfa adı (?nereden=... gibi parametreler olmadan)
      gonder({ path: location.pathname.replace(/\/$/, "/index.html"), title: document.title });
      // Uygulama olarak mı (ana ekrandan) yoksa tarayıcıdan mı açıldı
      const uyg = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
      olay(uyg ? "acilis/uygulama" : "acilis/tarayici");
      if (window.Dil) olay("dil/" + window.Dil.dil);
      bekleyen.splice(0).forEach(gonder);
    };
    document.head.appendChild(s);
  }

  // GELİŞTİRİLECEK: sayaç kodu girilmediği sürece her sayfanın altında kırmızı not görünür (kod girilince kendiliğinden kalkar)
  if (!GOATCOUNTER_KODU) {
    document.addEventListener("DOMContentLoaded", () => {
      const main = document.querySelector("main");
      if (!main) return;
      const n = document.createElement("p");
      n.className = "test-notu sayac-notu";
      const L = window.Dil ? window.Dil.L : (t => t);
      n.textContent = L("⚠️ Kullanım istatistiği (GoatCounter) henüz bağlı değil. Canlıya geçerken bağlanacak.",
        "⚠️ Usage statistics (GoatCounter) are not connected yet. To be connected when the site goes live.",
        "⚠️ Nutzungsstatistik (GoatCounter) ist noch nicht verbunden. Wird beim Live-Start verbunden.");
      main.appendChild(n);
    });
  }

  window.Sayac = { olay, bagli: !!GOATCOUNTER_KODU };
})();
