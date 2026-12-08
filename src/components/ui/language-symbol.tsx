import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { FLAGS, type Region } from "@/components/ui/flags";
import { cn } from "@/lib/utils";

type Language = { name: string; nativeName: string; symbol: string; region: Region; rtl?: boolean };

const LANGUAGES = {
  en: { name: "English", nativeName: "English", symbol: "EN", region: "GB" },
  fr: { name: "French", nativeName: "Français", symbol: "FR", region: "FR" },
  es: { name: "Spanish", nativeName: "Español", symbol: "ES", region: "ES" },
  pt: { name: "Portuguese", nativeName: "Português", symbol: "PT", region: "PT" },
  de: { name: "German", nativeName: "Deutsch", symbol: "DE", region: "DE" },
  sw: { name: "Swahili", nativeName: "Kiswahili", symbol: "SW", region: "KE" },
  ha: { name: "Hausa", nativeName: "Hausa", symbol: "HA", region: "NG" },
  yo: { name: "Yoruba", nativeName: "Yorùbá", symbol: "YO", region: "NG" },
  ig: { name: "Igbo", nativeName: "Igbo", symbol: "IG", region: "NG" },
  am: { name: "Amharic", nativeName: "አማርኛ", symbol: "አ", region: "ET" },
  ar: { name: "Arabic", nativeName: "العربية", symbol: "ع", rtl: true, region: "SA" },
  hi: { name: "Hindi", nativeName: "हिन्दी", symbol: "अ", region: "IN" },
  zh: { name: "Chinese", nativeName: "中文", symbol: "中", region: "CN" },
  ja: { name: "Japanese", nativeName: "日本語", symbol: "あ", region: "JP" },
  ko: { name: "Korean", nativeName: "한국어", symbol: "한", region: "KR" },
  ru: { name: "Russian", nativeName: "Русский", symbol: "Я", region: "RU" },
} satisfies Record<string, Language>;

type LanguageCode = keyof typeof LANGUAGES;

const languageSymbolVariants = cva(
  "inline-grid shrink-0 place-items-center overflow-hidden bg-surface-hover text-fg select-none",
  {
    variants: {
      variant: {
        flag: "rounded-full",
        script: "rounded-control",
      },
      size: {
        sm: "size-control-sm type-label-sm",
        default: "size-control-md type-label",
        lg: "size-control-lg type-heading-4",
      },
    },
    defaultVariants: { variant: "flag", size: "default" },
  },
);

function LanguageSymbol({
  code,
  region,
  variant = "flag",
  size,
  className,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof languageSymbolVariants> & { code: LanguageCode; region?: Region }) {
  const language = LANGUAGES[code];
  const Flag = FLAGS[region ?? (language.region as Region)];

  return (
    <span
      data-slot="language-symbol"
      role="img"
      aria-label={language.name}
      className={cn(languageSymbolVariants({ variant, size }), className)}
      {...props}
    >
      {variant === "script" ? (
        <span aria-hidden lang={code}>
          {language.symbol}
        </span>
      ) : (
        <Flag aria-hidden preserveAspectRatio="xMidYMid slice" className="size-full" />
      )}
    </span>
  );
}

export { LANGUAGES, LanguageSymbol, languageSymbolVariants, type LanguageCode };
