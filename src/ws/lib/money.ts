import { rules } from "@ws/config/marketplace-rules";
import { currency, locale, nairaRate } from "@/shared/i18n";

declare const koboBrand: unique symbol;
export type Kobo = number & { readonly [koboBrand]: true };

const PER_NAIRA = rules.money.minorPerMajor;

export function assertKobo(value: number): asserts value is Kobo {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Expected integer kobo, got ${value}`);
  }
}

export function kobo(value: number): Kobo {
  assertKobo(value);
  return value;
}

function roundHalfAway(value: number) {
  return Math.sign(value) * Math.round(Math.abs(value)) + 0;
}

export function toMinor(naira: number): Kobo {
  if (!Number.isFinite(naira)) throw new RangeError(`Expected a finite naira amount, got ${naira}`);
  const text = String(naira);
  const shifted = text.includes("e") ? naira * PER_NAIRA : Number(`${text}e2`);
  return kobo(roundHalfAway(shifted));
}

export function toMajor(minor: Kobo): number {
  return minor / PER_NAIRA;
}

export function sumMinor(...amounts: Kobo[]): Kobo {
  return kobo(amounts.reduce<number>((total, amount) => total + amount, 0));
}

export function percentOf(minor: Kobo, percent: number): Kobo {
  return kobo(roundHalfAway((minor * percent) / 100));
}

export function discountPercent(price: Kobo, was: Kobo | undefined): number | null {
  if (was === undefined || was <= 0 || price >= was) return null;
  const percent = Math.floor(((was - price) * 100) / was);
  return percent > 0 ? percent : null;
}

type FormatOptions = {
  kobo?: "auto" | "always" | "never";
  signed?: boolean;
};

const MINUS = "−";
const grouped = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

export function formatCurrency(minor: Kobo, { kobo: koboMode = "auto", signed = false }: FormatOptions = {}): string {
  assertKobo(minor);
  const negative = minor < 0;
  const abs = Math.abs(minor);

  let naira = Math.floor(abs / PER_NAIRA);
  let fraction = abs % PER_NAIRA;
  if (koboMode === "never") {
    if (fraction * 2 >= PER_NAIRA) naira += 1;
    fraction = 0;
  }
  const showFraction = koboMode === "always" || (koboMode === "auto" && fraction > 0);
  const body = `₦${grouped.format(naira)}${showFraction ? `.${String(fraction).padStart(2, "0")}` : ""}`;

  if (negative && (naira > 0 || fraction > 0)) return `${MINUS}${body}`;
  if (signed && minor > 0) return `+${body}`;
  return body;
}

export function formatPrice(minor: Kobo, options: FormatOptions = {}): string {
  if (nairaRate === null) return formatCurrency(minor, options);
  const amount = (minor / PER_NAIRA) * nairaRate;
  const body = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: Math.abs(amount) >= 100 ? 0 : 2,
    minimumFractionDigits: 0,
    signDisplay: options.signed ? "exceptZero" : "auto",
  }).format(amount);
  return `≈ ${body}`;
}
