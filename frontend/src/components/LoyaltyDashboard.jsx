import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Gift,
  Leaf,
  MessageCircle,
  Share2,
  Check,
  Edit3,
  Sparkles,
  Calendar,
  QrCode,
} from 'lucide-react';
import {
  BRAND_CONFIG,
  PRODUCT_SIZES,
  getWhatsAppLink,
} from '../data/content';

const PET_AVATARS = ['🐶', '🐕', '🐩', '🦮', '🐕‍🦺', '🐾'];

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

  // Grass Life Calculation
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

  // Eco-Impact Calculation
  const padsSaved = totalCompras * BRAND_CONFIG.padsSavedPerPurchase;
  const plasticKgSaved = (padsSaved * 0.045).toFixed(1);

  const handleSavePet = async (e) => {
    e.preventDefault();
    await onUpdatePet({
      pet_name: petNameInput.trim() || 'Toby',
      pet_size: petSizeInput,
      pet_avatar: petAvatarInput,
    });
    setEditingPet(false);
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
      // user cancelled share
    }
  };

  const reorderMsg = `¡Hola ${BRAND_CONFIG.name}! 🐾 Quiero pedir un repuesto de pasto tamaño ${sizeInfo.name} ($${sizeInfo.refillPrice} MXN) para ${user.pet_name}. Mi código de cliente es ${user.member_code}.`;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-28 space-y-8">
      {/* PERSONALIZED PET HEADER */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-eco-100 border border-eco-200 flex items-center justify-center text-4xl shadow-inner">
            {user.pet_avatar || '🐶'}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-eco-600">
              Espacio Personalizado
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              El espacio de {user.pet_name} 🐾
            </h1>
            <p className="text-xs sm:text-sm text-stone-500">
              Dueño: {user.nombre} · Baño tamaño <strong className="text-stone-700 capitalize">{user.pet_size}</strong>
            </p>
          </div>
        </div>

        <button
          onClick={() => setEditingPet(!editingPet)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
        >
          <Edit3 className="w-3.5 h-3.5" />
          {editingPet ? 'Cancelar' : 'Editar perrito'}
        </button>
      </div>

      {/* EDIT PET FORM */}
      {editingPet && (
        <motion.form
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSavePet}
          className="bg-white rounded-3xl p-6 border-2 border-eco-200 shadow-md space-y-4"
        >
          <h3 className="font-bold text-stone-900">Personaliza el perfil de tu mascota</h3>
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
              <label className="block text-xs font-bold text-stone-600 mb-1">Ícono</label>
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

      {/* MAIN GRID: LOYALTY CARD + GRASS TRACKER & ECO IMPACT */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* TARJETA DIGITAL DE CLIENTE FRECUENTE */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-[2rem] eco-gradient p-6 sm:p-8 text-white shadow-2xl shadow-eco-900/20 overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

            {/* Card Top Bar */}
            <div className="relative z-10 flex items-start justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-lime-200">
                  <Sparkles className="w-3.5 h-3.5" /> Club Cliente Frecuente
                </div>
                <h2 className="text-2xl font-extrabold mt-0.5">{BRAND_CONFIG.name} Pass</h2>
              </div>

              <div className="bg-white/15 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-right">
                <div className="text-[10px] uppercase tracking-wider text-eco-100 flex items-center justify-end gap-1">
                  <QrCode className="w-3 h-3" /> Código Cliente
                </div>
                <div className="font-mono font-extrabold text-base tracking-widest">
                  {user.member_code}
                </div>
              </div>
            </div>

            {/* Stamp Grid (8 Paws) */}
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

            {/* Card Footer */}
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

          {/* Premio Disponible Banner */}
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
                    Muestra tu código <strong>{user.member_code}</strong> por WhatsApp para canjear tu {BRAND_CONFIG.rewardText}.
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

        {/* RIGHT COLUMN: GRASS LIFE METER + ECO IMPACT */}
        <div className="lg:col-span-5 space-y-6">
          {/* MEDIDOR DE VIDA DEL PASTO */}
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

            <a
              href={getWhatsAppLink(reorderMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Pedir repuesto para {user.pet_name} (${sizeInfo.refillPrice})
            </a>
          </div>

          {/* TARJETA DE IMPACTO ECOLÓGICO */}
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
    </div>
  );
}
