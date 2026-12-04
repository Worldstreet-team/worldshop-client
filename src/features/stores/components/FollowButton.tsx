import { Button } from '@/components/ui/button';
import { useFollowing } from '@/features/stores/followedStores';

// following is kept in this browser only, the API has no endpoint
export function FollowButton({ storeId, storeName, className }: { storeId: string; storeName: string; className?: string }) {
  const { following, toggle } = useFollowing(storeId);
  return (
    <Button type="button" variant="secondary" className={className} aria-pressed={following} aria-label={`Follow ${storeName}`} onClick={toggle}>
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
