import { DropdownMenu } from 'radix-ui';
import { ArrowLeftRightIcon, CheckIcon, GridIcon, HeartIcon, MenuIcon } from '@worldstreet/icons';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { rules } from '@ws/config/marketplace-rules';
import { requireAuth } from '@ws/features/auth/session';
import { saveSearch, unsaveSearch, useSavedSearches } from '@ws/features/saved/searches';
import { setView } from '@ws/features/search/view-action';
import type { ResultsView } from '@ws/features/search/view';
import { hrefWith, type SearchParams } from '@ws/lib/search/params';
import { SORTS, sortLabel, type SortKey } from '@ws/lib/search/sort';
import { t } from '@/shared/i18n';

/** Each order is a link that changes ?sort=, so Back returns to the previous one. */
export function SortMenu({ current, params }: { current: SortKey; params: SearchParams }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="secondary" size="sm" aria-label={`${t('Sort')}: ${sortLabel(current)}`}>
          <ArrowLeftRightIcon />
          <span>{t('Sort')}<span className="max-md:hidden">: {sortLabel(current)}</span></span>
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} className="z-popover min-w-56 rounded-panel bg-popover p-stack-xs text-fg shadow-overlay">
          <DropdownMenu.RadioGroup value={current}>
            {SORTS.map(({ key, label }) => (
              <DropdownMenu.RadioItem key={key} value={key} asChild className="flex min-h-control-md cursor-pointer items-center justify-between gap-stack-md rounded-control px-stack-sm type-body-sm data-[highlighted]:bg-surface-strong">
                <Link to={hrefWith('/search', params, 'sort', key === 'best' ? null : key)}>
                  {label}
                  <DropdownMenu.ItemIndicator><CheckIcon aria-hidden className="size-icon-sm" /></DropdownMenu.ItemIndicator>
                </Link>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** A display preference, so it is remembered in a cookie rather than the URL. */
export function ViewToggle({ view, returnTo }: { view: ResultsView; returnTo: string }) {
  const choose = (next: string) => {
    if (!next) return;
    const form = new FormData();
    form.set('view', next);
    form.set('return', returnTo);
    void setView(form);
  };
  return (
    <ToggleGroup type="single" value={view} onValueChange={choose} aria-label={t('View')}>
      <ToggleGroupItem value="grid" aria-label={t('Grid view')}><GridIcon className="size-icon-sm" /></ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label={t('List view')}><MenuIcon className="size-icon-sm" /></ToggleGroupItem>
    </ToggleGroup>
  );
}

export function SaveSearchButton({ href, label }: { href: string; label: string }) {
  const saved = useSavedSearches().some((s) => s.href === href);
  const navigate = useNavigate();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-label={t('Save this search')}
      aria-pressed={saved}
      onClick={() => {
        const wanted = !saved;
        requireAuth(t('save searches'), () => {
          if (!wanted) {
            unsaveSearch(href);
            toast(t('Search removed from Saved'), { action: { label: t('Undo'), onClick: () => saveSearch(href, label) } });
          } else if (saveSearch(href, label) === 'full') {
            toast.warning(t('Saved searches are full ({max}). Remove one to save this.', { max: rules.saved.maxSearches }));
          } else {
            toast.success(t('Search saved'), { action: { label: t('View'), onClick: () => navigate('/saved?tab=searches') } });
          }
        });
      }}
    >
      <HeartIcon data-filled={saved} />
      <span className="max-md:hidden">{t('Save this search')}</span>
    </Button>
  );
}
