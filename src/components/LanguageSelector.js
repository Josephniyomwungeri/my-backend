// components/LanguageSelector.js

import React from 'react';
import { useLanguage } from '../context/LanguageContext'; // Adjust if needed

const LanguageSelector = () => {
  const { setLanguage } = useLanguage();

  const styles = {
    select: {
      backgroundColor: '#F0F6F3',
      border: '1px solid #ccc',
      borderRadius: '6px',
      padding: '6px 10px',
      fontSize: '14px',
      fontFamily: 'inherit',
      color: '#333',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
      cursor: 'pointer',
      transition: 'all 0.2s ease-in-out',
    },
  };

  return (
    <select
      onChange={(e) => setLanguage(e.target.value)}
      defaultValue="en"
      style={styles.select}
    >
      <option value="en">🌐 English</option>
      <option value="fr">🇫🇷 Français</option>
      <option value="ar">🇸🇦 العربية</option>
      <option value="sw">🇰🇪 Kiswahili</option>
      <option value="rw">🇷🇼 Kinyarwanda</option>
      <option value="zh">🇨🇳 中文 (简体)</option>
      <option value="zh-TW">🇹🇼 中文 (繁體)</option>
    </select>
  );
};

export default LanguageSelector;
