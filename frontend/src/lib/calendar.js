// Utilidades compartidas para crear recordatorios (.ics y Google Calendar)

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatLocalCalendarStamp(date) {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
  );
}

export function formatUtcCalendarStamp(date) {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

export function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function slugifyFilenamePart(value, fallback = 'mascota') {
  return (
    String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || fallback
  );
}

export function buildRenewalReminderDate(daysRemaining) {
  const daysUntilReminder = daysRemaining > 2 ? daysRemaining - 2 : 1;
  const target = new Date();
  target.setDate(target.getDate() + daysUntilReminder);
  target.setHours(10, 0, 0, 0);
  return target;
}

export function buildWateringStartDate(hour = 9) {
  const now = new Date();
  const target = new Date();
  target.setHours(hour, 0, 0, 0);
  // Si la hora elegida ya pasó (o falta menos de 15 min), empieza mañana
  if (target.getTime() <= now.getTime() + 15 * 60 * 1000) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

export function buildGoogleCalendarUrl({
  title,
  details,
  startDate,
  durationMinutes = 30,
  recurrenceRule = null,
}) {
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  let url =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${formatLocalCalendarStamp(startDate)}/${formatLocalCalendarStamp(endDate)}` +
    `&details=${encodeURIComponent(details)}`;

  if (recurrenceRule) {
    url += `&recur=${encodeURIComponent(`RRULE:${recurrenceRule}`)}`;
  }
  return url;
}

export function downloadIcsEvent({
  filename,
  uid,
  prodName = 'EcoPatitas',
  title,
  details,
  startDate,
  durationMinutes = 30,
  recurrenceRule = null,
  url = '',
}) {
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${escapeIcsText(prodName)}//Recordatorios//ES`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUtcCalendarStamp(new Date())}`,
    `DTSTART:${formatLocalCalendarStamp(startDate)}`,
    `DTEND:${formatLocalCalendarStamp(endDate)}`,
    ...(recurrenceRule ? [`RRULE:${recurrenceRule}`] : []),
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(details)}`,
    ...(url ? [`URL:${url}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(title)}`,
    'TRIGGER:-PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n') + '\r\n'], {
    type: 'text/calendar;charset=utf-8',
  });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
