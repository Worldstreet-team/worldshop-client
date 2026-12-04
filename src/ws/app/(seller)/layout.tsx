import type { ReactNode } from "react";

/* The seller screens' main area. Shop settings and reviews still carry their old page
   styles inside it (LegacyPanel). */
export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="mx-auto w-full max-w-page flex-1 px-gutter py-card-sm">
      {children}
    </main>
  );
}
