import { cookies } from "next/headers";
import { HIDDEN_COOKIE, decodeHidden } from "./cookie";

export async function getHidden() {
  const h = decodeHidden((await cookies()).get(HIDDEN_COOKIE)?.value);
  return { listings: new Set(h.listings), sellers: new Set(h.sellers) };
}
