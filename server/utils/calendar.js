const pad = (n) => String(n).padStart(2, '0');

export const weekdayOf = (date) => new Date(date + 'T00:00:00Z').getUTCDay();

export function isValidMonth(month) {
  if (typeof month !== 'string' || !/^[0-9]{4}-[0-9]{2}$/.test(month)) return false;
  const m = Number(month.slice(5));
  return m >= 1 && m <= 12;
}

export function dayStatus(date, closedDays, override) {
  if (override) {
    return { open: override.type === 'open', source: 'special', reason: override.reason || '' };
  }

  const weeklyOff = closedDays.includes(weekdayOf(date));
  return { open: !weeklyOff, source: weeklyOff ? 'weekly' : 'regular', reason: '' };
}

export function buildMonth(month, closedDays, overrides, bookingCounts) {
  const [year, mon] = month.split('-').map(Number);
  const totalDays = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const overrideMap = new Map(overrides.map((o) => [o.date, o]));

  const days = Array.from({ length: totalDays }, (_, i) => {
    const date = `${month}-${pad(i + 1)}`;
    return {
      date,
      weekday: weekdayOf(date),
      ...dayStatus(date, closedDays, overrideMap.get(date)),
      bookings: bookingCounts.get(date) || 0,
    };
  });

  const summary = {
    totalDays,
    openDays: days.filter((d) => d.open).length,
    closedDays: days.filter((d) => !d.open).length,
    specialClosures: days.filter((d) => !d.open && d.source === 'special').length,
    specialOpenings: days.filter((d) => d.open && d.source === 'special').length,
    daysWithBookings: days.filter((d) => d.bookings > 0).length,
    totalBookings: days.reduce((sum, d) => sum + d.bookings, 0),
  };

  return { days, summary };
}