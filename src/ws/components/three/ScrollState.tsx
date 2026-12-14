"use client";

import { useEffect } from "react";

export const SCROLLING_EVENT = "ws:scrolling";
const QUIET_MS = 180;

export function isScrolling() {
  return document.documentElement.dataset.scrolling === "true";
}

export function ScrollState() {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const set = (on: boolean) => {
      if (isScrolling() === on) return;
      if (on) root.dataset.scrolling = "true";
      else delete root.dataset.scrolling;
      window.dispatchEvent(new Event(SCROLLING_EVENT));
    };
    const end = () => {
      clearTimeout(timer);
      set(false);
    };
    const onScroll = () => {
      set(true);
      clearTimeout(timer);
      timer = window.setTimeout(end, QUIET_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      end();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}
