import { Navigate, useSearchParams } from 'react-router-dom';

export default function InboxRedirect({ seller = false }: { seller?: boolean }) {
  const [params] = useSearchParams();
  const id = params.get('conversation');
  return <Navigate to={`/inbox${id ? `/${encodeURIComponent(id)}` : ''}${seller ? '?as=seller' : ''}`} replace />;
}
