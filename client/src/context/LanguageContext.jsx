import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from '../i18n/translations.js';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return localStorage.getItem('codetogether_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((lang) => {
    const validLang = lang === 'am' ? 'am' : 'en';
    setLanguageState(validLang);
    try {
      localStorage.setItem('codetogether_lang', validLang);
    } catch (e) {
      console.warn('Failed to save language preference:', e);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'en' ? 'am' : 'en');
  }, [language, setLanguage]);

  useEffect(() => {
    document.documentElement.lang = language;
    if (language === 'am') {
      document.documentElement.classList.add('lang-am');
    } else {
      document.documentElement.classList.remove('lang-am');
    }
  }, [language]);

  // Translation helper function with nested key support and variable interpolation
  const t = useCallback(
    (keyPath, vars = {}) => {
      if (!keyPath) return '';
      const keys = keyPath.split('.');
      let current = translations[language] || translations.en;

      for (const k of keys) {
        if (current && typeof current === 'object' && k in current) {
          current = current[k];
        } else {
          // Fallback to English if missing in target language
          let fallback = translations.en;
          for (const fbKey of keys) {
            if (fallback && typeof fallback === 'object' && fbKey in fallback) {
              fallback = fallback[fbKey];
            } else {
              fallback = null;
              break;
            }
          }
          current = fallback !== null ? fallback : keyPath;
          break;
        }
      }

      if (typeof current === 'string') {
        let result = current;
        for (const [vKey, vVal] of Object.entries(vars)) {
          result = result.replaceAll(`{${vKey}}`, vVal !== undefined && vVal !== null ? String(vVal) : '');
        }
        return result;
      }

      return current || keyPath;
    },
    [language]
  );

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    isAmharic: language === 'am',
    t,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
