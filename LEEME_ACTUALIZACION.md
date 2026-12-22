# Actualización: Recordatorio recurrente para regar el pasto

Este ZIP contiene **únicamente los archivos nuevos y modificados**.
**NO incluye** `frontend/src/data/content.js`, `.env`, `App.jsx`, `AuthModal.jsx`, `backend/`, `supabase/`, los íconos PNG, `node_modules` ni `.git`.
**No requiere `npm install`.**

## 1. Descomprimir desde Windows PowerShell
Asegúrate de estar en `Downloads` (donde se descargó el ZIP) y ejecuta:

```powershell
cd $HOME\Downloads
Expand-Archive -Path .\ecopatitas-actualizacion-riego-calendario.zip -DestinationPath . -Force
```

## 2. Subir a GitHub (Vercel se redespliega solo)
```powershell
cd $HOME\Downloads\ecopatitas-app
git add .
git commit -m "Agrega recordatorio recurrente para regar el pasto"
git push
```

## Archivos incluidos
- `frontend/src/lib/calendar.js` *(nuevo)*: helpers compartidos para `.ics` y Google Calendar (incluye regla de repetición `RRULE`).
- `frontend/src/components/WaterReminderPanel.jsx` *(nuevo)*: selector de frecuencia (`Cada 2 días` o `Cada 3 días`) y hora (`9:00 AM`, `12:00 PM`, `6:00 PM`) con descarga `.ics` (iPhone/Outlook) y enlace a Google Calendar.
- `frontend/src/components/LoyaltyDashboard.jsx` *(modificado)*: conserva foto real del perrito, QR y recordatorio de repuesto, y añade el botón **Regar pasto** dentro de **Vida del Pasto**.
- `frontend/src/components/AnimatedManual.jsx` *(modificado)*: agrega el botón **Agendar recordatorio de riego** dentro del paso 2 (**Riego inteligente**).
