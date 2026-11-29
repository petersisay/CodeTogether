import React from 'react';
import { Layers, Cpu, Database, Network, Globe, Lock, Palette, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function TechSection() {
  const { t } = useLanguage();

  const icons = [Layers, Zap, Cpu, Network, Database, Globe, Lock, Palette];
  const translatedCards = t('tech.cards');
  const cards = Array.isArray(translatedCards) ? translatedCards : [];

  return (
    <section id="technology" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-left border-t border-blue-900/30">
      <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
        <span className="text-xs font-bold text-sky-400 tracking-wider uppercase bg-gradient-to-r from-blue-950/80 via-indigo-950/80 to-purple-950/80 border border-indigo-700/50 px-4 py-1.5 rounded-full inline-block mb-3 shadow-[0_0_20px_rgba(99,102,241,0.25)]">
          {t('tech.badge')}
        </span>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          {t('tech.titlePart1')}{' '}
          <span className="gradient-text-combined">
            {t('tech.titlePart2')}
          </span>
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
          {t('tech.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {cards.map((item, index) => {
          const Icon = icons[index % icons.length];
          return (
            <div
              key={index}
              className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-[#0E1F4D] to-[#0B1739] border border-blue-700/40 hover:border-blue-500/70 transition-all duration-200 group flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-600/50 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-900/50 text-sky-300 border border-blue-600/40 font-code">
                    {item.highlight}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-100 group-hover:text-white transition-colors">
                  {item.name}
                </h3>
                <span className="text-[11px] font-semibold text-cyan-400 block mt-0.5 mb-2">
                  {item.category}
                </span>
                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
