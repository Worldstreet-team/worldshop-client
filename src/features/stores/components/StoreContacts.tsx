import { Button } from '@/components/ui/button';

// not mounted on any screen yet
type Props = { storeName: string; phone?: string | null; whatsapp?: string | null; website?: string | null };

export function StoreContacts({ storeName, phone, whatsapp, website }: Props) {
  const greeting = encodeURIComponent(`Hi, I found ${storeName} on WorldStore.`);
  const links = [
    whatsapp && { label: 'WhatsApp', href: `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${greeting}`, external: true },
    phone && { label: phone, href: `tel:${phone}`, external: false },
    website && /^https?:\/\//i.test(website) && { label: website.replace(/^https?:\/\//i, '').replace(/\/$/, ''), href: website, external: true },
  ].filter((link) => !!link);

  if (!links.length) return null;
  return (
    <ul aria-label={`Contact ${storeName}`} className="flex flex-wrap gap-stack-sm">
      {links.map((link) => (
        <li key={link.href}>
          <Button asChild variant="secondary" size="sm">
            <a href={link.href} {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}>{link.label}</a>
          </Button>
        </li>
      ))}
    </ul>
  );
}
