import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { COIN_LOGOS } from "@/components/ui/coin-logos";
import { FLAGS, type Region } from "@/components/ui/flags";
import { cn } from "@/lib/utils";

type Currency = { name: string; symbol: string; region?: Region };

const CURRENCIES = {
  NGN: { name: "Nigerian naira", symbol: "₦", region: "NG" },
  USD: { name: "US dollar", symbol: "$", region: "US" },
  EUR: { name: "Euro", symbol: "€", region: "EU" },
  GBP: { name: "British pound", symbol: "£", region: "GB" },
  GHS: { name: "Ghanaian cedi", symbol: "₵", region: "GH" },
  KES: { name: "Kenyan shilling", symbol: "KSh", region: "KE" },
  ZAR: { name: "South African rand", symbol: "R", region: "ZA" },
  XOF: { name: "West African CFA franc", symbol: "CFA" },
  XAF: { name: "Central African CFA franc", symbol: "FCFA" },
  EGP: { name: "Egyptian pound", symbol: "E£", region: "EG" },
  JPY: { name: "Japanese yen", symbol: "¥", region: "JP" },
  CNY: { name: "Chinese yuan", symbol: "¥", region: "CN" },
  INR: { name: "Indian rupee", symbol: "₹", region: "IN" },
  CHF: { name: "Swiss franc", symbol: "CHF", region: "CH" },
  CAD: { name: "Canadian dollar", symbol: "C$", region: "CA" },
  AUD: { name: "Australian dollar", symbol: "A$", region: "AU" },
  AED: { name: "UAE dirham", symbol: "AED", region: "AE" },
  BRL: { name: "Brazilian real", symbol: "R$", region: "BR" },
  BTC: { name: "Bitcoin", symbol: "₿" },
  ETH: { name: "Ethereum", symbol: "Ξ" },
  USDT: { name: "Tether", symbol: "₮" },
  USDC: { name: "USD Coin", symbol: "USDC" },
  SOL: { name: "Solana", symbol: "SOL" },
  LTC: { name: "Litecoin", symbol: "Ł" },
  DOGE: { name: "Dogecoin", symbol: "Ð" },
} satisfies Record<string, Currency>;

type CurrencyCode = keyof typeof CURRENCIES;

const currencySymbolVariants = cva(
  "inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-surface-hover text-fg select-none",
  {
    variants: {
      size: {
        sm: "size-control-sm type-label-sm",
        default: "size-control-md type-label-sm",
        lg: "size-control-lg type-label",
      },
    },
    defaultVariants: { size: "default" },
  },
);

function CurrencySymbol({
  code,
  variant = "mark",
  size,
  className,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof currencySymbolVariants> & { code: CurrencyCode; variant?: "mark" | "sign" }) {
  const { name, symbol, region }: Currency = CURRENCIES[code];
  const coin = code in COIN_LOGOS ? COIN_LOGOS[code as keyof typeof COIN_LOGOS] : null;
  const Flag = region ? FLAGS[region] : null;

  let content = <span aria-hidden>{symbol}</span>;
  if (variant === "mark" && coin) {
    content = (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden className="size-full">
        {coin}
      </svg>
    );
  } else if (variant === "mark" && Flag) {
    content = (
      <Flag aria-hidden preserveAspectRatio="xMidYMid slice" className="size-full" />
    );
  }

  return (
    <span
      data-slot="currency-symbol"
      role="img"
      aria-label={name}
      className={cn(currencySymbolVariants({ size }), className)}
      {...props}
    >
      {content}
    </span>
  );
}

export { CURRENCIES, CurrencySymbol, currencySymbolVariants, type CurrencyCode };
