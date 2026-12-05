import { DropdownMenu } from 'radix-ui';
import { EyeIcon, EyeSlashIcon } from '@worldstreet/icons';
import { useWalletBalance } from '@/features/wallet/hooks/useWalletBalance';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** The WorldStreet wallet balance, as a menu row that hides or shows the figure. */
export function WalletBalance({ className }: { className: string }) {
  // only rendered for someone signed in, inside a menu that is open
  const { balance, balanceHidden, toggleBalance } = useWalletBalance(true);
  if (!balance) return null;

  return (
    <DropdownMenu.CheckboxItem
      className={className}
      checked={balanceHidden}
      onCheckedChange={toggleBalance}
      // stays open, so the change can be seen
      onSelect={(e) => e.preventDefault()}
      aria-label={balanceHidden ? 'Wallet balance hidden. Show it' : `Wallet ${money.format(balance.availableMinor / 100)}. Hide it`}
    >
      <span className="flex-1">Wallet {balanceHidden ? '••••' : money.format(balance.availableMinor / 100)}</span>
      {balanceHidden ? <EyeSlashIcon className="size-glyph-sm" /> : <EyeIcon className="size-glyph-sm" />}
    </DropdownMenu.CheckboxItem>
  );
}
