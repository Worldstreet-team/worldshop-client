import { z } from 'zod';

const PHONE_RE = /^\+?[0-9\s-]{7,20}$/;
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(''));
const phone = (message: string) => z.string().trim().regex(PHONE_RE, message).optional().or(z.literal(''));

export const placeSchema = (noun: 'Store' | 'Mall') =>
  z.object({
    name: z.string().trim().min(3, `${noun} name must be at least 3 characters`).max(60, `${noun} name must be at most 60 characters`),
    description: optionalText(1000),
    country: z.string().length(2, 'Select your country'),
    state: z.string().trim().min(1, 'Select the state or region you operate from'),
    city: optionalText(60),
    address: optionalText(200),
    phone: phone('Enter a valid phone number'),
    whatsapp: phone('Enter a valid WhatsApp number'),
    website: z.string().trim().url('Enter a valid URL').max(200).optional().or(z.literal('')),
  });

export type PlaceForm = z.infer<ReturnType<typeof placeSchema>>;

export const placePayload = (d: PlaceForm) => ({
  name: d.name,
  country: d.country,
  state: d.state,
  description: d.description || undefined,
  city: d.city || undefined,
  address: d.address || undefined,
  phone: d.phone || undefined,
  whatsapp: d.whatsapp || undefined,
  website: d.website || undefined,
});
