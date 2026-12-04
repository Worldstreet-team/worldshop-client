import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mallService } from '@/features/malls/api';
import type { SubscriptionPlan } from '@/features/stores/api';
import { billingInterval } from '@/features/stores/model';
import { RegistrationForm, RegistrationLoading } from '@/features/registration/RegistrationForm';
import { placePayload, type PlaceForm } from '@/features/registration/schema';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/store/uiStore';

/**
 * Mall creation.
 *
 * A mall is a paid umbrella: one subscription covers every substore the owner
 * creates inside it. Like a store, it is created in DRAFT and stays invisible
 * until the subscription is paid from the dashboard, so the owner can build
 * out substores and catalogues before being asked for money.
 */
export default function MallRegistration() {
  usePageTitle('Create your mall');
  const navigate = useNavigate();
  const [plan, setPlan] = useState<(SubscriptionPlan & { substoreLimit: number | null }) | null>(null);
  const [checkingMall, setCheckingMall] = useState(true);

  // One mall per user — send anyone who already has one to their dashboard
  // rather than letting them fill in a form that will 409 on submit.
  useEffect(() => {
    let cancelled = false;
    mallService
      .getMyMall()
      .then(() => {
        if (!cancelled) navigate('/mall', { replace: true });
      })
      .catch(() => {
        if (!cancelled) setCheckingMall(false);
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  // Pricing is shown before the form is filled in, not sprung afterwards.
  useEffect(() => {
    let cancelled = false;
    mallService
      .getPlans()
      .then((res) => {
        if (!cancelled) setPlan(res.data[0] ?? null);
      })
      .catch(() => {
        // Non-fatal — the mall can still be created, and payment comes later.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const create = async (data: PlaceForm) => {
    // The plan shown is the plan billed. Without the code the server falls back
    // to its default plan, which need not be the one displayed.
    await mallService.createMall({ ...placePayload(data), planCode: plan?.code });
    toast.success('Mall created. Add your stores, then activate to go live.');
    navigate('/mall');
  };

  if (checkingMall) return <RegistrationLoading title="Create your mall" />;

  return (
    <RegistrationForm
      noun="Mall"
      title="Create your mall"
      intro="Run multiple storefronts under one roof on the WorldStore marketplace."
      terms={(money, converted) => (
        <>
          <strong className="block">
            {plan ? `${money(plan.amountMinor)} ${billingInterval(plan)} covers your mall and all its stores` : 'A monthly subscription keeps your mall and all its stores visible'}
          </strong>
          {converted && <span className="block">Charged in US dollars from your WorldStreet dollar wallet. Local amounts use today&apos;s rate.</span>}
          Creating your mall is free, and you can set up your stores before activating anything.
          {plan?.substoreLimit ? ` Your plan includes up to ${plan.substoreLimit} stores — none of them needs its own subscription.` : ''}
        </>
      )}
      descriptionHint="What kind of stores will shoppers find here?"
      addressHint="Shown to buyers if you have a physical location"
      websiteHint="https://instagram.com/yourmall"
      onCreate={create}
    />
  );
}
