import React, { createContext, useContext, useState } from 'react';
import tjTranslations from '../locales/tj.json';
import ruTranslations from '../locales/ru.json';
import enTranslations from '../locales/en.json';

export type Language = 'TJ' | 'RU' | 'EN';

const translations = {
  TJ: tjTranslations,
  RU: ruTranslations,
  EN: enTranslations
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'RU';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    const langDict = (translations[language] || translations['RU']) as Record<string, string>;
    const fallbackDict = translations['EN'] as Record<string, string>;
    return langDict[key] || fallbackDict[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
