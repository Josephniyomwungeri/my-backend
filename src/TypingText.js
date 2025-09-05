import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from './context/LanguageContext'; // Adjust the import path as needed

const TypingText = ({ text = '', delay = 50, style = {} }) => {
  const [displayedText, setDisplayedText] = useState('');
  const timeoutRef = useRef(null);
  const indexRef = useRef(0);

  useEffect(() => {
    // Reset when text changes
    setDisplayedText('');
    indexRef.current = 0;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!text) return;

    const typeNext = () => {
      if (indexRef.current < text.length) {
        setDisplayedText(text.substring(0, indexRef.current + 1));
        indexRef.current += 1;
        timeoutRef.current = setTimeout(typeNext, delay);
      }
    };

    // Start typing
    timeoutRef.current = setTimeout(typeNext, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [text, delay]);

  return (
    <p
      style={{
        color: "#FBFEF7FF",
        fontSize: 24,
        fontWeight: "bold",
        fontStyle: "italic",
        backgroundColor: "transparent",
        whiteSpace: 'pre-wrap',
        minHeight: '1.5em', // Prevent layout shift when text changes
        fontFamily: 'monospace', // Ensures consistent character width
        ...style,
      }}
    >
      {displayedText}
      <span className="cursor">|</span>
      <style>{`
        .cursor {
          display: inline-block;
          width: 1ch;
          animation: blink 1s steps(2, start) infinite;
          color: #FBFEF7FF;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </p>
  );
};

// Usage component
const LocationText = () => {
  const texts = {
    en: "Location: Kigali - Rwanda",
    fr: "Localisation : Kigali - Rwanda",
    ar: "الموقع: كيغالي - رواندا",
    sw: "Mahali: Kigali - Rwanda",
    rw: "Aho duherereye: Kigali - Rwanda",
  };
  
  const { language } = useLanguage(); // from your context
  const currentText = texts[language] || texts.en;
  
  return (
    <div>
      <TypingText text={currentText} delay={50} />
    </div>
  );
};

export { TypingText };
export default LocationText;