type WsParamsOf<R extends string> = R extends `${string}[[...${infer K}]]${infer Rest}`
  ? { [P in K]?: string[] } & WsParamsOf<Rest>
  : R extends `${string}[...${infer K}]${infer Rest}`
    ? { [P in K]: string[] } & WsParamsOf<Rest>
    : R extends `${string}[${infer K}]${infer Rest}`
      ? { [P in K]: string } & WsParamsOf<Rest>
      : unknown;

declare global {
  type PageProps<Route extends string = string> = {
    params: Promise<WsParamsOf<Route>>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
  };
  type LayoutProps<Route extends string = string> = {
    children: import("react").ReactNode;
    params: Promise<WsParamsOf<Route>>;
  };
}

export {};
