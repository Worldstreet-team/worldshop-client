import { Link } from 'react-router-dom';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cookies } from '../content/cookies';
import { privacy } from '../content/privacy';
import { safety } from '../content/safety';
import { terms } from '../content/terms';
import type { LegalBlock } from '../content/types';

const DOCS = { terms, privacy, cookies, safety };

const LINK = 'text-brand-text hover:underline';

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === 'string') return <p className="text-fg-secondary">{block}</p>;
  if ('list' in block) {
    return (
      <ul className="flex list-disc flex-col gap-stack-xs ps-5 text-fg-secondary">
        {block.list.map((item) => <li key={item}>{item}</li>)}
      </ul>
    );
  }
  return (
    <dl className="flex flex-col gap-stack-sm">
      {block.terms.map(([term, detail]) => (
        <div key={term} className="grid gap-1 sm:grid-cols-3 sm:gap-stack-md">
          <dt className="type-label break-words">{term}</dt>
          <dd className="text-fg-secondary sm:col-span-2">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Legal({ doc }: { doc: keyof typeof DOCS }) {
  const { title, intro, updated, sections } = DOCS[doc];
  usePageTitle(title);
  const numbered = sections.length > 6;

  return (
    <article className="mx-auto flex w-full max-w-2xl flex-col gap-stack-xl">
      <header className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-1">{title}</h1>
        <p className="text-fg-secondary">{intro}</p>
        {updated && <p className="type-body-sm text-fg-muted">Last updated {updated}</p>}
      </header>
      {numbered && (
        <nav aria-label="On this page" className="flex flex-col gap-stack-sm">
          <h2 className="type-label">On this page</h2>
          <ol className="list-decimal ps-5 type-body-sm sm:columns-2 sm:gap-x-stack-lg">
            {sections.map((s, i) => <li key={s.heading} className="break-inside-avoid pb-1"><a href={`#section-${i + 1}`} className={LINK}>{s.heading}</a></li>)}
          </ol>
        </nav>
      )}
      {sections.map((s, i) => (
        <section key={s.heading} id={`section-${i + 1}`} className="flex scroll-mt-(--shop-header-h) flex-col gap-stack-sm">
          <h2 className="type-heading-3">{numbered ? `${i + 1}. ${s.heading}` : s.heading}</h2>
          {s.body.map((block, j) => <Block key={j} block={block} />)}
          {s.links && (
            <p className="flex flex-wrap gap-x-stack-md gap-y-1 type-body-sm">
              {s.links.map((l) => <Link key={l.to} to={l.to} className={LINK}>{l.label}</Link>)}
            </p>
          )}
        </section>
      ))}
      <footer>
        <p className="type-body-sm text-fg-muted">
          Questions? Reach the team from your{' '}
          <a href="https://dashboard.worldstreetgold.com" target="_blank" rel="noopener noreferrer" className={LINK}>WorldStreet dashboard</a>, or head back to the{' '}
          <Link to="/search" className={LINK}>marketplace</Link>.
        </p>
      </footer>
    </article>
  );
}
