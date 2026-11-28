import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import arTranslations from './locales/ar.json';
import enTranslations from './locales/en.json';

const savedLanguage = localStorage.getItem('app_language') || 'ar';

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            ar: { translation: arTranslations },
            en: { translation: enTranslations },
        },
        lng: savedLanguage,
        fallbackLng: 'ar',
        interpolation: {
            escapeValue: false, // React already escapes values
        },
        detection: {
            order: ['localStorage', 'navigator'],
            lookupLocalStorage: 'app_language',
            caches: ['localStorage'],
        },
    });

// Sync direction (RTL/LTR) and lang attribute with active language
function updateDocumentDirection(lang) {
    const isAr = lang === 'ar';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('app_language', lang);
}

// Initial setup
updateDocumentDirection(i18n.language || savedLanguage);

// Update on language change
i18n.on('languageChanged', (lang) => {
    updateDocumentDirection(lang);
});

export default i18n;
