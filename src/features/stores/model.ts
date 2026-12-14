export const VERIFICATION_LABEL: Record<string, string> = {
  UNVERIFIED: '',
  EMAIL_VERIFIED: 'Email verified',
  ID_VERIFIED: 'ID verified',
  BUSINESS_VERIFIED: 'Business verified',
  BASIC: 'Basic',
  VERIFIED: 'Verified',
  PREMIUM: 'Premium seller',
};

export const isVerifiedTier = (tier: string): boolean =>
  Boolean(VERIFICATION_LABEL[tier]) && tier !== 'BASIC';

export function sinceLabel(iso: string): string | null {
  const at = new Date(iso);
  return Number.isNaN(at.getTime())
    ? null
    : at.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

export function billingInterval(plan: { intervalMonths: number | null; intervalDays: number }): string {
  if (plan.intervalMonths) return plan.intervalMonths === 1 ? 'a month' : `every ${plan.intervalMonths} months`;
  return plan.intervalDays === 1 ? 'a day' : `every ${plan.intervalDays} days`;
}

export function replyTime(mins: number): string {
  if (mins < 60) return `~${Math.max(1, Math.round(mins))} min`;
  if (mins < 60 * 24) return `~${Math.round(mins / 60)} hr`;
  const days = Math.round(mins / (60 * 24));
  if (days > 7) return 'over a week';
  return `~${days} day${days === 1 ? '' : 's'}`;
}
