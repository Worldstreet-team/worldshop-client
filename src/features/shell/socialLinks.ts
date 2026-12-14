import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsappIcon, XTwitterIcon, YoutubeIcon } from '@worldstreet/icons';

const env = import.meta.env;

export const SOCIAL_LINKS = [
  { label: 'Facebook', href: env.VITE_SOCIAL_FACEBOOK as string | undefined, icon: FacebookIcon },
  { label: 'X', href: env.VITE_SOCIAL_X as string | undefined, icon: XTwitterIcon },
  { label: 'Instagram', href: env.VITE_SOCIAL_INSTAGRAM as string | undefined, icon: InstagramIcon },
  { label: 'TikTok', href: env.VITE_SOCIAL_TIKTOK as string | undefined, icon: TiktokIcon },
  { label: 'YouTube', href: env.VITE_SOCIAL_YOUTUBE as string | undefined, icon: YoutubeIcon },
  { label: 'WhatsApp', href: env.VITE_SOCIAL_WHATSAPP as string | undefined, icon: WhatsappIcon },
].filter((link): link is typeof link & { href: string } => Boolean(link.href));
