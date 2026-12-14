export type ResultsView = "grid" | "list";
export const VIEW_COOKIE = "ws-view";

export function parseView(value: string | undefined): ResultsView {
  return value === "list" ? "list" : "grid";
}
