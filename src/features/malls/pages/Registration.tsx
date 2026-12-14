import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mallService } from '@/features/malls/api';
import type { SubscriptionPlan } from '@/features/stores/api';
import { billingInterval } from '@/features/stores/model';
import { RegistrationForm, RegistrationLoading } from '@/features/registration/RegistrationForm';
import { placePayload, type PlaceForm } from '@/features/registration/schema';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/store/uiStore';

export default function MallRegistration() {
  usePageTitle('Create your mall');
  const navigate = useNavigate();
  const [plan, setPlan] = useState<(SubscriptionPlan & { substoreLimit: number | null }) | null>(null);
  const [checkingMall, setCheckingMall] = useState(true);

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

  useEffect(() => {
    let cancelled = false;
    mallService
      .getPlans()
      .then((res) => {
        if (!cancelled) setPlan(res.data[0] ?? null);
      })
      .catch(() => {
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const create = async (data: PlaceForm) => {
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
