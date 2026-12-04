import type { ComponentProps } from 'react';
import { Eye as EyeIcon, EyeOff as EyeOffIcon } from 'reicon-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// @worldstreet/password-input keeps its own visibility and has no invalid state;
// these forms show both fields from one button and need the field to read as invalid
export function PasswordField({ visible, onToggle, ...props }: Omit<ComponentProps<'input'>, 'type'> & {
  visible: boolean;
  /** Leave out for a field that follows another field's button. */
  onToggle?: () => void;
}) {
  return (
    <div className="relative">
      <Input type={visible ? 'text' : 'password'} className={onToggle ? 'pr-12' : undefined} {...props} />
      {onToggle && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-1/2 right-1 -translate-y-1/2"
          onClick={onToggle}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
        </Button>
      )}
    </div>
  );
}
