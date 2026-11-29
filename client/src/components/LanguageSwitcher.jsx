import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function LanguageSwitcher({ compact = false, className = '' }) {
  const { language, setLanguage, toggleLanguage, isAmharic } = useLanguage();

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleLanguage}
        title={isAmharic ? 'Switch to English' : 'ወደ አማርኛ ቀይር'}
        aria-label={isAmharic ? 'Switch to English' : 'ወደ አማርኛ ቀይር'}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-950/70 hover:bg-blue-900/80 border border-blue-600/40 hover:border-cyan-400/60 text-slate-200 text-xs font-semibold shadow-sm transition-all cursor-pointer ${className}`}
      >
        <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span className="tracking-wide">{isAmharic ? 'አማ' : 'EN'}</span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={`inline-flex items-center p-1 rounded-full bg-[#0E1F4D] border border-blue-600/40 shadow-inner ${className}`}
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
          !isAmharic
            ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.5)]'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Globe className="w-3 h-3 text-sky-300" />
        <span>English</span>
      </button>
      <button
        type="button"
        onClick={() => setLanguage('am')}
        className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
          isAmharic
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <span className="font-medium">አማርኛ</span>
      </button>
    </div>
  );
}
