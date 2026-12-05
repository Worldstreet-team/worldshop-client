import { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { FlagIcon } from '@worldstreet/icons';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@/components/app/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { REASONS_BY_TARGET, reportService, type ReportReason, type ReportTargetType } from '@/features/reports/api';
import { toApiError } from '@/shared/lib/api';

/** Report a mall (or any target). Understated on purpose: the queue is ranked by how many people flag a thing. */
export function ReportTarget({ targetType, targetId, targetName, label }: { targetType: ReportTargetType; targetId: string; targetName: string; label: string }) {
  const { isSignedIn } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const noun = targetType.toLowerCase();

  const start = () => {
    if (!isSignedIn) return navigate(`/auth/login?returnUrl=${encodeURIComponent(window.location.pathname)}`);
    setError('');
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return setError('Choose a reason.');
    setSubmitting(true);
    setError('');
    try {
      await reportService.create({ targetType, targetId, reason, details: details.trim() || undefined });
      setOpen(false);
      toast.success('Thanks. Our team will review this.');
    } catch (err: unknown) {
      const apiError = toApiError(err, 'Could not submit your report');
      // Already reported is the dedupe guard working, not a failure.
      if (apiError.statusCode === 409) {
        setOpen(false);
        toast('You have already reported this. Our team is looking at it.');
      } else {
        setError((apiError.errors && Object.values(apiError.errors)[0]) || apiError.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button type="button" variant="ghost" size="sm" aria-haspopup="dialog" onClick={start}>
        <FlagIcon />
        {label}
      </Button>
      {open && (
        <Dialog title={`Report this ${noun}`} onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="flex flex-col gap-stack-lg">
            <p className="type-body-sm text-fg-muted">{targetName}</p>
            <div className="flex flex-col gap-stack-sm">
              <p id="report-target-reason" className="type-label">What is wrong with it?</p>
              <RadioGroup value={reason} onValueChange={(v) => setReason(v as ReportReason)} aria-labelledby="report-target-reason">
                {REASONS_BY_TARGET[targetType].map((r) => (
                  <div key={r.value} className="flex items-center gap-stack-sm">
                    <RadioGroupItem id={`report-target-${r.value}`} value={r.value} />
                    <Label htmlFor={`report-target-${r.value}`}>{r.label}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
            <Textarea aria-label="Details (optional)" rows={3} maxLength={1000} placeholder="Anything else that would help us look into it (optional)" value={details} onChange={(e) => setDetails(e.target.value)} />
            {error && <p role="alert" className="type-caption text-error-text">{error}</p>}
            <p className="type-caption text-fg-muted">Reports are not anonymous to WorldStore, but the seller is not told who reported them.</p>
            <div className="flex justify-end gap-stack-sm">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit report'}</Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
