import { RegionSwitcher } from '@/components/ui/region-switcher';
import { CURRENCIES, LANGUAGES, currency, language, savePreferences, t, type Language } from '@/shared/i18n';
import { useLocationChoice } from './useLocationChoice';

/** Language and display currency, and with `location` where results come from. */
export function PreferencesControl({ location, className }: { location?: boolean; className?: string }) {
  const choice = useLocationChoice();
  const place = location ? choice : null;

  return (
    <RegionSwitcher
      experience="website"
      className={className}
      sections={place ? ['location', 'language', 'currency'] : ['language', 'currency']}
      location={place?.value}
      locations={place?.locations}
      onLocationChange={place?.onValueChange}
      onDetect={place?.onDetect}
      language={language}
      languages={Object.keys(LANGUAGES) as Language[]}
      onLanguageChange={(next) => savePreferences({ language: next as Language, currency })}
      currency={currency}
      currencies={[...CURRENCIES]}
      currencyNote={t('Sellers price in naira. Other currencies are estimates at today’s rate.')}
      onCurrencyChange={(next) => savePreferences({ language, currency: next as (typeof CURRENCIES)[number] })}
    />
  );
}
