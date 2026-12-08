"use client";

import * as React from "react";
import { t } from "@/shared/i18n";
import { CoinsIcon } from "@worldstreet/icons";
import { CURRENCIES, CurrencySymbol, type CurrencyCode } from "@/components/ui/currency-symbol";
import { PreferenceSwitcher, TextGlyph, type PreferenceSwitcherProps } from "@/components/ui/preference-switcher";

type CurrencySwitcherProps = Pick<
  PreferenceSwitcherProps,
  "note" | "trigger" | "align" | "experience" | "disabled" | "className"
> & {
  value?: CurrencyCode;
  defaultValue?: CurrencyCode;
  onValueChange?: (code: CurrencyCode) => void;
  currencies?: CurrencyCode[];
};

function CurrencySwitcher({
  value,
  defaultValue = "NGN",
  onValueChange,
  currencies = Object.keys(CURRENCIES) as CurrencyCode[],
  ...props
}: CurrencySwitcherProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const current = value ?? own;
  const sign = <TextGlyph>{CURRENCIES[current].symbol}</TextGlyph>;

  return (
    <PreferenceSwitcher
      title={t("Currency")}
      searchLabel={t("Search currencies")}
      value={current}
      triggerText={current}
      // a long sign like CHF would repeat the code beside it
      glyph={CURRENCIES[current].symbol.length > 2 ? <CoinsIcon aria-hidden /> : sign}
      shortGlyph={sign}
      options={currencies.map((code) => ({
        value: code,
        label: code,
        description: `${CURRENCIES[code].name} · ${CURRENCIES[code].symbol}`,
        mark: <CurrencySymbol code={code} size="sm" aria-hidden />,
      }))}
      onSelect={(next) => {
        if (next === current) return;
        setOwn(next as CurrencyCode);
        onValueChange?.(next as CurrencyCode);
      }}
      {...props}
    />
  );
}

export { CurrencySwitcher, type CurrencySwitcherProps };
