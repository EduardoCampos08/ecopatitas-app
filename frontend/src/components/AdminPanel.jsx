import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Search,
  PlusCircle,
  Gift,
  ShieldCheck,
  Users,
  Award,
  RefreshCw,
} from 'lucide-react';

export default function AdminPanel({
  customers,
  isDemoMode,
  onAddStamp,
  onRedeemReward,
  onRefresh,
  loading,
}) {
  const [search, setSearch] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.nombre || '').toLowerCase().includes(q) ||
      (c.pet_name || '').toLowerCase().includes(q) ||
      (c.telefono || '').toLowerCase().includes(q) ||
      (c.member_code || '').toLowerCase().includes(q)
    );
  });

  const handleStamp = async (customer) => {
    const res = await onAddStamp(customer.id);
    if (res?.ok) {
      setActionMsg(`🐾 +1 sello agregado a ${customer.pet_name} (${customer.nombre})`);
      if (res.premioDesbloqueado) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        setActionMsg(`🎉 ¡${customer.pet_name} completó su tarjeta y desbloqueó un premio!`);
      }
      setTimeout(() => setActionMsg(''), 4000);
    }
  };

  const handleRedeem = async (customer) => {
    const res = await onRedeemReward(customer.id);
    if (res?.ok) {
      setActionMsg(`🎁 Premio canjeado correctamente para ${customer.nombre}`);
      setTimeout(() => setActionMsg(''), 4000);
    }
  };

  const totalStampsGiven = customers.reduce(
    (acc, c) => acc + (c.loyalty_cards?.[0]?.total_compras || 0),
    0
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-28 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-eco-700">
            <ShieldCheck className="w-4 h-4" /> Panel de Administrador
          </div>
          <h1 className="text-3xl font-extrabold text-stone-900">
            Control de Sellos y Clientes
          </h1>
          <p className="text-sm text-stone-600">
            Busca al cliente por nombre, perrito o código para sumar sellos en cada entrega.
          </p>
        </div>

        {!isDemoMode && (
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-bold text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
            <Users className="w-4 h-4 text-eco-600" /> Clientes registrados
          </div>
          <div className="text-2xl font-extrabold text-stone-900 mt-1">{customers.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
            <Award className="w-4 h-4 text-eco-600" /> Compras registradas
          </div>
          <div className="text-2xl font-extrabold text-stone-900 mt-1">{totalStampsGiven}</div>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-eco-50 rounded-2xl p-4 border border-eco-200">
          <div className="text-xs font-bold text-eco-800">Modo actual</div>
          <div className="text-sm font-extrabold text-eco-900 mt-1">
            {isDemoMode ? 'Demo Local (en memoria)' : 'Conectado a Render + Supabase'}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {actionMsg && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-eco-600 text-white font-bold text-sm shadow-md"
        >
          {actionMsg}
        </motion.div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por código (ej. TOBY84), nombre, teléfono o perrito..."
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-stone-200 shadow-sm text-sm focus:outline-none focus:border-eco-500"
        />
      </div>

      {/* Customer List */}
      <div className="space-y-3">
        {filtered.map((c) => {
          const card = c.loyalty_cards?.[0] || {
            sellos_actuales: 0,
            meta_sellos: 8,
            premios_disponibles: 0,
            total_compras: 0,
          };

          return (
            <div
              key={c.id}
              className="bg-white rounded-3xl p-5 border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-eco-50 border border-eco-100 flex items-center justify-center text-3xl shrink-0">
                  {c.pet_avatar || '🐶'}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-stone-900">{c.nombre}</span>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
                      {c.member_code}
                    </span>
                  </div>
                  <div className="text-xs text-stone-600 mt-0.5">
                    Perrito: <strong>{c.pet_name}</strong> ({c.pet_size}) · Tel: {c.telefono || 'Sin registro'}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs font-bold text-eco-700 bg-eco-50 px-2.5 py-1 rounded-full">
                      🐾 {card.sellos_actuales} / {card.meta_sellos} sellos
                    </span>
                    {card.premios_disponibles > 0 && (
                      <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                        🎁 {card.premios_disponibles} premio(s)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleStamp(c)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl eco-gradient text-white font-bold text-xs shadow-sm hover:opacity-95 transition-opacity"
                >
                  <PlusCircle className="w-4 h-4" />
                  +1 Sello (Compra)
                </button>

                {card.premios_disponibles > 0 && (
                  <button
                    onClick={() => handleRedeem(c)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs transition-colors"
                  >
                    <Gift className="w-4 h-4" />
                    Canjear Premio
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 text-stone-500 text-sm">
            No encontramos ningún cliente con "{search}".
          </div>
        )}
      </div>
    </div>
  );
}
