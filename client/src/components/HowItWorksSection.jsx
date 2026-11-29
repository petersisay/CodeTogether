import React from 'react';
import { ShieldCheck, LayoutGrid, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function HowItWorksSection() {
  const { t } = useLanguage();

  const icons = [ShieldCheck, LayoutGrid, Sparkles];
  const styles = [
    {
      cardClass: 'border-cyan-500/30 hover:border-cyan-400/60 shadow-[0_0_20px_rgba(6,182,212,0.12)]',
      iconClass: 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300',
      numClass: 'text-cyan-400/60 group-hover:text-cyan-300',
      badgeClass: 'text-cyan-300 border-cyan-800/40 bg-cyan-950/60',
    },
    {
      cardClass: 'border-indigo-500/30 hover:border-indigo-400/60 shadow-[0_0_20px_rgba(99,102,241,0.12)]',
      iconClass: 'bg-indigo-950/70 border-indigo-500/40 text-indigo-300',
      numClass: 'text-indigo-400/60 group-hover:text-indigo-300',
      badgeClass: 'text-indigo-300 border-indigo-800/40 bg-indigo-950/60',
    },
    {
      cardClass: 'border-emerald-500/30 hover:border-emerald-400/60 shadow-[0_0_20px_rgba(16,185,129,0.12)]',
      iconClass: 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300',
      numClass: 'text-emerald-400/60 group-hover:text-emerald-300',
      badgeClass: 'text-emerald-300 border-emerald-800/40 bg-emerald-950/60',
    },
  ];

  const translatedSteps = t('howItWorks.steps');
  const steps = Array.isArray(translatedSteps) ? translatedSteps : [];

  return (
    <section id="how-it-works" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-left border-t border-blue-900/30">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
        <span className="text-xs font-bold text-sky-300 tracking-wider uppercase bg-gradient-to-r from-blue-950/80 via-indigo-950/80 to-cyan-950/80 border border-blue-700/50 px-3.5 py-1.5 rounded-full inline-block mb-3 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
          {t('howItWorks.badge')}
        </span>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          {t('howItWorks.titlePart1')}{' '}
          <span className="gradient-text-combined">
            {t('howItWorks.titlePart2')}
          </span>
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
          {t('howItWorks.subtitle')}
        </p>
      </div>

      {/* 3 Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {steps.map((step, idx) => {
          const Icon = icons[idx % icons.length];
          const st = styles[idx % styles.length];

          return (
            <div
              key={idx}
              className={`p-6 sm:p-8 rounded-2xl bg-[#0E1F4D]/80 border transition-all duration-300 group hover:-translate-y-1 flex flex-col justify-between ${st.cardClass}`}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${st.iconClass}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className={`text-2xl sm:text-3xl font-extrabold font-code transition-colors ${st.numClass}`}>
                    {step.number || `0${idx + 1}`}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors">
                  {step.title}
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-blue-900/40 flex items-center justify-between">
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${st.badgeClass}`}>
                  Step {step.number || `0${idx + 1}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
