export const RECENT_COOKIE = "ws-recent";
const ID = /^[\w-]{1,40}$/;

export const encodeRecent = (ids: readonly string[]) => ids.join(".");
export const decodeRecent = (value: string | undefined) => (value ?? "").split(".").filter((id) => ID.test(id));
