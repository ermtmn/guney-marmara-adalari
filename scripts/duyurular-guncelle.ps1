# Firmaların iptal/ek sefer duyurularını toplar ve data/duyurular.js dosyasına yazar.
# Çalıştırma (Windows): powershell -ExecutionPolicy Bypass -File C:\Proje\scripts\duyurular-guncelle.ps1
# GitHub'da .github/workflows/veri-guncelle.yml saatte bir pwsh ile çalıştırır.
# Site bu dosyayı okur; tarayıcı başka sitelerden doğrudan veri çekemediği için bu betik gerekir.

$ErrorActionPreference = "Stop"
$kok = Split-Path $PSScriptRoot -Parent
$cikti = Join-Path (Join-Path $kok "data") "duyurular.js"
$UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"

# Güney Marmara adalarıyla ilgili duyuruları seçmek için anahtar kelimeler
$ADA = '(?i)Avşa|Avsa|Marmara|Ekinlik|Balıklı|Paşalimanı|Erdek|Tekirdağ|Saraylar|Adalar'
# Sefer durumu bildiren duyurular
$SEFER = '(?i)iptal|ek sefer|hava|fırtına|muhalefet|yapılamay|sefer'

function Get-Sayfa([string]$url) {
  $r = Invoke-WebRequest $url -UseBasicParsing -UserAgent $UA -TimeoutSec 30
  [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray())
}

function ConvertTo-Metin([string]$html) {
  $t = $html -replace '(?i)<br\s*/?>|</p>|</li>|</div>', "`n" -replace '<[^>]+>', ''
  $t = [System.Net.WebUtility]::HtmlDecode($t)
  ($t -split "`n" | ForEach-Object { ($_ -replace '\s+', ' ').Trim() } | Where-Object { $_ }) -join "`n"
}

function New-Firma($isletmeci, $renk) {
  [ordered]@{ isletmeci = $isletmeci; renk = $renk; durum = "ok"; duyurular = @() }
}

$firmalar = @()

# --- Gestaş: duyurular sayfasındaki "İPTAL/EK SEFER BİLGİSİ" kutusu ---
$f = New-Firma "Gestaş" "#0b6fa4"
try {
  $c = Get-Sayfa "https://gdu.com.tr/gduonline/duyurular"
  $m = [regex]::Match($c, '(?s)<h5[^>]*>\s*İPTAL/EK SEFER BİLGİSİ\s*</h5>(.*?)</div>\s*</div>')
  if ($m.Success) {
    $metin = ConvertTo-Metin $m.Groups[1].Value
    if ($metin -match $ADA) {
      $f.duyurular += [ordered]@{ tur = "Duyuru"; baslik = "İptal/Ek Sefer Bilgisi"; metin = $metin; tarih = "" }
    }
  }
} catch { $f.durum = "hata" }
$firmalar += $f

# --- Marmara RoRo: duyurular sayfasındaki metin duyuruları ve görsel duyurular ---
# İptal/ek sefer duyuruları resim olarak paylaşılıyor ("02.12.2026 ... İPTAL EDİLMİŞTİR").
# Her yeni resim bir kez indirilip scripts/gorsel-oku.js ile okunur (tesseract); sonuç data/duyuru-arsiv.json'da
# saklanır. Böylece aynı resim her saat yeniden okunmaz, firma sitesinden kalkan duyurular da geçmişte görünür.
$arsivDosya = Join-Path (Join-Path $kok "data") "duyuru-arsiv.json"
$ARSIV_GUN = 45   # bu kadar günden eski duyurular arşivden silinir
$arsiv = [ordered]@{}
if (Test-Path $arsivDosya) {
  $eski = [IO.File]::ReadAllText($arsivDosya) | ConvertFrom-Json
  foreach ($p in $eski.PSObject.Properties) { $arsiv[$p.Name] = $p.Value }
}
$ocrVar = [bool](Get-Command tesseract -ErrorAction SilentlyContinue) -and [bool](Get-Command node -ErrorAction SilentlyContinue)

$f = New-Firma "Marmara RoRo" "#c8372d"
try {
  $taban = "https://www.marmararoro.com"
  $c = Get-Sayfa "$taban/duyurular.html"
  $gorulen = @{}
  foreach ($m in [regex]::Matches($c, '(?s)<a[^>]+href="https://www\.marmararoro\.com/duyurular/(\d+)"[^>]*>(.*?)</a>')) {
    $no = $m.Groups[1].Value
    $metin = ConvertTo-Metin $m.Groups[2].Value
    if (-not $metin -or $gorulen.ContainsKey($no)) { continue }
    $gorulen[$no] = $true
    if ($metin -match $SEFER) {
      $f.duyurular += [ordered]@{ tur = "Duyuru"; baslik = ""; metin = $metin; tarih = "" }
    }
  }

  # Görsel duyurular: /uploads/announcements/... altındaki resimler
  $resimler = [regex]::Matches($c, '(?i)<img[^>]+src="([^"]*/uploads/announcements/[^"]+\.(?:jpe?g|png|webp))"') |
    ForEach-Object {
      $u = $_.Groups[1].Value
      if ($u -notmatch '^https?://') { $u = $taban + "/" + $u.TrimStart("/") }
      # Sunucu adresleri sıkıştırıp değişken kodla verir: x6b0e...jpeg.pagespeed.ic.MakLKSuhhX.jpg -> 6b0e...jpeg
      $u -replace '/x([^/]+?\.(?:jpe?g|png|webp))\.pagespeed\.[^/]+$', '/$1'
    } |
    Select-Object -Unique
  foreach ($u in $resimler) {
    if ($arsiv.Contains($u) -or -not $ocrVar) { continue }
    # Güvenlik: yalnızca Marmara RoRo'nun kendi duyuru klasöründeki resimler indirilir
    if ($u -notmatch '^https://www\.marmararoro\.com/uploads/announcements/[\w\-/]+\.(jpe?g|png|webp)$') { "Atlandı (beklenmeyen adres): $u"; continue }
    # Dosya adı adresten alınmaz (rastgele ad): adresteki tuhaf karakterler dosya yoluna karışmasın
    $gecici = Join-Path ([IO.Path]::GetTempPath()) ("duyuru-" + [guid]::NewGuid().ToString("N") + ".img")
    try {
      Invoke-WebRequest $u -UseBasicParsing -UserAgent $UA -TimeoutSec 30 -OutFile $gecici -MaximumRedirection 3
      $o = (& node (Join-Path $PSScriptRoot "gorsel-oku.js") $gecici) | ConvertFrom-Json
      if ($o.metin) {
        $arsiv[$u] = [ordered]@{ tur = $o.tur; tarih = $o.tarih; metin = $o.metin; ilkGorulme = (Get-Date).ToString("yyyy-MM-ddTHH:mm") }
        "Marmara RoRo görseli okundu: $u -> $($o.tur) $($o.tarih)"
      }
    } catch { "Marmara RoRo görseli okunamadı: $u ($($_.Exception.Message))" }
    finally { Remove-Item $gecici -ErrorAction SilentlyContinue }
  }
} catch { $f.durum = "hata" }

# Arşivdeki görsel duyurular (sitede kalmasa da) eklenir; tarihi olmayanlar ilk görüldüğü güne göre yaşlanır
$sinir = (Get-Date).AddDays(-$ARSIV_GUN).ToString("yyyy-MM-dd")
$yeniArsiv = [ordered]@{}
foreach ($u in $arsiv.Keys) {
  $a = $arsiv[$u]
  $gun = if ($a.tarih) { $a.tarih } else { "$($a.ilkGorulme)".Substring(0, 10) }
  if ($gun -lt $sinir) { continue }
  # Aynı duyuru farklı adresle ikinci kez gelirse (aynı tarih ve metin) tekrar eklenmez
  if (@($yeniArsiv.Values | Where-Object { $_.tarih -eq $a.tarih -and $_.metin -eq $a.metin }).Count) { continue }
  $yeniArsiv[$u] = $a
}
$f.duyurular += @($yeniArsiv.Keys | ForEach-Object {
    $a = $yeniArsiv[$_]
    [ordered]@{ tur = $a.tur; baslik = ""; metin = $a.metin; tarih = $a.tarih; gorsel = $_ }
  } | Sort-Object { $_.tarih } -Descending)
$firmalar += $f
$arsivJson = if ($yeniArsiv.Count) { $yeniArsiv | ConvertTo-Json -Depth 4 } else { "{}" }
[IO.File]::WriteAllText($arsivDosya, $arsivJson + "`n", (New-Object System.Text.UTF8Encoding $false))

# --- CNR RoRo: ana sayfadaki duyuru şeridi ---
$f = New-Firma "CNR RoRo" "#c26a00"
try {
  $c = Get-Sayfa "https://cnrroro.com/"
  $m = [regex]::Match($c, '(?s)<div class="notice".*?<p[^>]*>(.*?)</p>')
  if ($m.Success) {
    $metin = (ConvertTo-Metin $m.Groups[1].Value) -replace '\s*🚢\s*', ' '
    $metin = ($metin -replace '\s+', ' ').Trim()
    if ($metin) { $f.duyurular += [ordered]@{ tur = "Duyuru"; baslik = ""; metin = $metin; tarih = "" } }
  }
} catch { $f.durum = "hata" }
$firmalar += $f

# --- İDO: iptal ve ek sefer duyuruları (yalnızca ada hatları) ---
$f = New-Firma "İDO" "#1a3d8f"
try {
  foreach ($tip in @("CANCEL_VOYAGE", "ADDITIONAL_VOYAGE")) {
    $r = Invoke-WebRequest "https://api.ido.com.tr/idows/v2/announcements?searchType=$tip" -Method Post `
      -ContentType "application/json" -Body "{}" -UseBasicParsing -UserAgent $UA -TimeoutSec 30
    $j = [Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()) | ConvertFrom-Json
    foreach ($d in $j.results) {
      if ("$($d.announcementTitle) $($d.announcementContent)" -match $ADA) {
        $f.duyurular += [ordered]@{
          tur = $d.creationType; baslik = ($d.announcementTitle -replace '\s+', ' ').Trim()
          metin = $d.announcementContent; tarih = $d.announcementDate
        }
      }
    }
  }
} catch { $f.durum = "hata" }
$firmalar += $f

# --- Tüm firmalar: metin duyurularına tarih ve arşiv ---
# tarih : duyurunun ilgili olduğu gün. Metinde yazıyorsa oradan ("03.12.2026", "3 Aralık"), İDO'da duyuru tarihinden.
# yayin : duyurunun ilk görüldüğü gün (tarih yoksa sayfadaki tarih filtresi buna göre çalışır)
# aktif : duyuru şu an firmanın sitesinde duruyor mu (kalkan duyurular 45 gün "geçmiş" olarak gösterilir)
$AYLAR_TR = @{ "ocak"=1; "şubat"=2; "subat"=2; "mart"=3; "nisan"=4; "mayıs"=5; "mayis"=5; "haziran"=6; "temmuz"=7;
  "ağustos"=8; "agustos"=8; "eylül"=9; "eylul"=9; "ekim"=10; "kasım"=11; "kasim"=11; "aralık"=12; "aralik"=12 }
function Get-MetinTarihi([string]$t) {
  $m = [regex]::Match($t, '\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b')
  if ($m.Success) { return "{0}-{1:D2}-{2:D2}" -f [int]$m.Groups[3].Value, [int]$m.Groups[2].Value, [int]$m.Groups[1].Value }
  $m = [regex]::Match($t.ToLower([Globalization.CultureInfo]::GetCultureInfo("tr-TR")), '\b(\d{1,2})\s+(ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik)\b(?:\s+(20\d{2}))?')
  if ($m.Success) {
    $ay = $AYLAR_TR[$m.Groups[2].Value]; $simdi = Get-Date
    $yil = if ($m.Groups[3].Success) { [int]$m.Groups[3].Value } else { $simdi.Year }
    # Yılsız tarih: aralıkta "5 Ocak" yazıyorsa gelecek yıldır
    if (-not $m.Groups[3].Success -and ($ay - $simdi.Month) -lt -6) { $yil++ }
    return "{0}-{1:D2}-{2:D2}" -f $yil, $ay, [int]$m.Groups[1].Value
  }
  # İDO: "2026-12-03T10:00:00" ya da benzeri
  $m = [regex]::Match($t, '\b(20\d{2})-(\d{2})-(\d{2})')
  if ($m.Success) { return "$($m.Groups[1].Value)-$($m.Groups[2].Value)-$($m.Groups[3].Value)" }
  return ""
}
function Get-Ozet([string]$t) {
  $b = [Security.Cryptography.SHA1]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($t))
  -join ($b[0..5] | ForEach-Object { $_.ToString("x2") })
}

$metinArsivDosya = Join-Path (Join-Path $kok "data") "duyuru-metin-arsiv.json"
$metinArsiv = [ordered]@{}
if (Test-Path $metinArsivDosya) {
  $eski = [IO.File]::ReadAllText($metinArsivDosya) | ConvertFrom-Json
  foreach ($p in $eski.PSObject.Properties) { $metinArsiv[$p.Name] = $p.Value }
}
$bugun = (Get-Date).ToString("yyyy-MM-dd")
foreach ($fi in $firmalar) {
  $simdikiler = @{}
  foreach ($d in @($fi.duyurular | Where-Object { -not $_.gorsel })) {
    $anahtar = "$($fi.isletmeci)|$(Get-Ozet "$($d.baslik)`n$($d.metin)")"
    $simdikiler[$anahtar] = $true
    $tarih = Get-MetinTarihi "$($d.baslik) $($d.metin)"
    if (-not $tarih -and $d.tarih) { $tarih = Get-MetinTarihi "$($d.tarih)" }
    $yayin = if ($metinArsiv.Contains($anahtar)) { $metinArsiv[$anahtar].yayin } else { $bugun }
    # Türü belirtilmemiş duyurular metne göre etiketlenir ("Erdek seferleri" içindeki "ek sefer" sayılmasın)
    $tur = $d.tur
    if ($tur -eq "Duyuru") {
      if ("$($d.baslik) $($d.metin)" -match '(?i)iptal|yapılamay|yapilamay') { $tur = "İptal" }
      elseif ("$($d.baslik) $($d.metin)" -match '(?i)(^|[^a-zçğıöşü])ek sefer') { $tur = "Ek Sefer" }
    }
    $metinArsiv[$anahtar] = [ordered]@{ isletmeci = $fi.isletmeci; tur = $tur; baslik = $d.baslik; metin = $d.metin
      tarih = $tarih; yayin = $yayin; aktif = $true }
  }
  # Sitesi okunabildiyse, bu çalışmada görünmeyen duyurular artık sitede değil
  if ($fi.durum -eq "ok") {
    foreach ($k in @($metinArsiv.Keys)) {
      if ($metinArsiv[$k].isletmeci -eq $fi.isletmeci -and -not $simdikiler.ContainsKey($k)) { $metinArsiv[$k].aktif = $false }
    }
  }
  # Görsel duyurular (Marmara RoRo): yayın günü ilk görüldüğü gün, sitede duruyorsa aktif
  foreach ($d in @($fi.duyurular | Where-Object { $_.gorsel })) {
    $a = $arsiv[$d.gorsel]
    $d.yayin = if ($a -and $a.ilkGorulme) { "$($a.ilkGorulme)".Substring(0, 10) } else { $bugun }
    $d.aktif = ($fi.durum -ne "ok") -or ($resimler -contains $d.gorsel)
  }
}
# 45 günden eski ve artık sitede olmayan metin duyurularını sil
$sinir = (Get-Date).AddDays(-$ARSIV_GUN).ToString("yyyy-MM-dd")
$yeniMetin = [ordered]@{}
foreach ($k in $metinArsiv.Keys) {
  $a = $metinArsiv[$k]
  $gun = if ($a.tarih) { $a.tarih } else { $a.yayin }
  if (-not $a.aktif -and $gun -lt $sinir) { continue }
  $yeniMetin[$k] = $a
}
foreach ($fi in $firmalar) {
  $gorseller = @($fi.duyurular | Where-Object { $_.gorsel })
  $metinler = @($yeniMetin.Values | Where-Object { $_.isletmeci -eq $fi.isletmeci } | ForEach-Object {
      [ordered]@{ tur = $_.tur; baslik = $_.baslik; metin = $_.metin; tarih = $_.tarih; yayin = $_.yayin; aktif = [bool]$_.aktif }
    })
  # Sıra: sitede duranlar önce, sonra en yeni tarihli
  $fi.duyurular = @(@($metinler + $gorseller) | Sort-Object @{ Expression = { [bool]$_.aktif }; Descending = $true },
    @{ Expression = { if ($_.tarih) { $_.tarih } else { $_.yayin } }; Descending = $true })
}
$metinJson = if ($yeniMetin.Count) { $yeniMetin | ConvertTo-Json -Depth 4 } else { "{}" }
[IO.File]::WriteAllText($metinArsivDosya, $metinJson + "`n", (New-Object System.Text.UTF8Encoding $false))

$veri = [ordered]@{ guncelleme = (Get-Date).ToString("yyyy-MM-ddTHH:mm"); firmalar = $firmalar }
$json = $veri | ConvertTo-Json -Depth 6
$icerik = "// Bu dosya scripts/duyurular-guncelle.ps1 tarafından otomatik oluşturulur. Elle düzenlemeyin.`nwindow.DUYURU_VERISI = $json;`n"
[IO.File]::WriteAllText($cikti, $icerik, (New-Object System.Text.UTF8Encoding $false))

foreach ($x in $firmalar) { "{0,-14} durum={1,-5} duyuru={2}" -f $x.isletmeci, $x.durum, $x.duyurular.Count }
"Yazıldı: $cikti"

# --- MGM 3 günlük deniz tahmin bülteni: Marmara bölgesi -> data/hava.js ---
$havaCikti = Join-Path (Join-Path $kok "data") "hava.js"
$AYLAR = @{ "Ocak"=1; "Şubat"=2; "Mart"=3; "Nisan"=4; "Mayıs"=5; "Haziran"=6; "Temmuz"=7; "Ağustos"=8; "Eylül"=9; "Ekim"=10; "Kasım"=11; "Aralık"=12 }
try {
  $c = Get-Sayfa "https://www.mgm.gov.tr/mobile/denizcilik-3-gunluk-haritali.aspx"
  $yayin = [regex]::Match($c, 'Yayın Tarihi:</strong>\s*([\d.]+)').Groups[1].Value
  $gunler = @()
  # Her gün bir <h2> başlığıyla başlar
  $parcalar = [regex]::Split($c, '<h2>') | Select-Object -Skip 1
  foreach ($p in $parcalar) {
    $baslik = [regex]::Match($p, '^(.*?)</h2>').Groups[1].Value.Trim()
    $tm = [regex]::Match($baslik, '(\d+)\s+(\S+)\s+(\d{4})')
    if (-not $tm.Success -or -not $AYLAR.ContainsKey($tm.Groups[2].Value)) { continue }
    $tarih = "{0}-{1:D2}-{2:D2}" -f [int]$tm.Groups[3].Value, $AYLAR[$tm.Groups[2].Value], [int]$tm.Groups[1].Value
    $firtina = ConvertTo-Metin ([regex]::Match($p, '(?s)<h3>Fırtına</h3>\s*<p>(.*?)</p>').Groups[1].Value)
    $blok = [regex]::Match($p, '(?s)<h4>Marmara</h4>(.*?)(<h4>|<h2>|$)').Groups[1].Value
    $alan = { param($ad) ConvertTo-Metin ([regex]::Match($blok, "(?s)<strong>$ad</strong>:\s*<em>(.*?)</em>").Groups[1].Value) }
    $gunler += [ordered]@{
      tarih = $tarih; baslik = $baslik
      firtina = $firtina; firtinaMarmara = [bool]($firtina -match 'Marmara')
      hava = (& $alan "Hava Durumu"); ruzgar = (& $alan "Rüzgar"); dalga = (& $alan "Dalga"); gorus = (& $alan "Görüş")
    }
  }
  if (-not $gunler.Count) { throw "Bültende gün bulunamadı" }
  $hv = [ordered]@{ guncelleme = (Get-Date).ToString("yyyy-MM-ddTHH:mm"); yayin = $yayin; durum = "ok"; kaynak = "mgm"; gunler = $gunler }
} catch {
  "MGM deniz bülteni alınamadı: $($_.Exception.Message)"
  $hv = [ordered]@{ guncelleme = (Get-Date).ToString("yyyy-MM-ddTHH:mm"); yayin = ""; durum = "hata"; kaynak = ""; gunler = @() }
}

# --- Yedek hava kaynağı: Open-Meteo (ücretsiz, anahtar gerektirmez) ---
# MGM yanıt vermezse (kesinti ya da yurtdışı erişim engeli; GitHub sunucuları yurtdışında) aynı biçimde veri üretilir.
$OM_KONUM = @{ "91008" = @(40.398, 27.793); "91018" = @(40.613, 27.616); "91003" = @(40.352, 27.977); "95901" = @(40.978, 27.511) }
$OM_DENIZ = @(40.65, 27.75)   # Marmara Denizi, adalar arası
# WMO hava kodu -> MGM hadise kodu (sayfadaki simge ve metinler MGM kodlarıyla çalışır)
$WMO = @{ 0="A"; 1="AB"; 2="PB"; 3="CB"; 45="SIS"; 48="SIS"; 51="HY"; 53="HY"; 55="Y"; 56="KKY"; 57="KKY"; 61="HY"; 63="Y"; 65="KY"
  66="KKY"; 67="KKY"; 71="HKY"; 73="K"; 75="YKY"; 77="K"; 80="HSY"; 81="SY"; 82="KSY"; 85="K"; 86="YKY"; 95="GSY"; 96="KGY"; 99="KGY" }
$BOFOR_SINIR = @(1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118)
function Get-Bofor([double]$kmh) { for ($i = 0; $i -lt $BOFOR_SINIR.Count; $i++) { if ($kmh -lt $BOFOR_SINIR[$i]) { return $i } }; return 12 }
function Get-RuzgarAdi([double]$derece) {
  $adlar = @("Yıldız", "Poyraz", "Gündoğusu", "Keşişleme", "Kıble", "Lodos", "Batı", "Karayel")
  return $adlar[[int][math]::Floor((($derece % 360) + 22.5) / 45) % 8]
}
function Get-OpenMeteo([double]$enlem, [double]$boylam, [string]$alanlar, [int]$gun, [string]$tur = "forecast") {
  $ev = if ($tur -eq "marine") { "https://marine-api.open-meteo.com/v1/marine" } else { "https://api.open-meteo.com/v1/forecast" }
  $u = "{0}?latitude={1}&longitude={2}&daily={3}&timezone=Europe%2FIstanbul&forecast_days={4}" -f $ev,
    $enlem.ToString([Globalization.CultureInfo]::InvariantCulture), $boylam.ToString([Globalization.CultureInfo]::InvariantCulture), $alanlar, $gun
  return (Invoke-RestMethod $u -UserAgent $UA -TimeoutSec 30).daily
}

if ($hv.durum -ne "ok") {
  try {
    $d = Get-OpenMeteo $OM_DENIZ[0] $OM_DENIZ[1] "wind_speed_10m_max,wind_direction_10m_dominant" 3
    $m = Get-OpenMeteo $OM_DENIZ[0] $OM_DENIZ[1] "wave_height_max" 3 "marine"
    $gunler = @()
    for ($i = 0; $i -lt $d.time.Count; $i++) {
      $bf = Get-Bofor ([double]$d.wind_speed_10m_max[$i])
      $kuvvet = if ($bf -gt 1) { "$($bf - 1)-$bf" } else { "$bf" }
      $dalga = if ($null -ne $m.wave_height_max[$i]) { "En fazla $(([double]$m.wave_height_max[$i]).ToString("0.0", [Globalization.CultureInfo]::GetCultureInfo("tr-TR"))) metre" } else { "" }
      $gunler += [ordered]@{ tarih = $d.time[$i]; baslik = ""; firtina = ""; firtinaMarmara = ($bf -ge 8); hava = ""
        ruzgar = "$(Get-RuzgarAdi ([double]$d.wind_direction_10m_dominant[$i])) $kuvvet kuvvetinde"; dalga = $dalga; gorus = "" }
    }
    $hv = [ordered]@{ guncelleme = (Get-Date).ToString("yyyy-MM-ddTHH:mm"); yayin = ""; durum = "ok"; kaynak = "open-meteo"; gunler = $gunler }
    "Deniz tahmini yedek kaynaktan (Open-Meteo) alındı"
  } catch { "Open-Meteo deniz tahmini de alınamadı: $($_.Exception.Message)" }
}
# --- MGM konum bazlı 5 günlük tahmin (iskelelerin bağlı olduğu ilçeler) ---
# istNo -> ilçe adı (MGM servis.mgm.gov.tr/web/merkezler/ililcesi listesinden)
$ISTASYONLAR = [ordered]@{ "91008" = "Erdek"; "91018" = "Marmara"; "91003" = "Bandırma"; "95901" = "Süleymanpaşa" }
$lokasyon = [ordered]@{}
foreach ($ist in $ISTASYONLAR.Keys) {
  try {
    $r = Invoke-WebRequest "https://servis.mgm.gov.tr/web/tahminler/gunluk?istno=$ist" -UseBasicParsing -UserAgent $UA -TimeoutSec 30 `
      -Headers @{ Origin = "https://www.mgm.gov.tr"; Referer = "https://www.mgm.gov.tr/" }
    $t = ([Text.Encoding]::UTF8.GetString($r.RawContentStream.ToArray()) | ConvertFrom-Json)[0]
    $gunler = @()
    $gorulen = @{}
    # Gün0 bugündür; MGM öğleden sonra Gün1'i yarına kaydırdığı için Gün0 da alınır
    foreach ($n in 0..5) {
      # PowerShell 7 (GitHub) tarihleri DateTime'a çevirir, Windows PowerShell 5.1 metin bırakır
      $ham = $t."tarihGun$n"
      if ($null -eq $ham) { continue }
      if ($ham -is [datetime]) { $tarihStr = $ham.ToUniversalTime().ToString("yyyy-MM-dd") }
      elseif (([string]$ham).Length -ge 10) { $tarihStr = ([string]$ham).Substring(0, 10) }
      else { continue }
      if ($gorulen.ContainsKey($tarihStr)) { continue }
      $gorulen[$tarihStr] = $true
      $gunler += [ordered]@{
        tarih = $tarihStr
        enDusuk = $t."enDusukGun$n"; enYuksek = $t."enYuksekGun$n"; hadise = $t."hadiseGun$n"
        ruzgarHiz = $t."ruzgarHizGun$n"; ruzgarYon = $t."ruzgarYonGun$n"
        nemMin = $t."enDusukNemGun$n"; nemMax = $t."enYuksekNemGun$n"
      }
    }
    if (-not $gunler.Count) { throw "Tahminde gün yok" }
    $lokasyon[$ist] = [ordered]@{ ad = $ISTASYONLAR[$ist]; kaynak = "mgm"; gunler = $gunler }
  } catch {
    "MGM $($ISTASYONLAR[$ist]) tahmini alınamadı: $($_.Exception.Message)"
    # Yedek: Open-Meteo
    try {
      $k = $OM_KONUM[$ist]
      $o = Get-OpenMeteo $k[0] $k[1] "weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_direction_10m_dominant,relative_humidity_2m_max,relative_humidity_2m_min" 5
      $gunler = @()
      for ($i = 0; $i -lt $o.time.Count; $i++) {
        $gunler += [ordered]@{
          tarih = $o.time[$i]
          enDusuk = [math]::Round([double]$o.temperature_2m_min[$i]); enYuksek = [math]::Round([double]$o.temperature_2m_max[$i])
          hadise = $(if ($WMO.ContainsKey([int]$o.weather_code[$i])) { $WMO[[int]$o.weather_code[$i]] } else { "CB" })
          ruzgarHiz = [math]::Round([double]$o.wind_speed_10m_max[$i]); ruzgarYon = [math]::Round([double]$o.wind_direction_10m_dominant[$i])
          nemMin = [math]::Round([double]$o.relative_humidity_2m_min[$i]); nemMax = [math]::Round([double]$o.relative_humidity_2m_max[$i])
        }
      }
      $lokasyon[$ist] = [ordered]@{ ad = $ISTASYONLAR[$ist]; kaynak = "open-meteo"; gunler = $gunler }
    } catch { "Open-Meteo $($ISTASYONLAR[$ist]) tahmini de alınamadı: $($_.Exception.Message)" }
  }
}
# Hangi kaynak kullanıldı (sayfada "Kaynak:" satırı için)
$kaynaklar = @(@(@($hv.kaynak) + @($lokasyon.Values | ForEach-Object { $_.kaynak })) | Where-Object { $_ } | Select-Object -Unique)
$hv.kaynak = if ($kaynaklar.Count -gt 1) { "karma" } elseif ($kaynaklar.Count) { $kaynaklar[0] } else { "" }
$hv.lokasyon = $lokasyon
"MGM lokasyon  istasyon=$($lokasyon.Count)/$($ISTASYONLAR.Count)"

$icerik = "// Bu dosya scripts/duyurular-guncelle.ps1 tarafından otomatik oluşturulur. Kaynak: MGM (deniz bülteni ve konum bazlı günlük tahmin).`nwindow.HAVA_VERISI = $($hv | ConvertTo-Json -Depth 5);`n"
[IO.File]::WriteAllText($havaCikti, $icerik, (New-Object System.Text.UTF8Encoding $false))
"MGM hava      durum=$($hv.durum) gün=$($hv.gunler.Count)"
"Yazıldı: $havaCikti"
