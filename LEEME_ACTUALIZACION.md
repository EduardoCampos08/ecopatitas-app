# Actualización: Foto real del perrito + Escáner QR

Este ZIP contiene **únicamente los archivos nuevos y modificados**.
**NO incluye** `frontend/src/data/content.js`, `.env`, `node_modules` ni `.git`, así que tu marca, precios, WhatsApp y llaves quedan intactos.

## 1. Supabase (solo una vez)
1. Abre tu proyecto en Supabase -> **SQL Editor** -> **New query**.
2. Pega y ejecuta todo el contenido de `supabase/update_photo_qr.sql`.
3. Confirma que aparezca `Success. No rows returned` y que en **Storage** exista el bucket público `pet-photos`.

## 2. Descomprimir sobre tu carpeta actual

### En Windows (PowerShell)
```powershell
cd $HOME\Downloads
Expand-Archive -Path .\ecopatitas-actualizacion-foto-qr.zip -DestinationPath . -Force
```

### En Mac (Terminal)
```bash
cd ~/Downloads
unzip -o ecopatitas-actualizacion-foto-qr.zip
```

## 3. Instalar las dependencias nuevas (QR)
```powershell
cd $HOME\Downloads\ecopatitas-app\frontend
npm install
```
*(En Mac: `cd ~/Downloads/ecopatitas-app/frontend && npm install`)*

## 4. Subir a GitHub (Vercel y Render se actualizan solos)
```powershell
cd $HOME\Downloads\ecopatitas-app
git add .
git commit -m "Agrega foto real del perrito y escaner QR"
git push
```

## Archivos incluidos
- `supabase/update_photo_qr.sql` (nuevo)
- `backend/src/routes/loyalty.js` (modificado: incluye `pet_photo_url`)
- `frontend/package.json` (modificado: agrega `qrcode.react` y `html5-qrcode`)
- `frontend/src/App.jsx` (modificado: propaga errores en `handleUpdatePet`)
- `frontend/src/components/Navbar.jsx` (modificado: muestra foto real del perrito)
- `frontend/src/components/LoyaltyDashboard.jsx` (modificado: subida/compresión de foto + QR en grande)
- `frontend/src/components/AdminPanel.jsx` (modificado: botón Escanear QR + cliente escaneado + fotos)
- `frontend/src/components/QrScannerModal.jsx` (nuevo: cámara trasera + subir captura del QR)
