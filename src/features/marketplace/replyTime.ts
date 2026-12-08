import { t, tn } from '@/shared/i18n';

export function replyTime(hours: number) {
  if (hours <= 1) return t('within an hour');
  if (hours < 24) return tn(hours, 'within {n} hour', 'within {n} hours');
  return tn(Math.round(hours / 24), 'within {n} day', 'within {n} days');
}
