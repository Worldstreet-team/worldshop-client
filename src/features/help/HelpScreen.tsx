import { Link } from 'react-router-dom';
import { InfoIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';

export function HelpPlaceholder({ title }: { title: string }) {
  return (
    <EmptyState level="h1" icon={<InfoIcon />} title={title} action={<Button asChild variant="secondary"><Link to="/">Back to shopping</Link></Button>}>
      This help page is being written.
    </EmptyState>
  );
}
