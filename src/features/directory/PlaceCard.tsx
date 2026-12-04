import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type Props = {
  to: string;
  name: string;
  logo?: string | null;
  banner?: string | null;
  badge?: ReactNode;
  lines: (string | null | undefined | false)[];
  description?: string | null;
};

/** A store or a mall in a directory: its banner, who it is, and only the facts it actually has. */
export function PlaceCard({ to, name, logo, banner, badge, lines, description }: Props) {
  return (
    <Link to={to} className="group flex flex-col gap-stack-sm">
      <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-card bg-surface-default">
        {banner && <img src={banner} alt="" loading="lazy" className="size-full object-cover" />}
      </AspectRatio>
      <div className="flex items-start gap-stack-sm">
        <Avatar>
          {logo && <AvatarImage src={logo} alt="" />}
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="type-label group-hover:underline">{name}</h2>
          {badge && <div className="flex">{badge}</div>}
          {lines.filter(Boolean).map((line) => <p key={String(line)} className="type-caption text-fg-muted">{line}</p>)}
          {description && <p className="line-clamp-2 type-body-sm text-fg-secondary">{description}</p>}
        </div>
      </div>
    </Link>
  );
}
