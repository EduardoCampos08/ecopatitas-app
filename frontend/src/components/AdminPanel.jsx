import React, { useState, useCallback } from 'react';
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
  ScanLine,
  X,
} from 'lucide-react';
import QrScannerModal from './QrScannerModal';

function PetThumb({ customer }) {
  if (customer.pet_photo_url) {
    return (
      <img
        src={customer.pet_photo_url}
        alt={customer.pet_name || 'Perrito'}
        className="w-14 h-14 rounded-2xl object-cover border border-eco-200 shrink-0"
      />
    );
  }
  return (
    <div className="w-14 h-14 rounded-2xl bg-eco-50 border border-eco-100 flex items-center justify-center text-3xl shrink-0">
      {customer.pet_avatar || '🐶'}
    </div>
  );
}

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
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannedId, setScannedId] = useState(null);

  const scannedCustomer = scannedId ? customers.find((c) => c.id === scannedId) : null;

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

  const handleQrScanned = useCallback(
    (code) => {
      setScannerOpen(false);
      const match = customers.find(
        (c) => (c.member_code || '').toUpperCase() === code.toUpperCase()
      );
      if (match) {
        setScannedId(match.id);
        setSearch('');
        setActionMsg(`QR detectado: ${match.pet_name} (${match.nombre})`);
        setTimeout(() => setActionMsg(''), 3500);
      } else {
        setScannedId(null);
        setSearch(code);
        setActionMsg(`No se encontró un cliente con código "${code}".`);
        setTimeout(() => setActionMsg(''), 4500);
      }
    },
    [customers]
  );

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-eco-700">
            <ShieldCheck className="w-4 h-4" /> Panel de Administrador
          </div>
          <h1 className="text-3xl font-extrabold text-stone-900">
            Control de Sellos y Clientes
          </h1>
          <p className="text-sm text-stone-600">
            Escanea el QR del cliente o búscalo por nombre, perrito o código.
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

      {actionMsg && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-eco-600 text-white font-bold text-sm shadow-md"
        >
          {actionMsg}
        </motion.div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código (ej. TOBY84), nombre, teléfono o perrito..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-stone-200 shadow-sm text-sm focus:outline-none focus:border-eco-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl eco-gradient text-white font-bold text-sm shadow-md hover:opacity-95 transition-opacity shrink-0"
        >
          <ScanLine className="w-5 h-5" />
          Escanear QR
        </button>
      </div>

      {scannedCustomer && (() => {
        const card = scannedCustomer.loyalty_cards?.[0] || {
          sellos_actuales: 0,
          meta_sellos: 8,
          premios_disponibles: 0,
        };
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-eco-50 border-2 border-eco-400 rounded-3xl p-5 shadow-md space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-4">
                <PetThumb customer={scannedCustomer} />
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-eco-700">
                    Cliente escaneado
                  </span>
                  <div className="font-extrabold text-lg text-stone-900">
                    {scannedCustomer.nombre} · {scannedCustomer.pet_name}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white border border-eco-200 text-stone-700">
                      {scannedCustomer.member_code}
                    </span>
                    <span className="text-xs font-bold text-eco-800">
                      🐾 {card.sellos_actuales} / {card.meta_sellos} sellos
                    </span>
                    {card.premios_disponibles > 0 && (
                      <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                        🎁 {card.premios_disponibles} premio(s)
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setScannedId(null)}
                className="p-1.5 rounded-xl text-stone-500 hover:bg-white"
                aria-label="Cerrar cliente escaneado"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleStamp(scannedCustomer)}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl eco-gradient text-white font-bold text-sm shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                +1 Sello (Compra)
              </button>
              {card.premios_disponibles > 0 && (
                <button
                  onClick={() => handleRedeem(scannedCustomer)}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-sm"
                >
                  <Gift className="w-4 h-4" />
                  Canjear Premio
                </button>
              )}
            </div>
          </motion.div>
        );
      })()}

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
                <PetThumb customer={c} />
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

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleQrScanned}
      />
    </div>
  );
}
