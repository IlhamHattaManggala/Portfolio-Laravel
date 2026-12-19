import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en.json';
import idTranslation from './locales/id.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: enTranslation,
      },
      id: {
        translation: idTranslation,
      },
    },
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'id'],
    interpolation: {
      escapeValue: false,
    },
  });

export function syncClientLanguage() {
  if (typeof window === 'undefined') {
    return;
  }

  const stored = window.localStorage.getItem('i18nextLng');
  const browserLang = window.navigator.language;
  const target = stored?.startsWith('id') || (!stored && browserLang?.startsWith('id'))
    ? 'id'
    : 'en';

  if (i18n.language !== target) {
    void i18n.changeLanguage(target);
  }
}

export default i18n;
