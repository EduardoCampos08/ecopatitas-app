import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Leaf,
  Sparkles,
  MessageCircle,
  Check,
  ArrowRight,
  BookOpen,
  Award,
  Heart,
  Droplets,
  Shield,
} from 'lucide-react';
import {
  BRAND_CONFIG,
  PRODUCT_SIZES,
  HAPPY_DOGS,
  getWhatsAppLink,
} from '../data/content';

export default function LandingPage({ onNavigate }) {
  const [selectedSizeId, setSelectedSizeId] = useState('mediano');
  const selectedSize = PRODUCT_SIZES.find((s) => s.id === selectedSizeId) || PRODUCT_SIZES[1];

  const orderMessage = `¡Hola ${BRAND_CONFIG.name}! 🐾 Me interesa el baño ecológico tamaño ${selectedSize.name} (${selectedSize.dimensions}, $${selectedSize.kitPrice} MXN). ¿Me das más info?`;

  return (
    <div className="space-y-20 pb-24">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-8 md:pt-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-eco-100 text-eco-800 text-xs font-bold tracking-wide">
                <Leaf className="w-3.5 h-3.5" />
                100% PASTO NATURAL · CERO PLÁSTICOS DESECHABLES
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-stone-900 tracking-tight leading-[1.08]">
                {BRAND_CONFIG.tagline.split(' ').slice(0, 3).join(' ')}{' '}
                <span className="text-eco-600">
                  {BRAND_CONFIG.tagline.split(' ').slice(3).join(' ')}
                </span>{' '}
                🌿
              </h1>

              <p className="text-base sm:text-lg text-stone-600 max-w-xl leading-relaxed">
                Baños ecológicos con pasto natural vivo que neutralizan olores, facilitan el entrenamiento por instinto y reemplazan cientos de tapetes contaminantes.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#recomendador"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl eco-gradient text-white font-bold shadow-lg shadow-eco-600/25 hover:scale-[1.02] transition-transform"
                >
                  Elegir tamaño ideal
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  onClick={() => onNavigate('manual')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border border-stone-200 text-stone-800 font-bold hover:border-eco-300 hover:bg-eco-50/50 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-eco-600" />
                  Ver manual animado
                </button>
              </div>

              {/* Quick Trust Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md">
                <div className="bg-white rounded-2xl p-3 border border-stone-200/70 shadow-sm">
                  <div className="text-xl font-extrabold text-eco-700">0%</div>
                  <div className="text-xs text-stone-500 font-medium">Malos olores</div>
                </div>
                <div className="bg-white rounded-2xl p-3 border border-stone-200/70 shadow-sm">
                  <div className="text-xl font-extrabold text-eco-700">100%</div>
                  <div className="text-xs text-stone-500 font-medium">Compostable</div>
                </div>
                <div className="bg-white rounded-2xl p-3 border border-stone-200/70 shadow-sm">
                  <div className="text-xl font-extrabold text-eco-700">8 🐾</div>
                  <div className="text-xs text-stone-500 font-medium">Sellos = Gratis</div>
                </div>
              </div>
            </motion.div>

            {/* Visual Experience Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-[2rem] eco-gradient p-6 sm:p-8 text-white shadow-2xl shadow-eco-900/20 overflow-hidden">
                {/* Decorative circles */}
                <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10 blur-xl" />
                <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-lime-300/20 blur-xl" />

                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold backdrop-blur-sm">
                      Experiencia {BRAND_CONFIG.name}
                    </span>
                    <span className="text-3xl">🌱</span>
                  </div>

                  {/* Animated Grass Visual */}
                  <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/20 text-center space-y-3">
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                      className="text-6xl"
                    >
                      🐶
                    </motion.div>
                    <div className="h-5 rounded-full bg-gradient-to-r from-lime-400 via-emerald-400 to-green-500 shadow-inner border-b-4 border-amber-800/50" />
                    <p className="text-xs text-eco-50 font-medium">
                      Pasto natural fresco + base con drenaje inteligente
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 bg-white/10 rounded-2xl p-3">
                      <Award className="w-5 h-5 text-lime-300 shrink-0" />
                      <div className="text-xs">
                        <div className="font-bold">Tarjeta Digital de Huellitas</div>
                        <div className="text-eco-100">Cada compra te acerca a un repuesto gratis</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-white/10 rounded-2xl p-3">
                      <Sparkles className="w-5 h-5 text-lime-300 shrink-0" />
                      <div className="text-xs">
                        <div className="font-bold">Medidor de Vida del Pasto</div>
                        <div className="text-eco-100">Te avisamos cuándo renovarlo para tu perro</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigate('loyalty')}
                    className="w-full py-3 rounded-xl bg-white text-eco-800 font-bold text-sm hover:bg-eco-50 transition-colors"
                  >
                    Abrir mi Tarjeta Digital →
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: Droplets,
              title: 'Absorbe olores naturalmente',
              desc: 'La tierra orgánica y las raíces vivas descomponen la orina y neutralizan el olor sin perfumes artificiales.',
              bg: 'bg-sky-50 text-sky-600',
            },
            {
              icon: Heart,
              title: 'Entrenamiento sin estrés',
              desc: 'A diferencia del plástico, el olor a pasto real despierta el instinto natural de tu perro desde el día uno.',
              bg: 'bg-rose-50 text-rose-600',
            },
            {
              icon: Shield,
              title: 'Adiós tapetes desechables',
              desc: 'Un solo repuesto evita alrededor de 45 tapetes plásticos que tardan siglos en degradarse.',
              bg: 'bg-eco-50 text-eco-600',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-stone-900 mb-2">{item.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* RECOMENDADOR DE TAMAÑO + CATÁLOGO */}
      <section id="recomendador" className="max-w-6xl mx-auto px-4 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-eco-600">
            Recomendador Inteligente
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
            ¿Qué tamaño necesita tu perrito?
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            Selecciona su peso aproximado para ver la medida ideal, precio y duración del pasto.
          </p>
        </div>

        {/* Size Selector Pills */}
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          {PRODUCT_SIZES.map((size) => {
            const isSelected = size.id === selectedSizeId;
            return (
              <button
                key={size.id}
                onClick={() => setSelectedSizeId(size.id)}
                className={`relative text-left p-5 rounded-3xl border-2 transition-all ${
                  isSelected
                    ? 'border-eco-500 bg-eco-50/70 shadow-md shadow-eco-500/10'
                    : 'border-stone-200 bg-white hover:border-eco-300'
                }`}
              >
                <span className="absolute top-4 right-4 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700">
                  {size.badge}
                </span>
                <div className="text-3xl mb-2">{size.emoji}</div>
                <div className="font-extrabold text-lg text-stone-900">{size.name}</div>
                <div className="text-sm font-semibold text-eco-700">{size.weightRange}</div>
                <div className="text-xs text-stone-500 mt-1 line-clamp-2">{size.breeds}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Size Details Card */}
        <motion.div
          key={selectedSize.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] border border-stone-200 shadow-lg p-6 sm:p-8 grid md:grid-cols-12 gap-8 items-center"
        >
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{selectedSize.emoji}</span>
              <div>
                <h3 className="text-2xl font-extrabold text-stone-900">
                  Baño Ecológico {selectedSize.name}
                </h3>
                <p className="text-sm text-eco-700 font-semibold">
                  Medidas: {selectedSize.dimensions} · Duración aprox: {selectedSize.grassLifeDays} días
                </p>
              </div>
            </div>

            <p className="text-stone-600 text-sm leading-relaxed">{selectedSize.description}</p>

            <ul className="grid sm:grid-cols-2 gap-2.5 pt-1">
              {[
                'Base impermeable lavable',
                '1er pasto natural fresco incluido',
                'Manual animado + soporte SOS',
                '+1 Huellita en tu tarjeta digital',
              ].map((feat, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-stone-700 font-medium">
                  <span className="w-5 h-5 rounded-full bg-eco-100 text-eco-700 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  {feat}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5 bg-stone-50 rounded-3xl p-6 border border-stone-200/80 space-y-5">
            <div className="flex items-baseline justify-between border-b border-stone-200 pb-4">
              <div>
                <div className="text-xs font-bold uppercase text-stone-500">Kit Completo</div>
                <div className="text-3xl font-extrabold text-stone-900">
                  ${selectedSize.kitPrice} <span className="text-sm font-semibold text-stone-500">MXN</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold uppercase text-stone-500">Repuesto</div>
                <div className="text-xl font-extrabold text-eco-700">
                  ${selectedSize.refillPrice} <span className="text-xs font-semibold">MXN</span>
                </div>
              </div>
            </div>

            <a
              href={getWhatsAppLink(orderMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold shadow-md transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Pedir por WhatsApp
            </a>
            <p className="text-[11px] text-center text-stone-500">
              {BRAND_CONFIG.city} · Te ayudamos a elegir si tienes dudas
            </p>
          </div>
        </motion.div>
      </section>

      {/* MURO DE PERRITOS FELICES */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-eco-600">
              Comunidad {BRAND_CONFIG.name}
            </span>
            <h2 className="text-3xl font-extrabold text-stone-900">
              Perritos felices usando su baño 🐾
            </h2>
          </div>
          <button
            onClick={() => onNavigate('loyalty')}
            className="text-sm font-bold text-eco-700 hover:text-eco-800 inline-flex items-center gap-1"
          >
            Únete y junta sellos <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {HAPPY_DOGS.map((dog) => (
            <div
              key={dog.id}
              className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className={`w-14 h-14 rounded-2xl ${dog.avatarBg} flex items-center justify-center text-3xl`}>
                  {dog.emoji}
                </div>
                <div>
                  <div className="font-extrabold text-stone-900">{dog.petName}</div>
                  <div className="text-xs font-medium text-stone-500">{dog.breed}</div>
                </div>
              </div>

              <p className="text-sm text-stone-700 leading-relaxed italic">"{dog.quote}"</p>

              <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
                <span className="font-semibold text-stone-500">— {dog.owner}</span>
                <span className="px-2.5 py-1 rounded-full bg-eco-50 text-eco-700 font-bold">
                  {dog.stamps} huellitas 🐾
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
