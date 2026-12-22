# Actualización: Íconos PNG (PWA) + Recordatorio en calendario

Este ZIP contiene **únicamente los archivos nuevos y modificados**.
**NO incluye** `frontend/src/data/content.js`, `.env`, `backend/`, `supabase/`, `node_modules` ni `.git`, así que tu marca, llaves, CORS, recuperación de contraseña, foto real del perrito y escáner QR quedan intactos.
**No requiere `npm install`.**

## 1. Descomprimir desde Windows PowerShell
Asegúrate de haber descargado el ZIP en `Downloads` y ejecuta:

```powershell
cd $HOME\Downloads
Expand-Archive -Path .\ecopatitas-actualizacion-pwa-calendario.zip -DestinationPath . -Force
```

## 2. Subir a GitHub (Vercel se redespliega solo)
```powershell
cd $HOME\Downloads\ecopatitas-app
git add .
git commit -m "Agrega iconos PNG PWA y recordatorio del pasto en calendario"
git push
```

## Nota si cambiaste el nombre de tu marca
Si editaste `BRAND_CONFIG.name` en `frontend/src/data/content.js`, actualiza también `"EcoPatitas"` en:
- `frontend/index.html` (`<title>` y `apple-mobile-web-app-title`)
- `frontend/public/manifest.json` (`name` y `short_name`)

## Archivos incluidos
- `frontend/public/apple-touch-icon.png` (180×180, fondo sólido verde para iPhone/iPad)
- `frontend/public/icon-192.png` (192×192, ícono estándar PWA)
- `frontend/public/icon-512.png` (512×512, ícono alta resolución PWA)
- `frontend/public/icon-maskable-512.png` (512×512, zona segura para íconos adaptativos de Android)
- `frontend/public/manifest.json` (actualizado con los PNG separados por `purpose`)
- `frontend/index.html` (actualizado con `apple-touch-icon`, `icon-192.png` y `apple-mobile-web-app-title`)
- `frontend/src/components/LoyaltyDashboard.jsx` (conserva foto real + QR y agrega botón para agendar recordatorio del pasto en `.ics` o Google Calendar)
