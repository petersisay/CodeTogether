import React from 'react';
import { CheckCircle2, GraduationCap, Code2, Globe2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function AboutSection() {
  const { t } = useLanguage();

  const translatedPoints = t('about.points');
  const points = Array.isArray(translatedPoints) ? translatedPoints : [];

  return (
    <section id="about" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-left border-t border-blue-900/30">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column: Mission & Narrative */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-950/80 via-indigo-950/80 to-purple-950/80 border border-indigo-700/50 text-xs font-bold text-sky-300 uppercase tracking-wider shadow-[0_0_20px_rgba(99,102,241,0.25)]">
            <GraduationCap className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{t('about.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {t('about.titlePart1')}{' '}
            <span className="gradient-text-combined">
              {t('about.titlePart2')}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            {t('about.description')}
          </p>

          {/* 4 Feature Checklist Items */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {points.map((point, index) => (
              <div key={index} className="p-4 rounded-xl bg-gradient-to-b from-[#0E1F4D] to-[#0B1739] border border-blue-700/40 hover:border-blue-500/60 transition-all space-y-1.5 shadow-sm">
                <div className="flex items-center gap-2 text-sky-300 font-semibold text-xs sm:text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{point.title}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pl-6">
                  {point.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Visual Team Illustration */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-md mx-auto">
            {/* Glowing Multi-Color Combined Backdrop */}
            <div className="absolute -inset-3 bg-gradient-to-r from-blue-600/40 via-indigo-600/35 to-purple-500/30 rounded-3xl blur-2xl opacity-80"></div>

            {/* Illustration Frame */}
            <div className="relative rounded-2xl overflow-hidden border border-indigo-500/40 bg-gradient-to-b from-[#0E1F4D]/95 to-[#0B1739]/95 p-2 shadow-[0_0_50px_rgba(99,102,241,0.25)]">
              <img
                src="/assets/team-illustration.png"
                alt="CodeTogether collaborative development team"
                className="w-full h-auto object-cover rounded-xl shadow-inner"
              />

              {/* Floating Pill Badges */}
              <div className="absolute top-5 right-5 px-3 py-1.5 rounded-xl bg-[#0E1F4D]/95 border border-cyan-500/40 backdrop-blur-md text-[11px] font-bold text-cyan-300 shadow-xl flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Pair Coding</span>
              </div>

              <div className="absolute bottom-5 left-5 px-3 py-1.5 rounded-xl bg-[#0E1F4D]/95 border border-purple-500/40 backdrop-blur-md text-[11px] font-bold text-purple-300 shadow-xl flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>WebRTC P2P</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
