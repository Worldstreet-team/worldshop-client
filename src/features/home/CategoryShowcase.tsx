import { CategoriesIcon, GridIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { categoryIcon } from '@/features/shell/categoryIcons';
import { sectionImage } from '@/features/shell/sectionArt';
import { cn } from '@/lib/utils';
import { t, tn } from '@/shared/i18n';
import { rules } from '@ws/config/marketplace-rules';
import type { CategoryTile } from '@ws/lib/home';
import { HomeSection, SectionMessage } from './HomeSection';

const GRID = 'grid grid-cols-4 gap-x-stack-sm gap-y-stack-md md:grid-cols-5 md:gap-stack-grid lg:grid-cols-9';
const TILE = 'group flex flex-col gap-stack-xs rounded-card md:gap-stack-sm';
const NAME = 'type-label-sm text-fg md:type-label';
const PHONE_COLUMNS = 4;
const PHONE_ROWS = 4;
const FRAME = 'grid aspect-square place-items-center overflow-hidden rounded-card';

type Props = { status: 'pending' | 'error' | 'success'; tiles: readonly CategoryTile[] };

export function CategoryShowcase({ status, tiles }: Props) {
  const wide = rules.home.categoriesShown;
  const fits = Math.min(tiles.length, PHONE_COLUMNS * PHONE_ROWS - 1);
  const narrow = Math.max(Math.min(fits, PHONE_COLUMNS - 1), fits - ((fits + 1) % PHONE_COLUMNS));
  const shown = tiles.slice(0, Math.max(wide, narrow));
  return (
    <HomeSection
      id="categories"
      icon={<CategoriesIcon />}
      title={t('Explore by categories')}
      seeAll={{ href: '/categories', srLabel: t('categories') }}
    >
      {status === 'pending' && (
        <div role="status" aria-label={t('Loading categories')} className={GRID}>
          {Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className={cn('aspect-square h-auto rounded-card', i === 8 && 'max-md:hidden')} />)}
        </div>
      )}
      {status !== 'pending' && shown.length === 0 && (
        <SectionMessage icon={<CategoriesIcon />} title={t('Categories are on their way')}>
          {t('Nothing is listed yet. Check back soon, or be the first to sell.')}
        </SectionMessage>
      )}
      {status !== 'pending' && shown.length > 0 && (
        <ul className={GRID}>
          {shown.map(({ category, listings }, i) => {
            const image = sectionImage(category.id, category.image);
            const Icon = categoryIcon(category.id);
            return (
              <li key={category.id} className={cn('min-w-0', i >= wide && 'md:hidden', i >= narrow && 'max-md:hidden')}>
                <Link to={`/search?cat=${category.id}`} className={TILE}>
                  <span className={FRAME}>
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="size-full object-contain p-1 mix-blend-multiply transition-transform duration-slow group-hover:scale-110 motion-reduce:transition-none md:p-3"
                      />
                    ) : (
                      <Icon aria-hidden className="size-icon-xl text-fg-muted" />
                    )}
                  </span>
                  <span className="flex flex-col text-center">
                    <span className={NAME}>{category.name}</span>
                    {listings > 0 && <span className="type-caption text-fg-muted">{tn(listings, '{n} listing', '{n} listings')}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
          <li className="min-w-0">
            <Link to="/categories" className={TILE}>
              <span className={FRAME}>
                <GridIcon aria-hidden className="size-icon-xl icon-gold transition-transform duration-slow group-hover:scale-110 motion-reduce:transition-none" />
              </span>
              <span className={cn('text-center', NAME)}>{t('More categories')}</span>
            </Link>
          </li>
        </ul>
      )}
    </HomeSection>
  );
}
