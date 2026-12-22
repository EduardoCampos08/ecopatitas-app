import React, { useState } from 'react';
import { Droplets, Download, ExternalLink, Check, Clock } from 'lucide-react';
import { BRAND_CONFIG } from '../data/content';
import {
  buildWateringStartDate,
  buildGoogleCalendarUrl,
  downloadIcsEvent,
  formatLocalCalendarStamp,
  slugifyFilenamePart,
} from '../lib/calendar';

const INTERVAL_OPTIONS = [
  { days: 2, label: 'Cada 2 días' },
  { days: 3, label: 'Cada 3 días' },
];

const HOUR_OPTIONS = [
  { hour: 9, label: '9:00 AM' },
  { hour: 12, label: '12:00 PM' },
  { hour: 18, label: '6:00 PM' },
];

export default function WaterReminderPanel({ petName, memberCode, compact = false }) {
  const [intervalDays, setIntervalDays] = useState(2);
  const [selectedHour, setSelectedHour] = useState(9);
  const [savedMsg, setSavedMsg] = useState(false);

  const startDate = buildWateringStartDate(selectedHour);
  const startDateLabel = startDate.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
  });
  const hourLabel =
    HOUR_OPTIONS.find((opt) => opt.hour === selectedHour)?.label || `${selectedHour}:00`;

  const displayName = petName?.trim();
  const title = displayName
    ? `💧 Regar el pasto de ${displayName} (${BRAND_CONFIG.name})`
    : `💧 Regar el pasto (${BRAND_CONFIG.name})`;

  const details = [
    `Rocía suavemente el pasto${displayName ? ` de ${displayName}` : ''} con atomizador (10 a 15 disparos uniformes) para mantener la humedad de las raíces sin encharcar.`,
    'Tip: en días de calor intenso, conviene rociarlo por la tarde.',
    ...(memberCode ? [`Tu código de cliente: ${memberCode}`] : []),
    `Tu app: ${window.location.origin}`,
  ].join('\n');

  const recurrenceRule = `FREQ=DAILY;INTERVAL=${intervalDays}`;

  const googleCalendarUrl = buildGoogleCalendarUrl({
    title,
    details,
    startDate,
    durationMinutes: 10,
    recurrenceRule,
  });

  const handleDownloadIcs = () => {
    const safePart = displayName
      ? slugifyFilenamePart(displayName, 'mascota')
      : `cada-${intervalDays}-dias`;
    const codePart = memberCode ? `${memberCode}-` : '';
    const uid = `ecopatitas-riego-${codePart}${intervalDays}d-${formatLocalCalendarStamp(startDate)}@ecopatitas.app`;

    downloadIcsEvent({
      filename: `recordatorio-riego-${safePart}.ics`,
      uid,
      prodName: BRAND_CONFIG.name,
      title,
      details,
      startDate,
      durationMinutes: 10,
      recurrenceRule,
      url: window.location.origin,
    });

    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3500);
  };

  return (
    <div
      className={`rounded-2xl bg-sky-50/80 border border-sky-200 space-y-2.5 ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-800">
          <Droplets className="w-3.5 h-3.5 text-sky-600" />
          Alarma de riego recurrente
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {INTERVAL_OPTIONS.map((opt) => (
          <button
            key={opt.days}
            type="button"
            onClick={() => setIntervalDays(opt.days)}
            className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-colors ${
              intervalDays === opt.days
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-100/60'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
        <div className="grid grid-cols-3 gap-1.5 flex-1">
          {HOUR_OPTIONS.map((opt) => (
            <button
              key={opt.hour}
              type="button"
              onClick={() => setSelectedHour(opt.hour)}
              className={`py-1.5 px-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                selectedHour === opt.hour
                  ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                  : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-100/60'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[11px] font-semibold text-sky-900/80 text-center">
        Se repite <strong>cada {intervalDays} días</strong> · Inicia el{' '}
        <strong>{startDateLabel} a las {hourLabel}</strong>. Atomizador: 10–15 disparos sin encharcar.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleDownloadIcs}
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-sky-100/70 border border-sky-200 text-stone-800 font-bold text-xs transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-sky-600" />
          iPhone / Outlook (.ics)
        </button>
        <a
          href={googleCalendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            setSavedMsg(true);
            setTimeout(() => setSavedMsg(false), 3500);
          }}
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-sky-100/70 border border-sky-200 text-stone-800 font-bold text-xs transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-sky-600" />
          Google Calendar
        </a>
      </div>

      {savedMsg && (
        <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sky-800">
          <Check className="w-3.5 h-3.5" /> Recordatorio de riego listo para guardar
        </div>
      )}
    </div>
  );
}
