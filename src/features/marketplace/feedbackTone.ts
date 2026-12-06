import { rules } from '@ws/config/marketplace-rules';

/** Status colour for a seller's positive-feedback share: good, fair, poor. The figure stays in the text, so colour is never the only signal. */
export function feedbackTone(positivePercent: number) {
  if (positivePercent >= rules.trust.goodFeedbackPercent) return 'text-success-text';
  if (positivePercent >= rules.trust.fairFeedbackPercent) return 'text-warning-text';
  return 'text-error-text';
}
