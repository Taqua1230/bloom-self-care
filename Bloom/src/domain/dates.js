// DOMAIN LAYER – small date helpers used by the routine and product rules (Lesson 14).
// Dates are saved as text "YYYY-MM-DD": easy to read, and they sort correctly in SQLite.

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Date object -> "YYYY-MM-DD" (local time)
export function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayString() {
  return toDateString(new Date());
}

// "YYYY-MM-DD" -> Date object, or null when the text is not a real date
// (we rebuild the date from its parts, so "2026-02-31" is rejected)
export function parseDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;

  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  const isReal =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isReal ? date : null;
}

// "2026-12-07" + 1 day -> "2026-12-08" (works across months and years)
export function addDays(text, days) {
  const date = parseDate(text);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

// "2026-01-15" + 12 months -> "2027-01-15"
export function addMonths(text, months) {
  const date = parseDate(text);
  date.setMonth(date.getMonth() + months);
  return toDateString(date);
}

// Number of days from one date to another (negative when "to" is earlier)
export function daysBetween(fromText, toText) {
  const [y1, m1, d1] = fromText.split("-").map(Number);
  const [y2, m2, d2] = toText.split("-").map(Number);
  const oneDay = 24 * 60 * 60 * 1000;
  // Date.UTC avoids problems with daylight-saving time
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / oneDay);
}
