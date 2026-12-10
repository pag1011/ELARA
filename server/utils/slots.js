import DateOverride from '../models/DateOverride.js';
import { dayStatus } from '../utils/calendar.js';

export const toMin = (time) => {
  const [hours, minutes] = time.split(':').map(Number);

  // Convert the time into minutes for easy comparison.
  return hours * 60 + minutes;
};

const toStr = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Keep both values in two-digit format (e.g. 09:05).
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export function generateSlots(open, close, len) {
  const slots = [];
  const openingMinutes = toMin(open);
  const closingMinutes = toMin(close);

  // Add slots only when the complete duration fits before closing time.
  for (let time = openingMinutes; time + len <= closingMinutes; time += len) {
    slots.push(toStr(time));
  }

  return slots;
}
