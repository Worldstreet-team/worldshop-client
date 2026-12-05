import { DropdownMenu } from 'radix-ui';
import { ChevronDownIcon, UserIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { WalletBalance } from '@/features/wallet/WalletBalance';
import { requestSignIn, signOut, useSession } from '@ws/features/auth/session';
import { ACCOUNT_PLACES } from './accountPlaces';

const ITEM = 'flex h-control-md cursor-pointer items-center rounded-control px-stack-sm type-body-sm text-fg data-[highlighted]:bg-surface-strong';

export function AccountMenu() {
  const { signedIn, firstName } = useSession();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="ghost" aria-label="Your account">
          <UserIcon />
          <span className="max-md:hidden">{signedIn ? `Hi ${firstName ?? 'there'}` : 'Account'}</span>
          <ChevronDownIcon className="size-glyph-sm max-md:hidden" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-popover w-56 rounded-panel bg-popover p-stack-xs text-fg shadow-overlay">
          {!signedIn && (
            <>
              <DropdownMenu.Item className={ITEM} onSelect={requestSignIn}>Sign in</DropdownMenu.Item>
              <DropdownMenu.Item asChild className={ITEM}><a href="/auth/register">Register</a></DropdownMenu.Item>
            </>
          )}
          {signedIn && <WalletBalance className={ITEM} />}
          {ACCOUNT_PLACES.map((place) => (
            <DropdownMenu.Item key={place.href} asChild className={ITEM}>
              <Link to={place.href}>{place.label}</Link>
            </DropdownMenu.Item>
          ))}
          {signedIn && <DropdownMenu.Item className={ITEM} onSelect={signOut}>Sign out</DropdownMenu.Item>}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
