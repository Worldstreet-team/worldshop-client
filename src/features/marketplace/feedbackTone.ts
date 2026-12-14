import { rules } from '@ws/config/marketplace-rules';

export function feedbackTone(positivePercent: number) {
  if (positivePercent >= rules.trust.goodFeedbackPercent) return 'text-success-text';
  if (positivePercent >= rules.trust.fairFeedbackPercent) return 'text-warning-text';
  return 'text-error-text';
}
