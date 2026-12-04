import { rules } from '@ws/config/marketplace-rules';

const inZone = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-NG', { ...o, timeZone: rules.time.zone });
export const clock = inZone({ hour: '2-digit', minute: '2-digit' });
export const dayKey = inZone({ year: 'numeric', month: '2-digit', day: '2-digit' });
const dayName = inZone({ weekday: 'short', day: 'numeric', month: 'short' });
const DAY = 86_400_000;

export function dayLabel(at: number, now: number) {
  const key = dayKey.format(at);
  if (key === dayKey.format(now)) return 'Today';
  if (key === dayKey.format(now - DAY)) return 'Yesterday';
  return dayName.format(at);
}

/** Thread-list time: the clock today, the day otherwise. */
export const shortTime = (at: number, now: number) => (dayKey.format(at) === dayKey.format(now) ? clock.format(at) : dayName.format(at));
