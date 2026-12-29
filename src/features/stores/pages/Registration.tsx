import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { storeService, type SubscriptionPlan } from '@/features/stores/api';
import { billingInterval } from '@/features/stores/model';
import { RegistrationForm, RegistrationLoading } from '@/features/registration/RegistrationForm';
import { placePayload, type PlaceForm } from '@/features/registration/schema';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/store/uiStore';

export default function VendorRegistration() {
  usePageTitle('Create your store');
  const navigate = useNavigate();
  const client = useQueryClient();
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [checkingStore, setCheckingStore] = useState(true);

  useEffect(() => {
    let cancelled = false;
    storeService
      .getMyStore()
      .then(() => {
        if (!cancelled) navigate('/vendor', { replace: true });
      })
      .catch(() => {
        if (!cancelled) setCheckingStore(false);
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;
    storeService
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
    await storeService.createStore({ ...placePayload(data), planCode: plan?.code });
    void client.invalidateQueries({ queryKey: ['ws-chat', 'list'] });
    toast.success('Store created. Add your products, then activate to go live.');
    navigate('/vendor');
  };

  if (checkingStore) return <RegistrationLoading title="Create your store" />;

  return (
    <RegistrationForm
      noun="Store"
      title="Create your store"
      intro="Set up your storefront on the WorldStore marketplace."
      terms={(money, converted) => (
        <>
          <strong className="block">
            {plan ? `${money(plan.amountMinor)} ${billingInterval(plan)} to stay visible` : 'A monthly subscription keeps your store visible'}
          </strong>
          {converted && <span className="block">Charged in US dollars from your WorldStreet dollar wallet. Local amounts use today&apos;s rate.</span>}
          Creating your store is free. It stays private until you activate the subscription from your dashboard, so you can add your
          products first. Buyers contact you directly — WorldStore takes no commission on sales.
        </>
      )}
      descriptionHint="What do you sell? What makes your store worth contacting?"
      addressHint="Shown to buyers if you have a physical shop"
      websiteHint="https://instagram.com/yourstore"
      note="Buyers message you on WorldStore first. Your phone and WhatsApp are shown on your store page so they can also reach you directly."
      onCreate={create}
    />
  );
}
