import { useRef, useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import { LayoutGridIcon, LogInIcon, LogOutIcon, UserIcon, UserPlusIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { WalletBalance } from '@/features/wallet/WalletBalance';
import { PlatformSwitcherPanel } from '@/platform-nav/nav/platform-switcher';
import { requestSignIn, signOut, useSession } from '@ws/features/auth/session';
import { ACCOUNT_PLACES } from './accountPlaces';
import { HeaderTip } from './header/parts';
import { t } from '@/shared/i18n';

const ITEM = 'flex h-control-md cursor-pointer items-center gap-stack-sm rounded-control px-stack-sm type-body-sm text-fg data-[highlighted]:bg-surface-strong';
const ICON = 'size-icon-sm shrink-0 text-fg-muted';

export function AccountMenu() {
  const { signedIn, initials, avatar } = useSession();
  const anchor = useRef<HTMLSpanElement>(null);
  const [switchOpen, setSwitchOpen] = useState(false);
  return (
    <span ref={anchor} className="inline-flex">
    <DropdownMenu.Root>
      <HeaderTip label={t('Your account')}>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="ghost" size="icon-lg" data-header-icon="" aria-label={t('Your account')}>
          <Avatar size="sm">
            {signedIn && avatar && <AvatarImage src={avatar} alt="" />}
            <AvatarFallback>{(signedIn && initials) || <UserIcon className="size-icon-sm" />}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenu.Trigger>
      </HeaderTip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-popover w-56 rounded-panel bg-popover p-stack-xs text-fg shadow-overlay">
          {!signedIn && (
            <>
              <DropdownMenu.Item className={ITEM} onSelect={requestSignIn}><LogInIcon aria-hidden className={ICON} />{t('Sign in')}</DropdownMenu.Item>
              <DropdownMenu.Item asChild className={ITEM}><a href="/auth/register"><UserPlusIcon aria-hidden className={ICON} />{t('Register')}</a></DropdownMenu.Item>
            </>
          )}
          {signedIn && <WalletBalance className={ITEM} />}
          {ACCOUNT_PLACES.map((place) => (
            <DropdownMenu.Item key={place.href} asChild className={ITEM}>
              <Link to={place.href}><place.icon aria-hidden className={ICON} />{place.label}</Link>
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Item className={ITEM} onSelect={() => setSwitchOpen(true)}><LayoutGridIcon aria-hidden className={ICON} />{t('Switch platform')}</DropdownMenu.Item>
          {signedIn && <DropdownMenu.Item className={ITEM} onSelect={signOut}><LogOutIcon aria-hidden className={ICON} />{t('Sign out')}</DropdownMenu.Item>}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
    <PlatformSwitcherPanel open={switchOpen} onOpenChange={setSwitchOpen} anchor={anchor} current="shop" name="WorldStore" homeHref="/" />
    </span>
  );
}
