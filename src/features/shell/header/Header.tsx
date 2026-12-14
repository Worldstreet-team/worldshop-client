import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PlatformSwitcher } from '@/platform-nav/nav/platform-switcher';
import type { NavCategory } from '@ws/features/shell/categories';
import { useSpaLinks } from '../useSpaLinks';
import { AnnouncementBar } from './AnnouncementBar';
import { HeaderIcons } from './HeaderIcons';
import { CurrencyControl } from './LocaleControls';
import { LocationSelector } from './LocationSelector';
import { MobileDrawer } from './MobileDrawer';
import { NavMenu, SellButton } from './NavMenu';
import { SearchBar } from './SearchBar';
import { useCompactHeader } from './useCompactHeader';

type Props = {
  categories: readonly NavCategory[];
  trending: readonly string[];
};

export function Header({ categories, trending }: Props) {
  const { pathname } = useLocation();
  const onLinkClick = useSpaLinks();
  const bar = useRef<HTMLElement>(null);
  const { sentinel, compact } = useCompactHeader();
  const fullScreen = ['/inbox', '/offers'].some((p) => pathname.startsWith(p));
  const [reserved, setReserved] = useState<{ width: number; height: number; fullScreen: boolean }>();

  useEffect(() => {
    const el = bar.current!;
    const size = new ResizeObserver(() => {
      const height = el.offsetHeight;
      const width = window.innerWidth;
      document.documentElement.style.setProperty('--shop-header-h', `${height}px`);
      setReserved((was) => {
        const folded = el.dataset.compact === 'true';
        const stale = was && (was.width !== width || was.fullScreen !== fullScreen);
        if (stale) return folded ? undefined : { width, height, fullScreen };
        if (folded) return was;
        return was && was.height >= height ? was : { width, height, fullScreen };
      });
    });
    size.observe(el);
    return () => size.disconnect();
  }, [fullScreen]);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16" />
      {!fullScreen && <AnnouncementBar />}
      <div data-slot="shop-header-space" className="pointer-events-none sticky top-0 z-header" style={{ height: reserved?.fullScreen === fullScreen ? reserved.height : undefined }}>
        <header
          ref={bar}
          data-slot="shop-header"
          data-tone="ink"
          data-compact={compact}
          className="pointer-events-auto"
          onClick={onLinkClick}
        >
          <div data-header-row="top" className="mx-auto flex max-w-page flex-wrap items-center gap-x-stack-xs gap-y-stack-xs px-gutter md:flex-nowrap md:gap-x-stack-sm lg:gap-x-stack-md">
            <MobileDrawer categories={categories} className="md:hidden" />
            <PlatformSwitcher variant="bar" current="shop" name="WorldStore" homeHref="/" className="max-[379px]:[&_.wsn-trigger-text]:hidden" />
            <LocationSelector className="max-md:hidden" />
            <div className="order-last w-full md:order-none md:flex-1">
              <SearchBar trending={trending} />
            </div>
            <div className="ms-auto flex items-center gap-stack-xs">
              <span data-compact-only="">
                <SellButton compact />
              </span>
              <CurrencyControl className="max-lg:hidden" />
              <HeaderIcons />
            </div>
          </div>

          {!fullScreen && (
            <div data-header-fold="" className="md:hidden">
              <div>
                <div className="px-gutter pb-stack-xs">
                  <LocationSelector variant="chip" className="-ms-1" />
                </div>
              </div>
            </div>
          )}

          {!fullScreen && (
            <div data-header-fold="" className="max-md:hidden">
              <div data-header-row="nav">
                <NavMenu categories={categories} />
              </div>
            </div>
          )}
        </header>
      </div>
    </>
  );
}
