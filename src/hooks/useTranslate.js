// src/hooks/useTranslate.js
import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const useTranslate = (text) => {
  const { language } = useLanguage();
  const [translated, setTranslated] = useState(text);

  useEffect(() => {
    const translateText = async () => {
      if (language === 'en') {
        setTranslated(text); // no translation needed
        return;
      }

      try {
        const response = await fetch('http://localhost:3001/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, targetLang: language }),
        });

        const data = await response.json();
        setTranslated(data.translatedText);
      } catch (err) {
        console.error('Translation error:', err);
        setTranslated(text);
      }
    };

    translateText();
  }, [text, language]);

  return translated;
};

export default useTranslate;
