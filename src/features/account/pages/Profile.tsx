import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLinkIcon } from '@worldstreet/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { Skeleton } from '@/components/app/skeleton';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/features/auth/store/authStore';
import { profileService } from '@/features/account/api';
import { toast } from '@/shared/store/uiStore';
import type { UserProfile, Gender } from '@/features/auth/types';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

// ─── Validation Schema ───────────────────────────────────────

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  phone: z.string().optional().or(z.literal('')),
  dateOfBirth: z.string().optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY', '']).optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

// A select item cannot have an empty value, so "" travels as "none".
const genderOptions: { value: Gender | 'none'; label: string }[] = [
  { value: 'none', label: 'Not specified' },
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
  { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
];

const securityUrl = `${(import.meta.env.VITE_LOGIN_URL || 'https://worldstreetgold.com/login').replace(/\/login\/?$/, '')}/account/security`;

// ─── Component ───────────────────────────────────────────────

export default function ProfilePage() {
  usePageTitle('Profile');
  const { user, updateUser } = useAuthStore();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isNewProfile, setIsNewProfile] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      dateOfBirth: '',
      gender: '',
    },
  });

  // ─── Fetch profile on mount (wait for auth) ────────────────

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await profileService.getProfile();
        if (cancelled) return;

        const p = res.data;
        setProfile(p);

        // Get fresh auth store user for fallback if profile has empty names
        const freshUser = useAuthStore.getState().user;

        reset({
          firstName: p.firstName || freshUser?.firstName || '',
          lastName: p.lastName || freshUser?.lastName || '',
          phone: p.phone ?? '',
          dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
          gender: (p.gender as ProfileFormData['gender']) ?? '',
        });
      } catch {
        // No profile yet or server error — show form with auth store data
        // Read fresh user from the store to avoid stale closure
        const freshUser = useAuthStore.getState().user;
        if (!cancelled) {
          setIsNewProfile(true);
          reset({
            firstName: freshUser?.firstName || '',
            lastName: freshUser?.lastName || '',
            phone: freshUser?.phone || '',
            dateOfBirth: '',
            gender: '',
          });
        }
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [reset]);

  // ─── Submit handler ────────────────────────────────────────

  const onSubmit = async (data: ProfileFormData) => {
    setIsSaving(true);
    try {
      const payload: Record<string, unknown> = {};
      if (data.firstName) payload.firstName = data.firstName;
      if (data.lastName) payload.lastName = data.lastName;
      payload.phone = data.phone || null;
      payload.gender = data.gender || null;
      payload.dateOfBirth = data.dateOfBirth
        ? new Date(data.dateOfBirth).toISOString()
        : null;

      const res = await profileService.updateProfile(payload as Parameters<typeof profileService.updateProfile>[0]);
      const updated = res.data;
      setProfile(updated);
      setIsNewProfile(false);

      // Sync first/last name back to auth store so header updates
      updateUser({ firstName: updated.firstName, lastName: updated.lastName });

      reset({
        firstName: updated.firstName,
        lastName: updated.lastName,
        phone: updated.phone ?? '',
        dateOfBirth: updated.dateOfBirth ? updated.dateOfBirth.slice(0, 10) : '',
        gender: (updated.gender as ProfileFormData['gender']) ?? '',
      });

      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(
        (err as { message?: string })?.message || 'Failed to update profile',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const crumbs = (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink asChild><Link to="/account">My account</Link></BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Profile</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );

  if (isFetching) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-stack-lg" aria-busy="true">
        {crumbs}
        <h1 className="type-heading-1">Profile</h1>
        <Skeleton className="h-80" />
      </div>
    );
  }

  const firstName = profile?.firstName || user?.firstName || '';
  const lastName = profile?.lastName || user?.lastName || '';
  const email = profile?.email || user?.email || '';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || '?';
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-section">
      <div className="flex flex-col gap-stack-md">
        {crumbs}
        <header className="flex items-center gap-stack-md">
          <Avatar size="2xl">
            {profile?.avatar && <AvatarImage src={profile.avatar} alt="" />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="type-heading-1">Profile</h1>
            <p className="type-body-sm break-words text-fg-muted">{[`${firstName} ${lastName}`.trim(), email, memberSince && `Member since ${memberSince}`].filter(Boolean).join(' · ')}</p>
          </div>
        </header>
        {isNewProfile && <Alert tone="info">Welcome to WorldStore. Fill in your details below and save to set up your profile.</Alert>}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-stack-md">
        <div>
          <h2 className="type-heading-3">Personal information</h2>
          <p className="type-body-sm text-fg-muted">Your name is what sellers see when you message them.</p>
        </div>
        <div className="grid gap-stack-md sm:grid-cols-2">
          <Field label="First name" htmlFor="firstName" error={errors.firstName?.message}>
            <Input id="firstName" autoComplete="given-name" required aria-invalid={!!errors.firstName} {...register('firstName')} />
          </Field>
          <Field label="Last name" htmlFor="lastName" error={errors.lastName?.message}>
            <Input id="lastName" autoComplete="family-name" required aria-invalid={!!errors.lastName} {...register('lastName')} />
          </Field>
          {/* Email is read only: the WorldStreet account owns it. */}
          <Field label="Email address" htmlFor="email" hint="Managed by your WorldStreet account">
            <Input id="email" type="email" value={email} disabled />
          </Field>
          <Field label="Phone number" htmlFor="phone">
            <Input id="phone" type="tel" autoComplete="tel" placeholder="+234 XXX XXX XXXX" {...register('phone')} />
          </Field>
          <Field label="Date of birth" htmlFor="dateOfBirth">
            <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
          </Field>
          <Field label="Gender" htmlFor="gender">
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                // Radix reports "" while it syncs a value set from outside; that is not a choice.
                <Select value={field.value || 'none'} onValueChange={(v) => v && field.onChange(v === 'none' ? '' : v)}>
                  <SelectTrigger id="gender" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {genderOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-stack-md">
          <Button type="submit" disabled={isSaving || !isDirty} aria-busy={isSaving || undefined}>
            {isSaving ? 'Saving…' : isNewProfile ? 'Create profile' : 'Save changes'}
          </Button>
          {!isDirty && !isNewProfile && <span className="type-caption text-fg-muted">Everything is up to date</span>}
        </div>
      </form>

      <section className="flex flex-wrap items-center justify-between gap-stack-md">
        <div>
          <h2 className="type-heading-3">Password</h2>
          <p className="type-body-sm text-fg-muted">Your password lives with your WorldStreet account.</p>
        </div>
        <Button asChild variant="secondary">
          <a href={securityUrl} target="_blank" rel="noopener noreferrer">Change password<ExternalLinkIcon aria-hidden /></a>
        </Button>
      </section>
    </div>
  );
}
