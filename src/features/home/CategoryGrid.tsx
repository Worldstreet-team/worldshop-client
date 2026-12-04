import { Link } from 'react-router-dom';
import { rules } from '@ws/config/marketplace-rules';
import { formatCount } from '@ws/lib/format';
import type { CategoryTile } from '@ws/lib/home';
import { radiusParam, type Radius } from '@ws/lib/search/radius';
import { categoryIcon } from '@/features/shell/categoryIcons';
import { SectionHead } from './SectionHead';

/* The count is exactly what the category's search shows near the buyer; with nothing
   nearby it says "nationwide" and opens the nationwide results, so the number here is
   always the number on the next page. */

function countLabel({ count, scope }: CategoryTile, radius: Radius) {
  if (count === 0) return 'None listed yet';
  return scope === 'radius' && radius !== null ? `${formatCount(count)} nearby` : `${formatCount(count)} nationwide`;
}

function tileHref({ category, scope }: CategoryTile, radius: Radius) {
  const r = scope === 'nationwide' ? null : radius;
  return r === rules.location.defaultRadiusKm ? `/search?cat=${category.id}` : `/search?cat=${category.id}&radius=${radiusParam(r)}`;
}

export function CategoryGrid({ tiles, radius }: { tiles: readonly CategoryTile[]; radius: Radius }) {
  return (
    <section aria-labelledby="home-categories" className="flex flex-col gap-stack-md">
      <SectionHead id="home-categories" title="Shop by category" />
      <ul className="grid grid-cols-3 gap-x-stack-grid gap-y-stack-lg sm:grid-cols-4 lg:grid-cols-6">
        {tiles.map((tile) => {
          const Icon = categoryIcon(tile.category.id);
          return (
            <li key={tile.category.id}>
              <Link to={tileHref(tile, radius)} className="group flex flex-col items-center gap-stack-xs rounded-panel text-center">
                <span aria-hidden className="grid size-16 place-items-center rounded-pill bg-surface-hover transition-colors group-hover:bg-surface-strong motion-reduce:transition-none">
                  <Icon className="size-icon-lg" />
                </span>
                <span className="type-label">{tile.category.name}</span>
                <span className="type-caption text-fg-muted">{countLabel(tile, radius)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
