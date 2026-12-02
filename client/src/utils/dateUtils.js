/**
 * Timezone-safe local date helpers to avoid UTC day-boundary drift.
 */

export function getLocalDateISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(isoStr) {
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftLocalDate(isoStr, daysDelta) {
  const dt = parseLocalDate(isoStr);
  dt.setDate(dt.getDate() + daysDelta);
  return getLocalDateISO(dt);
}

/**
 * Returns Monday..Sunday ISO dates containing `targetIso`.
 */
export function getMondayToSundayRange(targetIso) {
  const dt = parseLocalDate(targetIso);
  const dayOfWeek = dt.getDay(); // 0 (Sun) .. 6 (Sat)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    startDate: getLocalDateISO(monday),
    endDate: getLocalDateISO(sunday),
  };
}

/**
 * Returns a 35-day range ending on `endIso` (or aligned if needed).
 */
export function getTrailingRange(endIso, daysCount = 30) {
  return {
    startDate: shiftLocalDate(endIso, -(daysCount - 1)),
    endDate: endIso,
  };
}

export function formatDisplayDate(isoStr, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return parseLocalDate(isoStr).toLocaleDateString('en-US', options);
}

/**
 * Returns 0 for Monday .. 6 for Sunday so grids align cleanly with Mon-Sun headers.
 */
export function getMondayFirstWeekday(isoStr) {
  const day = parseLocalDate(isoStr).getDay();
  return day === 0 ? 6 : day - 1;
}
