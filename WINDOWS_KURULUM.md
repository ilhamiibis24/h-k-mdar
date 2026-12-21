# Hükümdar — Windows Masaüstü (.exe) Paketleme Rehberi

Bu proje **Electron + electron-builder** ile gerçek Windows `.exe` (hem kurulum sihirbazı hem de tek dosya taşınabilir `.exe`) üretecek şekilde yapılandırıldı. Oyun tüm harita, bayrak, ses ve verileri içinde barındırır; kurulduktan sonra tamamen **çevrimdışı (internetsiz)** çalışır.

## Yöntem 1: Windows Bilgisayarda Tek Tıkla `.exe` Üretme
1. Projeyi bilgisayarına indir (veya GitHub'dan klonla).
2. Bilgisayarında [Node.js LTS](https://nodejs.org) kurulu olduğundan emin ol.
3. Proje klasöründeki **`build-windows.bat`** dosyasına çift tıkla (veya terminalde `npm install && npm run dist:win` çalıştır).
4. Derleme bittiğinde **`release/`** klasöründe iki gerçek Windows paketi oluşur:
   - `Hukumdar-1.0.0-x64-nsis.exe` — Masaüstü ve Başlat Menüsü kısayolu oluşturan Türkçe kurulum sihirbazı
   - `Hukumdar-Tasinabilir-1.0.0.exe` — Kurulum gerektirmeden doğrudan açılan tek dosya `.exe`

## Yöntem 2: Node.js Kurmadan GitHub Üzerinden Otomatik `.exe` Alma
1. Projeyi GitHub'a aktar.
2. GitHub deposunda **Actions → Build Windows EXE → Run workflow** butonuna tıkla.
3. İşlem tamamlandığında **Artifacts** bölümünden **`Hukumdar-Windows-EXE`** arşivini indirip içindeki `.exe` dosyasını doğrudan Windows'ta çalıştır.

## Masaüstü Kısayolları
- **F11**: Tam Ekran Aç / Kapat
- **Alt + F4**: Oyundan Çık
- **Space**: Turu Bitir
- **Esc**: Duraklatma Menüsü
- **Fare Tekerleği**: 16× Net Yakınlaştırma
