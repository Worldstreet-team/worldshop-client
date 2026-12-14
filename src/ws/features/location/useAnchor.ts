import { useLocation } from "react-router-dom";
import { IP_FALLBACK_AREA, findArea, type Anchor } from "@ws/lib/areas";
import { AREA_COOKIE } from "./cookie";

function readCookie(name: string) {
  const entry = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined;
}

export function useAnchor(): { anchor: Anchor; inferred: boolean } {
  useLocation();
  const chosen = findArea(readCookie(AREA_COOKIE));
  return chosen ? { anchor: chosen, inferred: false } : { anchor: findArea(IP_FALLBACK_AREA)!, inferred: true };
}
