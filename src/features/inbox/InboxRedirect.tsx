import { Navigate, useSearchParams } from 'react-router-dom';

/** The old inbox addresses, keeping the thread a ?conversation= link asked for. */
export default function InboxRedirect({ seller = false }: { seller?: boolean }) {
  const [params] = useSearchParams();
  const id = params.get('conversation');
  return <Navigate to={`/inbox${id ? `/${encodeURIComponent(id)}` : ''}${seller ? '?as=seller' : ''}`} replace />;
}
