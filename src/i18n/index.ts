import { getLocales } from 'expo-localization';
import { en, fi, Translations } from './translations';
import { useSettingsStore } from '../stores/settingsStore';

function getOsLanguage(): string {
  return getLocales()[0]?.languageCode ?? 'en';
}

export function useTranslation(): Translations {
  const { language } = useSettingsStore();
  const lang = language ?? getOsLanguage();
  return lang === 'fi' ? fi : en;
}
