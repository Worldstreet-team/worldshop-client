import type { ReactNode } from "react";
import { SellerShell } from "@/features/seller-hub/SellerShell";

export default function VendorLayout({ children }: { children: ReactNode }) {
  return <SellerShell>{children}</SellerShell>;
}
