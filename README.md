# 🐾 EcoPatitas — App Web para Baños Ecológicos de Perritos

Stack completo listo para correr en **Mac** y desplegar en **Vercel** (Frontend), **Render** (Backend) y **Supabase** (Base de datos y Auth).

## ✨ ¿Qué incluye este proyecto?
1. **Landing Page + Recomendador de Tamaño:** Selector interactivo según el peso del perrito que calcula medida, precio, duración y abre un mensaje prellenado directo a WhatsApp.
2. **Manual Animado e Interactivo:** Guía visual paso a paso con animaciones (Framer Motion), **Checklist de entrenamiento de 7 días** y **Diagnóstico SOS** para problemas comunes.
3. **Espacio del Perrito y Tarjeta Digital de Sellos:** Tarjeta de cliente frecuente (8 huellitas) con animación y confeti, **Medidor de Vida del Pasto** y **Contador de Impacto Ecológico** (tapetes plásticos evitados).
4. **Panel de Administrador:** Para buscar clientes, sumar sellos por compra (reseteando la vida del pasto automáticamente) y canjear premios.
5. **Modo Demo Integrado:** Puedes probar toda la app en tu Mac *antes* de configurar Supabase o Render. Cuando agregues tus llaves `.env`, se conecta en vivo automáticamente.
6. **PWA (Instalable en celular):** Tus clientes pueden guardarla en la pantalla de inicio de su iPhone o Android.

---

## 💻 Instalación rápida en Mac (por comandos)

### Prerrequisitos
Asegúrate de tener instalado **Node.js** (v18 o superior). En tu Terminal de Mac verifica con:
```bash
node -v
npm -v
```
*(Si no lo tienes, instálalo desde [nodejs.org](https://nodejs.org/) o con Homebrew: `brew install node`).*

### Paso 1: Descomprimir y abrir la carpeta
Abre la app **Terminal** en tu Mac y entra a la carpeta donde descomprimiste el archivo:
```bash
cd ~/Downloads/ecopatitas-app
```

### Paso 2: Instalar y correr el Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
¡Listo! Abre el enlace que aparece en terminal (normalmente `http://localhost:5173`).
> **Nota:** Sin configurar nada extra, la app arranca en **Modo Demo** para que veas y pruebes todas las secciones, animaciones, sellos y el panel admin al instante.

### Paso 3: Instalar y correr el Backend (Node.js + Express)
Abre una **segunda pestaña** en tu Terminal (`Cmd + T`) en la raíz del proyecto:
```bash
cd ~/Downloads/ecopatitas-app/backend
npm install
cp .env.example .env
npm run dev
```
El backend correrá en `http://localhost:4000`.

---

## 🎨 Personaliza tu marca (2 minutos)
Edita el archivo `frontend/src/data/content.js` para cambiar:
- Nombre de tu marca (`BRAND_CONFIG.name`)
- Tu número de WhatsApp (`BRAND_CONFIG.whatsappNumber`)
- Precios, tamaños y textos del catálogo.

---

## 🗄️ Paso 4: Conectar Supabase (Base de Datos y Usuarios)
1. Crea un proyecto gratis en [supabase.com](https://supabase.com).
2. Ve al menú izquierdo → **SQL Editor** → **New Query**.
3. Copia todo el contenido del archivo `supabase/schema.sql`, pégalo y dale clic a **Run**.
4. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon public` key (para el frontend)
   - `service_role` key (SOLO para el backend, nunca la subas a GitHub ni al frontend)
5. Crea los archivos `.env`:
   ```bash
   # En frontend/
   cp .env.example .env
   # Llena VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY y VITE_API_URL=http://localhost:4000

   # En backend/
   # Edita backend/.env con SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y FRONTEND_URL=http://localhost:5173
   ```
6. Para convertir tu usuario en **Administrador**, regístrate en la app y luego ejecuta esto en el SQL Editor de Supabase:
   ```sql
   update public.profiles set rol = 'admin' where email = 'tu-correo@ejemplo.com';
   ```

---

## 🚀 Paso 5: Subir a Producción (Render + Vercel)

Primero sube este proyecto a un repositorio en tu cuenta de **GitHub**.

### Backend en Render
1. Entra a [render.com](https://render.com) → **New +** → **Web Service**.
2. Conecta tu repo de GitHub y selecciona:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. En **Environment Variables** agrega:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `FRONTEND_URL` (pon la URL que te dará Vercel, ej. `https://tu-app.vercel.app`)
4. Copia la URL pública que te dé Render (ej. `https://ecopatitas-api.onrender.com`).

### Frontend en Vercel
1. Entra a [vercel.com](https://vercel.com) → **Add New Project**.
2. Importa tu repo de GitHub y selecciona:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
3. En **Environment Variables** agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` (la URL de tu backend en Render)
4. Dale a **Deploy** y ¡tu app ya está en internet!
