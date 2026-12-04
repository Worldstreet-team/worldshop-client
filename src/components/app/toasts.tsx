import { useEffect } from 'react';
import { Toaster, toast } from '@/components/ui/toast';
import { useUIStore } from '@/shared/store/uiStore';

/** Shows what the app adds to the toast store with the worldstreet toast. */
export function Toasts() {
  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);

  useEffect(() => {
    for (const t of toasts) {
      toast[t.type](t.message, { id: t.id, description: t.description, duration: t.duration ?? 5000 });
      removeToast(t.id);
    }
  }, [toasts, removeToast]);

  return <Toaster />;
}
