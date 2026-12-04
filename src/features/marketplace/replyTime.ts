import { plural } from '@ws/lib/format';

export function replyTime(hours: number) {
  if (hours <= 1) return 'within an hour';
  if (hours < 24) return `within ${hours} hours`;
  return `within ${plural(Math.round(hours / 24), 'day')}`;
}
