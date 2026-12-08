"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";

function CodeButton({
  code,
  variant = "inverse",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children"> & { code: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");

  React.useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <Button type="button" data-slot="code-button" variant={variant} onClick={copy} aria-label={`Copy code ${code}`} {...props}>
        {state === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        <span className="tabular-nums select-text">
          {state === "copied" ? "Copied" : state === "failed" ? `Type ${code} at checkout` : `Code: ${code}`}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Code copied" : state === "failed" ? `Could not copy. The code is ${code}` : ""}
      </span>
    </>
  );
}

export { CodeButton };
