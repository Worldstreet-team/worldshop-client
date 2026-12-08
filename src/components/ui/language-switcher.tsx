"use client";

import * as React from "react";
import { t } from "@/shared/i18n";
import { LanguagesIcon } from "@worldstreet/icons";
import type { Region } from "@/components/ui/flags";
import { LANGUAGES, LanguageSymbol, type LanguageCode } from "@/components/ui/language-symbol";
import { PreferenceSwitcher, TextGlyph, type PreferenceSwitcherProps } from "@/components/ui/preference-switcher";

type LanguageSwitcherProps = Pick<PreferenceSwitcherProps, "trigger" | "align" | "experience" | "disabled" | "className"> & {
  value?: LanguageCode;
  defaultValue?: LanguageCode;
  onValueChange?: (code: LanguageCode) => void;
  languages?: LanguageCode[];
  regions?: Partial<Record<LanguageCode, Region>>;
};

function LanguageSwitcher({
  value,
  defaultValue = "en",
  onValueChange,
  languages = Object.keys(LANGUAGES) as LanguageCode[],
  regions,
  ...props
}: LanguageSwitcherProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const current = value ?? own;

  return (
    <PreferenceSwitcher
      title={t("Language")}
      searchLabel={t("Search languages")}
      value={current}
      triggerText={LANGUAGES[current].nativeName}
      glyph={<LanguagesIcon aria-hidden />}
      shortGlyph={<TextGlyph lang={current}>{LANGUAGES[current].symbol}</TextGlyph>}
      options={languages.map((code) => ({
        value: code,
        label: LANGUAGES[code].nativeName,
        description: LANGUAGES[code].name,
        lang: code,
        keywords: code,
        mark: <LanguageSymbol code={code} region={regions?.[code]} size="sm" aria-hidden />,
      }))}
      onSelect={(next) => {
        if (next === current) return;
        setOwn(next as LanguageCode);
        onValueChange?.(next as LanguageCode);
      }}
      {...props}
    />
  );
}

export { LanguageSwitcher, type LanguageSwitcherProps };
