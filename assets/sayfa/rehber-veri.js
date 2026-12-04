// Saatte bir değişen veri dosyalarını önbelleğe takılmadan yükler (rehber.html).
// Nöbetçi eczaneler her gün değişir: tarayıcı önbelleğinden eski kopyayı okumasın
document.write('<script src="data/eczane.js?t=' + Math.floor(Date.now() / 300000) + '"><\/script>');
