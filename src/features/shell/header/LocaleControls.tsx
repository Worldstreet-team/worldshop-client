import { CurrencySwitcher } from '@/components/ui/currency-switcher';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import type { TriggerStyle } from '@/components/ui/preference-switcher';
import { CURRENCIES, LANGUAGES, currency, language, savePreferences, t, type Currency, type Language } from '@/shared/i18n';

type Props = { trigger?: TriggerStyle; className?: string };

export function CurrencyControl({ trigger = 'pill', className }: Props) {
  return (
    <CurrencySwitcher
      value={currency}
      currencies={[...CURRENCIES]}
      trigger={trigger}
      align="end"
      experience="website"
      className={className}
      note={t('Prices are converted from each seller’s naira price at today’s rate. Your choice is remembered.')}
      onValueChange={(code) => savePreferences({ language, currency: code as Currency })}
    />
  );
}

export function LanguageControl({ trigger = 'bar', className }: Props) {
  return (
    <LanguageSwitcher
      value={language}
      languages={Object.keys(LANGUAGES) as Language[]}
      trigger={trigger}
      align="end"
      experience="website"
      className={className}
      onValueChange={(code) => savePreferences({ language: code as Language, currency })}
    />
  );
}
