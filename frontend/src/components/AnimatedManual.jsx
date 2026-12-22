import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Droplets,
  Sparkles,
  Heart,
  Recycle,
  CheckCircle2,
  Circle,
  AlertCircle,
  CalendarPlus,
  ChevronDown,
} from 'lucide-react';
import WaterReminderPanel from './WaterReminderPanel';
import {
  CARE_MANUAL_STEPS,
  TRAINING_CHECKLIST,
  SOS_ITEMS,
} from '../data/content';

function AnimatedStepIllustration({ type }) {
  if (type === 'sun') {
    return (
      <div className="relative w-28 h-28 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-4 border-dashed border-amber-300/70"
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30"
        >
          <Sun className="w-9 h-9" />
        </motion.div>
      </div>
    );
  }
  if (type === 'water') {
    return (
      <div className="relative w-28 h-28 flex items-center justify-center">
        {[0, 1, 2].map((drop) => (
          <motion.div
            key={drop}
            initial={{ y: -18, opacity: 0 }}
            animate={{ y: [ -16, 22 ], opacity: [0, 1, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.8,
              delay: drop * 0.45,
              ease: 'easeIn',
            }}
            style={{ left: `${28 + drop * 22}%` }}
            className="absolute text-sky-500"
          >
            <Droplets className="w-5 h-5" />
          </motion.div>
        ))}
        <div className="mt-10 w-24 h-6 rounded-full bg-gradient-to-r from-emerald-400 to-eco-600 shadow-md" />
      </div>
    );
  }
  if (type === 'sparkles') {
    return (
      <motion.div
        animate={{ rotate: [-5, 5, -5], scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 2.5 }}
        className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-400 to-eco-600 flex items-center justify-center text-white shadow-lg shadow-eco-500/30"
      >
        <Sparkles className="w-12 h-12" />
      </motion.div>
    );
  }
  if (type === 'heart') {
    return (
      <motion.div
        animate={{ scale: [1, 1.18, 1, 1.12, 1] }}
        transition={{ repeat: Infinity, duration: 2.2 }}
        className="w-24 h-24 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white shadow-lg shadow-rose-500/30"
      >
        <Heart className="w-11 h-11 fill-white/90" />
      </motion.div>
    );
  }
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
      className="w-24 h-24 rounded-full bg-gradient-to-br from-lime-400 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30"
    >
      <Recycle className="w-12 h-12" />
    </motion.div>
  );
}

export default function AnimatedManual() {
  const [stepIdx, setStepIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [openSos, setOpenSos] = useState('chew');
  const [showWaterReminder, setShowWaterReminder] = useState(false);
  const [completedDays, setCompletedDays] = useState(() => {
    try {
      const saved = localStorage.getItem('ecopatitas_training_days');
      return saved ? JSON.parse(saved) : [1];
    } catch {
      return [1];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ecopatitas_training_days', JSON.stringify(completedDays));
    } catch {
      // ignore storage quota error
    }
  }, [completedDays]);

  const currentStep = CARE_MANUAL_STEPS[stepIdx];

  const goToStep = (nextIdx) => {
    setDirection(nextIdx > stepIdx ? 1 : -1);
    setStepIdx(nextIdx);
  };

  const toggleDay = (dayNum) => {
    setCompletedDays((prev) => {
      const exists = prev.includes(dayNum);
      const updated = exists ? prev.filter((d) => d !== dayNum) : [...prev, dayNum];
      if (!exists && updated.length === TRAINING_CHECKLIST.length) {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.7 },
          colors: ['#36a862', '#84cc16', '#fbbf24'],
        });
      }
      return updated;
    });
  };

  const progressPct = Math.round((completedDays.length / TRAINING_CHECKLIST.length) * 100);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-28 space-y-14">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-extrabold uppercase tracking-widest text-eco-600">
          Guía Interactiva
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
          Manual Animado de Cuidado 🌱
        </h1>
        <p className="text-stone-600 text-sm sm:text-base">
          Desliza los 5 pasos para mantener tu pasto siempre verde, sin olores y que tu perrito lo ame.
        </p>
      </div>

      {/* INTERACTIVE ANIMATED CAROUSEL */}
      <section className="space-y-4">
        {/* Progress Dots / Story Bars */}
        <div className="flex gap-2 max-w-xl mx-auto">
          {CARE_MANUAL_STEPS.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => goToStep(idx)}
              className="flex-1 h-2 rounded-full overflow-hidden bg-stone-200 transition-all"
              aria-label={`Ir al paso ${idx + 1}`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  idx <= stepIdx ? 'bg-eco-500 w-full' : 'w-0'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="relative bg-white rounded-[2rem] border border-stone-200 shadow-xl overflow-hidden min-h-[430px] flex flex-col justify-between">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -50 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="grid md:grid-cols-12 flex-1"
            >
              {/* Left Animated Graphic Panel */}
              <div
                className={`md:col-span-5 ${currentStep.bgSoft} p-8 flex flex-col items-center justify-center text-center gap-5 border-b md:border-b-0 md:border-r border-stone-100`}
              >
                <AnimatedStepIllustration type={currentStep.iconType} />
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                    {currentStep.subtitle}
                  </span>
                  <h2 className="text-2xl font-extrabold text-stone-900 mt-1">
                    {currentStep.title}
                  </h2>
                </div>
              </div>

              {/* Right Content Panel */}
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
                <p className="text-base sm:text-lg font-medium text-stone-800 leading-relaxed">
                  {currentStep.summary}
                </p>

                <div className="space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-eco-700">
                    Tips Pro de Cuidado
                  </div>
                  {currentStep.tips.map((tip, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.08 }}
                      className="flex items-start gap-3 p-3 rounded-2xl bg-stone-50 border border-stone-100 text-sm text-stone-700"
                    >
                      <span className="w-6 h-6 rounded-full bg-eco-100 text-eco-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{tip}</span>
                    </motion.div>
                  ))}
                </div>

                {currentStep.iconType === 'water' && (
                  <div className="pt-1 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setShowWaterReminder((prev) => !prev)}
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                        showWaterReminder
                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                          : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800'
                      }`}
                    >
                      <CalendarPlus className="w-4 h-4" />
                      {showWaterReminder
                        ? 'Ocultar recordatorio de riego'
                        : 'Agendar recordatorio de riego'}
                    </button>

                    {showWaterReminder && <WaterReminderPanel compact />}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
            <button
              onClick={() => goToStep(Math.max(0, stepIdx - 1))}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-stone-700 bg-white border border-stone-200 disabled:opacity-40 hover:bg-stone-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>

            <span className="text-xs font-bold text-stone-500">
              Paso {stepIdx + 1} de {CARE_MANUAL_STEPS.length}
            </span>

            <button
              onClick={() =>
                goToStep(stepIdx === CARE_MANUAL_STEPS.length - 1 ? 0 : stepIdx + 1)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white eco-gradient shadow-sm hover:opacity-95 transition-opacity"
            >
              {stepIdx === CARE_MANUAL_STEPS.length - 1 ? 'Volver al inicio' : 'Siguiente'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 7-DAY TRAINING CHECKLIST */}
      <section className="bg-white rounded-[2rem] border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-eco-600">
              Plan paso a paso
            </span>
            <h2 className="text-2xl font-extrabold text-stone-900">
              Checklist de Entrenamiento (7 Días) 🐾
            </h2>
            <p className="text-sm text-stone-600">
              Marca cada logro conforme avances con tu perrito. ¡Se guarda en tu dispositivo!
            </p>
          </div>

          <div className="bg-eco-50 border border-eco-200 rounded-2xl px-4 py-3 min-w-[160px]">
            <div className="flex items-center justify-between text-xs font-bold text-eco-900 mb-1.5">
              <span>Progreso</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2.5 bg-eco-200/70 rounded-full overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${progressPct}%` }}
                className="h-full bg-eco-600 rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {TRAINING_CHECKLIST.map((item) => {
            const done = completedDays.includes(item.day);
            return (
              <button
                key={item.day}
                onClick={() => toggleDay(item.day)}
                className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                  done
                    ? 'bg-eco-50/70 border-eco-300'
                    : 'bg-stone-50/60 border-stone-200 hover:border-eco-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-eco-600" />
                  ) : (
                    <Circle className="w-6 h-6 text-stone-300" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-white border border-stone-200 text-stone-600">
                      Día {item.day}
                    </span>
                    <span className={`font-bold text-sm ${done ? 'line-through text-eco-900' : 'text-stone-900'}`}>
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SOS QUICK DIAGNOSTIC */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-stone-900">Diagnóstico Rápido "SOS"</h2>
            <p className="text-sm text-stone-600">Toca la situación para ver la solución inmediata</p>
          </div>
        </div>

        <div className="grid gap-3">
          {SOS_ITEMS.map((item) => {
            const isOpen = openSos === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenSos(isOpen ? null : item.id)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-stone-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="font-bold text-stone-900 text-sm sm:text-base">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-stone-400 transition-transform ${
                      isOpen ? 'rotate-180 text-eco-600' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1 text-sm text-stone-600 leading-relaxed border-t border-stone-100 bg-eco-50/40">
                        <strong className="text-eco-800">Solución: </strong>
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
