// Saatte bir değişen veri dosyalarını önbelleğe takılmadan yükler (index.html).
// Saatte bir güncellenen dosyalar: tarayıcı önbelleğinden eski kopyayı okumasın
const tazele = "?t=" + Math.floor(Date.now() / 300000);   // 5 dakikada bir değişen ek
document.write('<script src="data/duyurular.js' + tazele + '"><\/script>');
document.write('<script src="data/hava.js' + tazele + '"><\/script>');
document.write('<script src="data/tarifeler.js' + tazele + '"><\/script>');
