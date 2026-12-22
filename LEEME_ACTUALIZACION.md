# Actualización: Recuperar contraseña + Cierre estricto de CORS

Este ZIP contiene **únicamente los archivos nuevos y modificados**.
**NO incluye** `frontend/src/data/content.js`, `.env`, `node_modules` ni `.git`.

## 1. Verificar variables antes de subir
1. **Render -> Environment:** confirma que `FRONTEND_URL` sea tu URL exacta de Vercel (por ejemplo `https://tu-app.vercel.app`, sin diagonal final). Si usas varios dominios, sepáralos por coma.
2. **Supabase -> Authentication -> URL Configuration:** verifica que tu URL de Vercel esté en **Site URL** o en **Redirect URLs** (necesario para que el enlace de recuperación regrese a tu app).
3. **Supabase -> SQL Editor (opcional si no lo habías corrido):** ejecuta `supabase/security_prevent_role_change.sql`.

## 2. Descomprimir con PowerShell (Windows)
```powershell
cd $HOME\Downloads
Expand-Archive -Path .\ecopatitas-actualizacion-seguridad-password.zip -DestinationPath . -Force
```

## 3. Subir a GitHub (no hay dependencias nuevas)
```powershell
cd $HOME\Downloads\ecopatitas-app
git add .
git commit -m "Agrega recuperar contrasena y cierra CORS en backend"
git push
```

## Archivos incluidos
- `backend/src/index.js` (modificado: cierra CORS, quita el `callback(null, true)` temporal y soporta múltiples URLs en `FRONTEND_URL`)
- `frontend/src/components/AuthModal.jsx` (modificado: agrega "¿Olvidaste tu contraseña?", restablecimiento de contraseña y botón de ojo)
- `frontend/src/App.jsx` (modificado: detecta `PASSWORD_RECOVERY` manteniendo la validación de error de `handleUpdatePet`)
- `supabase/security_prevent_role_change.sql` (nuevo: trigger idempotente para impedir auto-ascenso a admin)
