import { Eye, EyeSlash } from 'reicon-react';
import { Button } from '@/components/ui/button';
import { useWalletBalance } from '@/features/wallet/hooks/useWalletBalance';

// not mounted on any screen yet: Shop only reads the balance, the wallet app moves money
export function WalletBalance({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { balance, balanceHidden, toggleBalance } = useWalletBalance(isAuthenticated);
  if (!balance) return null;

  const amount = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(balance.availableMinor / 100);
  return (
    <div className="flex items-center gap-stack-xs">
      <p className="type-body-sm text-fg-muted">
        Wallet <span className="text-fg">{balanceHidden ? '••••' : amount}</span>
      </p>
      <Button type="button" variant="ghost" size="icon-sm" aria-pressed={balanceHidden} aria-label="Hide wallet balance" onClick={toggleBalance}>
        {balanceHidden ? <EyeSlash weight="Filled" /> : <Eye />}
      </Button>
    </div>
  );
}
