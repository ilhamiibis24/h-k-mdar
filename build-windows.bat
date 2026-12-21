@echo off
chcp 65001 >nul
title Hukumdar - Windows EXE Paketleyici
echo ======================================================
echo   HUKUMDAR - Gercek Windows (.exe) Paketi Olusturuluyor
echo ======================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [HATA] Node.js bulunamadi. Lutfen https://nodejs.org adresinden Node.js LTS kurun ve bilgisayari/terminali yeniden acin.
  pause
  exit /b 1
)

set CSC_IDENTITY_AUTO_DISCOVERY=false

if not exist "node_modules" (
  echo [1/3] Bagimliliklar indiriliyor...
  call npm install --legacy-peer-deps
  if %errorlevel% neq 0 (
    echo [HATA] npm install basarisiz oldu.
    pause
    exit /b 1
  )
)

echo [2/3] Oyun dosyalari derleniyor...
call npm run build
if %errorlevel% neq 0 (
  echo [HATA] Vite derlemesi basarisiz oldu.
  pause
  exit /b 1
)

echo [3/3] Windows kurulum (.exe) ve tasinabilir (.exe) paketleri olusturuluyor...
call npx electron-builder --win --x64
if %errorlevel% neq 0 (
  echo.
  echo [BILGI] Yonetici izni gerektiren imza/ikon adimi atlanarak yeniden deneniyor...
  call npx electron-builder --win --x64 -c.win.signAndEditExecutable=false
  if %errorlevel% neq 0 (
    echo [HATA] Paketleme sirasinda bir hata olustu.
    pause
    exit /b 1
  )
)

echo.
echo [BASARILI] Windows paketleri "release" klasorunde olusturuldu!
if exist "release" explorer "release"
pause
