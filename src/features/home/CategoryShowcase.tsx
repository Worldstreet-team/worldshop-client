import { Link } from 'react-router-dom';
import { t } from '@/shared/i18n';
import { SectionHead } from './SectionHead';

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
      <SectionHead id="home-tech" title={t('Tech within reach')} />
      {/* every section shows: three to a row on phones, all seven in one from lg */}
      <ul className="grid grid-cols-3 gap-stack-grid md:grid-cols-4 lg:grid-cols-7">
        {TILES.map((tile) => (
          <li key={tile.image} className="min-w-0">
            <Link to={`/search?q=${encodeURIComponent(tile.query)}`} className="group flex flex-col gap-stack-sm rounded-card">
              <span className="block aspect-square overflow-hidden rounded-card bg-surface-default">
                {/* the photos are on white; multiplying drops it into the tile's own colour */}
                <img
                  src={`/categories/${tile.image}.webp`}
                  alt=""
                  loading="lazy"
                  className="size-full object-contain p-2 mix-blend-multiply transition-transform duration-slow group-hover:scale-105 motion-reduce:transition-none md:p-3"
                />
              </span>
              <span className="type-body-sm md:type-body">{tile.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
