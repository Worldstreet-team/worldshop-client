import type { ReactNode } from "react";
import { toast as show } from "@/components/ui/toast";
import { navigateFromOutside } from "@ws/compat/runtime";

/* The old screens' toast() call, shown with the design system's toast so there is one
   stack. New code imports from @/components/ui/toast. */

type Tone = "gain" | "loss" | "warning";
type Action = { label: string; href: string } | { label: string; onClick: () => void };
export type ToastInput = { message: ReactNode; tone?: Tone; action?: Action; duration?: number };

const KIND = { gain: "success", loss: "error", warning: "warning" } as const;

export function toast({ message, tone, action, duration }: ToastInput) {
  const options = {
    duration,
    action: action && {
      label: action.label,
      onClick: "href" in action ? () => navigateFromOutside(action.href) : action.onClick,
    },
  };
  return tone ? show[KIND[tone]](message, options) : show(message, options);
}

export function dismissToast(id: string | number) {
  show.dismiss(id);
}
