export type LegalBlock = string | { list: string[] } | { terms: [term: string, detail: string][] };

export type LegalLink = { label: string; to: string };

export type LegalSection = { heading: string; body: LegalBlock[]; links?: LegalLink[] };

export type LegalDoc = { title: string; intro: string; updated?: string; sections: LegalSection[] };

export const LEGAL_UPDATED = '15 December 2026';
