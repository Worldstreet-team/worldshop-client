import { useState, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { CountryField, StateField } from '@/components/app/place-selects';
import { Skeleton } from '@/components/app/skeleton';
import { useLocalMoney } from '@/shared/hooks/useLocalMoney';
import { toApiError } from '@/shared/lib/api';
import { DEFAULT_COUNTRY } from '@/shared/utils/locations';
import { placeSchema, type PlaceForm } from './schema';

type Props = {
  noun: 'Store' | 'Mall';
  title: string;
  intro: string;
  /** What they are signing up to, stated before the form rather than after. Prices arrive in the picked country's money. */
  terms: (money: (minor: number) => string, converted: boolean) => ReactNode;
  descriptionHint: string;
  note?: string;
  addressHint: string;
  websiteHint: string;
  onCreate: (data: PlaceForm) => Promise<void>;
};

export function RegistrationForm({ noun, title, intro, terms, descriptionHint, note, addressHint, websiteHint, onCreate }: Props) {
  const [serverError, setServerError] = useState('');
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PlaceForm>({
    resolver: zodResolver(placeSchema(noun)),
    defaultValues: { name: '', description: '', country: DEFAULT_COUNTRY, state: '', city: '', address: '', phone: '', whatsapp: '', website: '' },
  });
  const country = useWatch({ control, name: 'country' });
  const { money, converted } = useLocalMoney(country);

  const submit = handleSubmit(async (data) => {
    setServerError('');
    try {
      await onCreate(data);
    } catch (err) {
      const e = toApiError(err, `Could not create your ${noun.toLowerCase()}. Please try again.`);
      setServerError((e.errors && Object.values(e.errors)[0]) || e.message);
    }
  });

  const text = (name: 'name' | 'city' | 'address' | 'phone' | 'whatsapp' | 'website', label: string, props: React.ComponentProps<'input'> = {}, className?: string) => (
    <Field label={label} htmlFor={name} error={errors[name]?.message} className={className}>
      <Input id={name} aria-invalid={!!errors[name]} {...props} {...register(name)} />
    </Field>
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-stack-xl">
      <header className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-1">{title}</h1>
        <p className="text-fg-muted">{intro}</p>
      </header>

      <Alert tone="info">{terms(money, converted)}</Alert>

      <form onSubmit={submit} noValidate className="flex flex-col gap-stack-lg">
        <div className="grid gap-stack-md sm:grid-cols-2">
          {text('name', `${noun} name`, { required: true }, 'sm:col-span-2')}
          <Field label={`About your ${noun.toLowerCase()}`} htmlFor="description" error={errors.description?.message} className="sm:col-span-2">
            <Textarea id="description" placeholder={descriptionHint} aria-invalid={!!errors.description} {...register('description')} />
          </Field>
          {/* Buyers browse by country and state, so both are required. */}
          <Field label="Country" htmlFor="country" error={errors.country?.message}>
            <Controller
              control={control}
              name="country"
              render={({ field }) => <CountryField id="country" invalid={!!errors.country} value={field.value} onChange={(v) => { field.onChange(v); setValue('state', ''); }} />}
            />
          </Field>
          <Field label="State or region" htmlFor="state" error={errors.state?.message}>
            <Controller
              control={control}
              name="state"
              render={({ field }) => <StateField id="state" invalid={!!errors.state} country={country} value={field.value} onChange={field.onChange} />}
            />
          </Field>
          {text('city', 'City or area (optional)', { placeholder: 'e.g. Ikeja' })}
          {text('address', `${noun === 'Store' ? 'Shop' : 'Mall'} address (optional)`, { placeholder: addressHint }, 'sm:col-span-2')}
          {text('phone', 'Phone number (optional)', { type: 'tel', placeholder: 'e.g. 08031234567' })}
          {text('whatsapp', 'WhatsApp number (optional)', { type: 'tel', placeholder: 'If different from your phone' })}
          {text('website', 'Website or social page (optional)', { type: 'url', placeholder: websiteHint }, 'sm:col-span-2')}
        </div>

        {note && <p className="type-caption text-fg-muted">{note}</p>}
        {serverError && <Alert>{serverError}</Alert>}
        <div>
          <Button type="submit" size="lg" disabled={isSubmitting} aria-busy={isSubmitting || undefined}>
            {isSubmitting ? `Creating ${noun.toLowerCase()}…` : `Create my ${noun.toLowerCase()}`}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function RegistrationLoading({ title }: { title: string }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-stack-xl" aria-busy="true">
      <h1 className="type-heading-1">{title}</h1>
      <Skeleton className="h-80" />
    </div>
  );
}
