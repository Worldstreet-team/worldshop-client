import { DropdownMenu } from 'radix-ui';
import { Link } from 'react-router-dom';
import { MoreVerticalIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface RowMenuItem {
  label: string;
  onSelect?: () => void;
  /** Renders the item as a link, so it can be opened in a new tab. */
  to?: string;
  /** For actions that remove access or undo something. */
  danger?: boolean;
  disabled?: boolean;
}

// worldstreet ships no dropdown menu
export function RowMenu({ items, label, disabled }: { items: RowMenuItem[]; label: string; disabled?: boolean }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label} disabled={disabled}>
          <MoreVerticalIcon aria-hidden />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={8}
          className="z-popover min-w-48 rounded-panel bg-popover p-1 text-fg shadow-overlay"
        >
          {items.map((item) => (
            <DropdownMenu.Item
              key={item.label}
              asChild={Boolean(item.to)}
              disabled={item.disabled}
              onSelect={item.onSelect}
              className={cn(
                'flex h-control-sm cursor-pointer items-center rounded-sm px-2 type-body-sm select-none data-[disabled]:opacity-disabled data-[highlighted]:bg-surface-strong',
                item.danger && 'text-error-text',
              )}
            >
              {item.to ? <Link to={item.to}>{item.label}</Link> : item.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
