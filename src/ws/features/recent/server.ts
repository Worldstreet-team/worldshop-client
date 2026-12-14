import { cookies } from "next/headers";
import { RECENT_COOKIE, decodeRecent } from "./cookie";

export async function getRecentlyViewed() {
  return decodeRecent((await cookies()).get(RECENT_COOKIE)?.value);
}
