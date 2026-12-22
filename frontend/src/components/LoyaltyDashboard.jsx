import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  Gift,
  Leaf,
  MessageCircle,
  Share2,
  Check,
  Edit3,
  Sparkles,
  Calendar,
  CalendarPlus,
  Download,
  ExternalLink,
  QrCode,
  Camera,
  Trash2,
  Loader2,
  X,
} from 'lucide-react';
import {
  BRAND_CONFIG,
  PRODUCT_SIZES,
  getWhatsAppLink,
} from '../data/content';
import { supabase } from '../lib/supabase';

const PET_AVATARS = ['🐶', '🐕', '🐩', '🦮', '🐕‍🦺', '🐾'];
const STORAGE_BUCKET = 'pet-photos';

// Recorta al centro en cuadrado y comprime a JPEG 512x512 (~30-60 KB)
function compressImageToSquareJpeg(file, targetSize = 512) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        const out = Math.min(minSide, targetSize);

        const canvas = document.createElement('canvas');
        canvas.width = out;
        canvas.height = out;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, out, out);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) return reject(new Error('No se pudo procesar la imagen.'));
            resolve(blob);
          },
          'image/jpeg',
          0.82
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Formato de imagen no compatible. Usa JPG, PNG o WebP.'));
    };

    img.src = objectUrl;
  });
}

function extractStoragePath(publicUrl) {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return publicUrl.slice(idx + marker.length).split('?')[0];
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatLocalCalendarStamp(date) {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
  );
}

function formatUtcCalendarStamp(date) {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function buildReminderDate(daysRemaining) {
  const daysUntilReminder = daysRemaining > 2 ? daysRemaining - 2 : 1;
  const target = new Date();
  target.setDate(target.getDate() + daysUntilReminder);
  target.setHours(10, 0, 0, 0);
  return target;
}

export default function LoyaltyDashboard({
  user,
  card,
  isDemoMode,
  onUpdatePet,
  onSimulateDemoStamp,
  onOpenAuth,
}) {
  const [editingPet, setEditingPet] = useState(false);
  const [petNameInput, setPetNameInput] = useState(user?.pet_name || 'Toby');
  const [petSizeInput, setPetSizeInput] = useState(user?.pet_size || 'mediano');
  const [petAvatarInput, setPetAvatarInput] = useState(user?.pet_avatar || '🐶');
  const [copiedShare, setCopiedShare] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);
  const [calendarSaved, setCalendarSaved] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setPetNameInput(user.pet_name || 'Toby');
      setPetSizeInput(user.pet_size || 'mediano');
      setPetAvatarInput(user.pet_avatar || '🐶');
    }
  }, [user]);

  if (!user || !card) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl eco-gradient text-white text-4xl flex items-center justify-center mx-auto shadow-lg">
          🐾
        </div>
        <h2 className="text-2xl font-extrabold text-stone-900">
          Inicia sesión para ver tu Tarjeta Digital
        </h2>
        <p className="text-stone-600 text-sm">
          Acumula huellitas con cada compra, mide la vida del pasto de tu perrito y descubre cuántos tapetes plásticos has evitado.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-3 rounded-2xl eco-gradient text-white font-bold shadow-md"
        >
          Crear cuenta / Entrar
        </button>
      </div>
    );
  }

  const sizeInfo = PRODUCT_SIZES.find((s) => s.id === user.pet_size) || PRODUCT_SIZES[1];
  const metaSellos = card.meta_sellos || BRAND_CONFIG.stampsForReward;
  const sellosActuales = card.sellos_actuales || 0;
  const totalCompras = card.total_compras || sellosActuales;
  const premiosDisponibles = card.premios_disponibles || 0;

  const lastRenewalDate = card.last_grass_renewal ? new Date(card.last_grass_renewal) : new Date();
  const daysElapsed = Math.max(0, Math.floor((Date.now() - lastRenewalDate.getTime()) / (1000 * 60 * 60 * 24)));
  const totalLifeDays = sizeInfo.grassLifeDays;
  const daysRemaining = Math.max(0, totalLifeDays - daysElapsed);
  const grassHealthPct = Math.max(5, Math.min(100, Math.round((daysRemaining / totalLifeDays) * 100)));

  const grassStatus =
    grassHealthPct > 45
      ? { label: 'Fresco y verde', bar: 'bg-eco-500', badge: 'bg-eco-100 text-eco-800' }
      : grassHealthPct > 20
      ? { label: 'Próximo a renovar', bar: 'bg-amber-500', badge: 'bg-amber-100 text-amber-800' }
      : { label: '¡Hora de repuesto!', bar: 'bg-rose-500', badge: 'bg-rose-100 text-rose-800' };

  const padsSaved = totalCompras * BRAND_CONFIG.padsSavedPerPurchase;
  const plasticKgSaved = (padsSaved * 0.045).toFixed(1);

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError('Selecciona un archivo de imagen (JPG, PNG o WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('La foto es demasiado pesada (máximo 10 MB).');
      return;
    }

    setUploadingPhoto(true);
    let uploadedPath = null;
    try {
      const compressedBlob = await compressImageToSquareJpeg(file, 512);

      if (isDemoMode) {
        const reader = new FileReader();
        reader.onload = async () => {
          await onUpdatePet({ pet_photo_url: reader.result });
          setUploadingPhoto(false);
        };
        reader.onerror = () => {
          setPhotoError('No se pudo leer la imagen.');
          setUploadingPhoto(false);
        };
        reader.readAsDataURL(compressedBlob);
        return;
      }

      if (!supabase) throw new Error('Supabase no está configurado.');

      const previousUrl = user.pet_photo_url;
      uploadedPath = `${user.id}/avatar-${Date.now()}.jpg`;

      const { error: uploadErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(uploadedPath, compressedBlob, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (uploadErr) throw uploadErr;

      const { data: publicData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(uploadedPath);

      try {
        await onUpdatePet({ pet_photo_url: publicData.publicUrl });
      } catch (dbErr) {
        supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]).catch(() => {});
        throw dbErr;
      }

      const oldPath = extractStoragePath(previousUrl);
      if (oldPath && oldPath !== uploadedPath && oldPath.startsWith(`${user.id}/`)) {
        supabase.storage.from(STORAGE_BUCKET).remove([oldPath]).catch(() => {});
      }
    } catch (err) {
      setPhotoError(err.message || 'No se pudo subir la foto. Intenta de nuevo.');
    } finally {
      if (!isDemoMode) setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoError('');
    setUploadingPhoto(true);
    try {
      const oldPath = extractStoragePath(user.pet_photo_url);
      await onUpdatePet({ pet_photo_url: null });
      if (!isDemoMode && supabase && oldPath && oldPath.startsWith(`${user.id}/`)) {
        supabase.storage.from(STORAGE_BUCKET).remove([oldPath]).catch(() => {});
      }
    } catch (err) {
      setPhotoError(err.message || 'No se pudo quitar la foto.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSavePet = async (e) => {
    e.preventDefault();
    try {
      await onUpdatePet({
        pet_name: petNameInput.trim() || 'Toby',
        pet_size: petSizeInput,
        pet_avatar: petAvatarInput,
      });
      setEditingPet(false);
    } catch (err) {
      setPhotoError(err.message || 'No se pudieron guardar los cambios.');
    }
  };

  const handleDemoStampClick = () => {
    const willUnlock = sellosActuales + 1 >= metaSellos;
    onSimulateDemoStamp();
    confetti({
      particleCount: willUnlock ? 120 : 40,
      spread: willUnlock ? 85 : 50,
      origin: { y: 0.6 },
      colors: ['#36a862', '#84cc16', '#facc15'],
    });
  };

  const handleShareImpact = async () => {
    const text = `🌱 ¡${user.pet_name} ya salvó al planeta de ${padsSaved} tapetes plásticos desechables usando su baño ecológico ${BRAND_CONFIG.name}! 🐾 (${plasticKgSaved} kg de basura evitada)`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Impacto Eco de ${user.pet_name}`, text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
      }
    } catch {
      // cancelado por usuario
    }
  };

  const reorderMsg = `¡Hola ${BRAND_CONFIG.name}! 🐾 Quiero pedir un repuesto de pasto tamaño ${sizeInfo.name} ($${sizeInfo.refillPrice} MXN) para ${user.pet_name}. Mi código de cliente es ${user.member_code}.`;

  const reminderDate = buildReminderDate(daysRemaining);
  const reminderEndDate = new Date(reminderDate.getTime() + 30 * 60 * 1000);
  const reminderDateLabel = reminderDate.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
  });
  const reminderTitle = `🌱 Pedir repuesto de pasto para ${user.pet_name} (${BRAND_CONFIG.name})`;
  const reminderDetails = [
    `Es buen momento para pedir tu repuesto de pasto tamaño ${sizeInfo.name} ($${sizeInfo.refillPrice} MXN) para ${user.pet_name}.`,
    `Tu código de cliente: ${user.member_code}`,
    `Pídelo directo aquí: ${getWhatsAppLink(reorderMsg)}`,
    `Tu tarjeta: ${window.location.origin}`,
  ].join('\n');

  const googleCalendarUrl =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(reminderTitle)}` +
    `&dates=${formatLocalCalendarStamp(reminderDate)}/${formatLocalCalendarStamp(reminderEndDate)}` +
    `&details=${encodeURIComponent(reminderDetails)}`;

  const handleDownloadIcs = () => {
    const uid = `ecopatitas-${user.member_code}-${formatLocalCalendarStamp(reminderDate)}@ecopatitas.app`;
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//${escapeIcsText(BRAND_CONFIG.name)}//Vida del Pasto//ES`,
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${formatUtcCalendarStamp(new Date())}`,
      `DTSTART:${formatLocalCalendarStamp(reminderDate)}`,
      `DTEND:${formatLocalCalendarStamp(reminderEndDate)}`,
      `SUMMARY:${escapeIcsText(reminderTitle)}`,
      `DESCRIPTION:${escapeIcsText(reminderDetails)}`,
      `URL:${window.location.origin}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(reminderTitle)}`,
      'TRIGGER:-PT0M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ];
    const blob = new Blob([icsLines.join('\r\n') + '\r\n'], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = String(user.pet_name || 'mascota')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'mascota';
    link.download = `recordatorio-pasto-${safeName}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setCalendarSaved(true);
    setTimeout(() => setCalendarSaved(false), 3500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-28 space-y-8">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoSelect}
        className="hidden"
      />

      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              title="Cambiar foto de tu perrito"
              className="relative group w-20 h-20 rounded-2xl bg-eco-100 border-2 border-eco-200 flex items-center justify-center text-4xl shadow-inner overflow-hidden shrink-0 hover:border-eco-400 transition-colors"
            >
              {user.pet_photo_url ? (
                <img
                  src={user.pet_photo_url}
                  alt={user.pet_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{user.pet_avatar || '🐶'}</span>
              )}

              <span className="absolute bottom-1 right-1 w-7 h-7 rounded-xl bg-eco-600 text-white flex items-center justify-center shadow-md border-2 border-white group-hover:scale-105 transition-transform">
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </span>
            </button>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-eco-600">
                Espacio Personalizado
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                El espacio de {user.pet_name} 🐾
              </h1>
              <p className="text-xs sm:text-sm text-stone-500">
                Dueño: {user.nombre} · Baño tamaño{' '}
                <strong className="text-stone-700 capitalize">{user.pet_size}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-eco-50 hover:bg-eco-100 text-eco-800 border border-eco-200 text-xs font-bold transition-colors disabled:opacity-60"
            >
              <Camera className="w-3.5 h-3.5" />
              {user.pet_photo_url ? 'Cambiar foto' : 'Subir foto'}
            </button>
            <button
              type="button"
              onClick={() => setEditingPet(!editingPet)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {editingPet ? 'Cancelar' : 'Editar perrito'}
            </button>
          </div>
        </div>

        {photoError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {photoError}
          </div>
        )}
      </div>

      {editingPet && (
        <motion.form
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSavePet}
          className="bg-white rounded-3xl p-6 border-2 border-eco-200 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-stone-900">Personaliza el perfil de tu mascota</h3>
            {user.pet_photo_url && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={uploadingPhoto}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" /> Quitar foto (usar emoji)
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Nombre del perrito</label>
              <input
                type="text"
                value={petNameInput}
                onChange={(e) => setPetNameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Tamaño de baño</label>
              <select
                value={petSizeInput}
                onChange={(e) => setPetSizeInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-eco-500"
              >
                <option value="chico">Chico (hasta 8 kg)</option>
                <option value="mediano">Mediano (8 a 18 kg)</option>
                <option value="grande">Grande (+18 kg)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">Emoji de respaldo</label>
              <div className="flex gap-1.5">
                {PET_AVATARS.map((av) => (
                  <button
                    type="button"
                    key={av}
                    onClick={() => setPetAvatarInput(av)}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                      petAvatarInput === av ? 'border-eco-500 bg-eco-50 scale-105' : 'border-stone-200'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl eco-gradient text-white text-sm font-bold shadow-sm"
            >
              Guardar cambios
            </button>
          </div>
        </motion.form>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-[2rem] eco-gradient p-6 sm:p-8 text-white shadow-2xl shadow-eco-900/20 overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

            <div className="relative z-10 flex items-start justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-lime-200">
                  <Sparkles className="w-3.5 h-3.5" /> Club Cliente Frecuente
                </div>
                <h2 className="text-2xl font-extrabold mt-0.5">{BRAND_CONFIG.name} Pass</h2>
              </div>

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="flex items-center gap-2.5 bg-white text-stone-900 hover:bg-eco-50 px-3 py-2 rounded-2xl shadow-md transition-colors text-left"
              >
                <div className="p-1 bg-white rounded-lg border border-stone-200 shrink-0">
                  <QRCodeSVG
                    value={user.member_code}
                    size={36}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#111827"
                  />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-eco-700 flex items-center gap-1">
                    <QrCode className="w-3 h-3" /> Ver mi QR
                  </div>
                  <div className="font-mono font-extrabold text-sm tracking-widest leading-tight">
                    {user.member_code}
                  </div>
                </div>
              </button>
            </div>

            <div className="relative z-10 grid grid-cols-4 gap-3 sm:gap-4 bg-black/15 rounded-3xl p-4 sm:p-5 border border-white/15">
              {Array.from({ length: metaSellos }).map((_, i) => {
                const isStamped = i < sellosActuales;
                const isFinal = i === metaSellos - 1;
                return (
                  <motion.div
                    key={i}
                    initial={false}
                    animate={isStamped ? { scale: [0.7, 1.15, 1] } : { scale: 1 }}
                    transition={{ duration: 0.35 }}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center border-2 transition-all ${
                      isStamped
                        ? 'bg-white text-eco-700 border-lime-300 shadow-lg'
                        : 'bg-white/10 border-dashed border-white/30 text-white/40'
                    }`}
                  >
                    <span className={`text-2xl sm:text-3xl ${isStamped ? '' : 'opacity-30 grayscale'}`}>
                      {isFinal && !isStamped ? '🎁' : '🐾'}
                    </span>
                    <span className="text-[10px] font-bold mt-0.5">
                      {isFinal ? 'PREMIO' : `#${i + 1}`}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <div className="relative z-10 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-eco-50">
                Te faltan <strong className="text-lime-300 text-base">{metaSellos - sellosActuales}</strong>{' '}
                huellitas para ganar: <strong className="text-white">{BRAND_CONFIG.rewardText}</strong>
              </div>

              {isDemoMode && (
                <button
                  onClick={handleDemoStampClick}
                  className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-eco-950 font-extrabold text-xs shadow-md transition-colors shrink-0"
                >
                  + Simular 1 Sello (Demo)
                </button>
              )}
            </div>
          </div>

          {premiosDisponibles > 0 && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-r from-amber-50 to-lime-50 border-2 border-amber-300 rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0">
                  <Gift className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-extrabold text-stone-900">
                    ¡Tienes {premiosDisponibles} premio{premiosDisponibles > 1 ? 's' : ''} disponible{premiosDisponibles > 1 ? 's' : ''}! 🎉
                  </div>
                  <div className="text-xs text-stone-600">
                    Muestra tu QR o código <strong>{user.member_code}</strong> para canjear tu {BRAND_CONFIG.rewardText}.
                  </div>
                </div>
              </div>
              <a
                href={getWhatsAppLink(`¡Hola! Quiero canjear mi premio de tarjeta frecuente 🎁 Mi código es ${user.member_code}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-extrabold text-xs shrink-0"
              >
                Canjear
              </a>
            </motion.div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-eco-600" />
                <h3 className="font-extrabold text-stone-900">Vida del Pasto</h3>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${grassStatus.badge}`}>
                {grassStatus.label}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-stone-900">
                  {daysRemaining} <span className="text-sm font-semibold text-stone-500">días restantes</span>
                </span>
                <span className="text-xs font-semibold text-stone-500">
                  Ciclo: {totalLifeDays} días
                </span>
              </div>

              <div className="h-3.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200/70">
                <motion.div
                  initial={false}
                  animate={{ width: `${grassHealthPct}%` }}
                  transition={{ duration: 0.6 }}
                  className={`h-full rounded-full ${grassStatus.bar}`}
                />
              </div>
              <p className="text-xs text-stone-500">
                Calculado para baño tamaño <strong className="capitalize">{user.pet_size}</strong>. Se reinicia automáticamente cuando recibes tu nuevo repuesto.
              </p>
            </div>

            <div className="space-y-2.5">
              <a
                href={getWhatsAppLink(reorderMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Pedir repuesto para {user.pet_name} (${sizeInfo.refillPrice})
              </a>

              <button
                type="button"
                onClick={() => setCalendarMenuOpen((prev) => !prev)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-eco-50 hover:bg-eco-100 border border-eco-200 text-eco-800 font-bold text-xs transition-colors"
              >
                <CalendarPlus className="w-4 h-4" />
                Agendar recordatorio ({reminderDateLabel})
              </button>

              {calendarMenuOpen && (
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <p className="text-[11px] font-semibold text-stone-600 text-center">
                    Te avisaremos el <strong className="text-stone-800">{reminderDateLabel} a las 10:00 AM</strong>{' '}
                    {daysRemaining > 2 ? '(2 días antes de renovar)' : '(para que no se te pase)'}.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadIcs}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 font-bold text-xs transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-eco-600" />
                      iPhone / Outlook (.ics)
                    </button>
                    <a
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        setCalendarSaved(true);
                        setTimeout(() => setCalendarSaved(false), 3500);
                      }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 font-bold text-xs transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-eco-600" />
                      Google Calendar
                    </a>
                  </div>
                  {calendarSaved && (
                    <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-eco-700">
                      <Check className="w-3.5 h-3.5" /> Recordatorio listo para guardar en tu calendario
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-stone-900 to-eco-900 text-white rounded-3xl p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-300">
                <Leaf className="w-4 h-4" /> Impacto Ecológico
              </span>
              <span className="text-xs text-stone-400">{totalCompras} compras eco</span>
            </div>

            <div>
              <div className="text-4xl font-extrabold text-lime-300">{padsSaved}</div>
              <div className="text-sm font-semibold text-stone-200">
                tapetes plásticos evitados por {user.pet_name} 🌎
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Equivale aprox. a <strong>{plasticKgSaved} kg</strong> menos de residuos plásticos en rellenos sanitarios.
              </p>
            </div>

            <button
              onClick={handleShareImpact}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="w-4 h-4 text-lime-300" /> ¡Copiado para compartir!
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" /> Compartir logro de {user.pet_name}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {qrModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[2rem] max-w-xs w-full p-6 text-center shadow-2xl relative space-y-4"
            >
              <button
                onClick={() => setQrModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                aria-label="Cerrar QR"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center gap-2">
                {user.pet_photo_url ? (
                  <img
                    src={user.pet_photo_url}
                    alt={user.pet_name}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-eco-200 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-eco-100 flex items-center justify-center text-3xl">
                    {user.pet_avatar || '🐶'}
                  </div>
                )}
                <h3 className="text-xl font-extrabold text-stone-900">{user.pet_name}</h3>
                <p className="text-xs text-stone-500">
                  Muestra este código al recibir tu compra para sumar tu huellita
                </p>
              </div>

              <div className="inline-flex p-4 bg-white rounded-3xl border-2 border-stone-200 shadow-inner">
                <QRCodeSVG
                  value={user.member_code}
                  size={200}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#111827"
                />
              </div>

              <div className="bg-eco-50 border border-eco-200 rounded-2xl py-2.5 px-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-eco-700">
                  Código de cliente
                </div>
                <div className="font-mono text-2xl font-extrabold tracking-[0.2em] text-stone-900">
                  {user.member_code}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
