import { Link } from 'react-router-dom';

export function Logo() {
  return (
    <Link to="/" aria-label="WorldStore home" className="flex shrink-0 items-center gap-stack-xs rounded-xs">
      <img src="/worldstore-mark.svg" alt="" width={32} height={32} className="rounded-sm ring-2 ring-canvas" />
      <span aria-hidden className="type-heading-4 max-sm:sr-only">WorldStore</span>
    </Link>
  );
}
