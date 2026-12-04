import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storeService, type SubscriptionPlan } from '@/features/stores/api';
import { billingInterval } from '@/features/stores/model';
import { RegistrationForm, RegistrationLoading } from '@/features/registration/RegistrationForm';
import { placePayload, type PlaceForm } from '@/features/registration/schema';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/store/uiStore';

/**
 * Store creation.
 *
 * Creating a store is what makes someone a seller — there is no separate
 * "become a vendor" step any more. The store is created in DRAFT and stays
 * invisible to buyers until the subscription is paid from the dashboard, so a
 * vendor can build their storefront before being asked for money.
 *
 * Location and contact details are collected here rather than later because
 * they are what the marketplace is for: buyers filter by state and reach
 * sellers directly.
 */
export default function VendorRegistration() {
  usePageTitle('Create your store');
  const navigate = useNavigate();
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [checkingStore, setCheckingStore] = useState(true);

  // One store per user — send anyone who already has one to their dashboard
  // rather than letting them fill in a form that will 409 on submit.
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

  // Pricing is shown before the form is filled in, not sprung afterwards.
  useEffect(() => {
    let cancelled = false;
    storeService
      .getPlans()
      .then((res) => {
        if (!cancelled) setPlan(res.data[0] ?? null);
      })
      .catch(() => {
        // Non-fatal — the store can still be created, and payment comes later.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const create = async (data: PlaceForm) => {
    // The plan shown is the plan billed. Without the code the server falls back
    // to its default plan, which need not be the one displayed.
    await storeService.createStore({ ...placePayload(data), planCode: plan?.code });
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
