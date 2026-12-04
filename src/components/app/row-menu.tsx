import { DropdownMenu } from 'radix-ui';
import { MoreVCircle as MoreIcon } from 'reicon-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface RowMenuItem {
  label: string;
  onSelect: () => void;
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
          <MoreIcon aria-hidden />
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
              disabled={item.disabled}
              onSelect={item.onSelect}
              className={cn(
                'flex h-control-sm cursor-pointer items-center rounded-sm px-2 type-body-sm select-none data-[disabled]:opacity-disabled data-[highlighted]:bg-surface-strong',
                item.danger && 'text-error-text',
              )}
            >
              {item.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
