import { Link } from 'react-router-dom';
import { t } from '@/shared/i18n';

/* The electronics sections, picture first. Search matches `query` against a listing's
   section name, so it stays in the catalogue's English whatever the label says. */
const TILES = [
  { image: 'phones', label: t('Phones & tablets'), query: 'Phones & tablets' },
  { image: 'laptops', label: t('Laptops'), query: 'Laptops' },
  { image: 'audio', label: t('Audio & headphones'), query: 'Audio & headphones' },
  { image: 'cameras', label: t('Cameras'), query: 'Cameras' },
  { image: 'wearables', label: t('Wearables'), query: 'Wearables' },
  { image: 'gaming', label: t('Gaming'), query: 'Gaming' },
  { image: 'tvs', label: t('TVs & projectors'), query: 'TVs & projectors' },
];

export function CategoryShowcase() {
  return (
    <section aria-labelledby="home-tech" className="flex flex-col gap-stack-md">
      <h2 id="home-tech" className="type-section">{t('Tech within reach')}</h2>
      {/* a swipeable row on phones, a grid once the tiles stay readable */}
      <ul className="flex snap-x gap-stack-grid overflow-x-auto md:grid md:grid-cols-4 md:overflow-visible lg:grid-cols-7">
        {TILES.map((tile) => (
          <li key={tile.image} className="w-36 shrink-0 snap-start md:w-auto">
            <Link to={`/search?q=${encodeURIComponent(tile.query)}`} className="group flex flex-col gap-stack-sm rounded-card">
              <span className="block aspect-square overflow-hidden rounded-card bg-surface-default">
                {/* the photos are on white; multiplying drops it into the tile's own colour */}
                <img
                  src={`/categories/${tile.image}.webp`}
                  alt=""
                  loading="lazy"
                  className="size-full object-contain p-3 mix-blend-multiply transition-transform duration-slow group-hover:scale-105 motion-reduce:transition-none"
                />
              </span>
              <span className="type-body">{tile.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
