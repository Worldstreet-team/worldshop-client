import { useRef, useState } from 'react';
import { DotsNineIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { PlatformSwitcherPanel } from '@/platform-nav/nav/platform-switcher';
import { t } from '@/shared/i18n';

/** The nine-dot "All WorldStreet platforms" button every platform's top bar carries, signed in or not.
    It opens the WorldStreet platform switcher under itself. */
export function PlatformDots({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const dots = useRef<HTMLButtonElement>(null);
  // the panel closes itself on a press outside it, so toggle from what it was when the press began
  const wasOpen = useRef(false);
  return (
    <>
      <Button
        ref={dots}
        type="button"
        variant="ghost"
        size="icon-lg"
        className={className}
        onPointerDown={() => { wasOpen.current = open; }}
        onClick={(e) => setOpen(e.detail ? !wasOpen.current : !open)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('All WorldStreet platforms')}
        title={t('All platforms')}
      >
        <DotsNineIcon aria-hidden data-filled={open} />
      </Button>
      <PlatformSwitcherPanel open={open} onOpenChange={setOpen} anchor={dots} current="shop" name="WorldStore" homeHref="/" />
    </>
  );
}
