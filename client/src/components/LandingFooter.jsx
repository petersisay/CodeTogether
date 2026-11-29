import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function LandingFooter({ onNavigateToWorkspace }) {
  const { t } = useLanguage();

  const handleScrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full bg-[#09132F] border-t border-blue-800/40 pt-14 pb-10 text-left text-xs text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-blue-800/30">
          {/* Brand & Narrative (Col 1-5) */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#0E1F4D] border border-blue-500/50 p-0.5 shadow-sm flex items-center justify-center">
                <img src="/assets/logo.png" alt="CodeTogether Logo" className="w-full h-full object-contain rounded-md" />
              </div>
              <span className="font-bold text-base tracking-tight text-white flex items-center">
                Code<span className="text-[#38BDF8]">Together</span>
              </span>
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              {t('footer.description')}
            </p>
          </div>

          {/* Navigation Links (Col 6-8) */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
              {t('footer.navigation')}
            </span>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="hover:text-sky-400 transition-colors cursor-pointer"
                >
                  {t('footer.home')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleScrollTo('features')}
                  className="hover:text-sky-400 transition-colors cursor-pointer"
                >
                  {t('footer.features')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleScrollTo('about')}
                  className="hover:text-sky-400 transition-colors cursor-pointer"
                >
                  {t('footer.about')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleScrollTo('technology')}
                  className="hover:text-sky-400 transition-colors cursor-pointer"
                >
                  {t('footer.techStack')}
                </button>
              </li>
              <li>
                <button
                  onClick={onNavigateToWorkspace}
                  className="hover:text-sky-400 transition-colors cursor-pointer text-sky-400"
                >
                  {t('footer.workspace')}
                </button>
              </li>
            </ul>
          </div>

          {/* 3C Motto Column (Col 9-12) */}
          <div className="md:col-span-4 space-y-3">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
              CodeTogether
            </span>
            <p className="text-slate-400 text-xs leading-relaxed">
              {t('footer.motto')}
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-700/40 text-[11px] text-sky-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{t('workspace.liveSyncing')}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <div>
            © {new Date().getFullYear()} {t('footer.copyright')}
          </div>
          <div className="flex items-center gap-4">
            <span>ASTU Software Engineering</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
