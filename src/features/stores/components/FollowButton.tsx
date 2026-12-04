import { Button } from '@/components/ui/button';
import { useFollowing } from '@/features/stores/followedStores';

// not mounted on any screen yet: following is kept in this browser only, the API has no endpoint
export function FollowButton({ storeId, storeName }: { storeId: string; storeName: string }) {
  const { following, toggle } = useFollowing(storeId);
  return (
    <Button type="button" variant="secondary" aria-pressed={following} aria-label={`Follow ${storeName}`} onClick={toggle}>
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
