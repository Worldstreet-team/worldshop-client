import { headers } from "next/headers";

export async function siteOrigin(): Promise<string> {
  const configured = import.meta.env.VITE_SITE_URL as string | undefined;
  if (configured) return new URL(configured).origin;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export function requestTime(): number {
  return Date.now();
}
