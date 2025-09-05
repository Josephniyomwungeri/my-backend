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
        fontSize: 16,
        fontWeight: "bold",
        fontStyle: "italic",
        backgroundColor: "transparent",
        whiteSpace: 'pre-wrap',
        minHeight: '1.5em',
        fontFamily: "Arial, Helvetica, sans-serif",
        marginTop:20,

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

// Contact information component
const ContactInfo = () => {
  const texts = {
    en: "Contact: (+250) 788 891 625 / (+250) 788 212 648 ",
    fr: "Contact : (+250) 788 891 625 / (+250) 788 212 648 ",
    ar: "الاتصال: (+250) 788 212 648 / (+250) 788 959 538",
    sw: "Mawasiliano: (+250) 788 891 625 / (+250) 788 212 648",
    rw: "Numero: (+250) 788 891 625 / (+250) 788 212 648 ",
  };
  
  const { language } = useLanguage(); // from your context
  const currentText = texts[language] || texts.en;
  
  return (
    <div>
      <TypingText text={currentText} delay={50} />
    </div>
  );
};

export default ContactInfo;