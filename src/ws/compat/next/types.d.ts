declare module "next" {
  export type Metadata = {
    title?: string | { default?: string; template?: string; absolute?: string } | null;
    description?: string | null;
    robots?: unknown;
    alternates?: unknown;
    openGraph?: unknown;
    twitter?: unknown;
    metadataBase?: URL;
    [key: string]: unknown;
  };
  export type Viewport = Record<string, unknown>;
}
