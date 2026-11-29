import React from 'react';
import { ArrowRight, Sparkles, Zap, Users, Video, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function HeroSection({ onStartCoding, onExploreFeatures, currentUser }) {
  const { t } = useLanguage();

  const highlights = [
    { icon: Zap, text: t('hero.highlights.realTimeSync') },
    { icon: Users, text: t('hero.highlights.livePresence') },
    { icon: Video, text: t('hero.highlights.videoCalls') },
    { icon: ShieldCheck, text: t('hero.highlights.googleAuth') },
  ];

  return (
    <section className="relative w-full overflow-hidden flex flex-col items-center justify-center pt-20 sm:pt-28 pb-16 sm:pb-24 px-4 sm:px-6 min-h-[600px] lg:min-h-[700px]">
      {/* Background visual layers */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0" aria-hidden="true">
        <picture className="absolute inset-0 w-full h-full">
          <source srcSet="/assets/hero-bg.webp" type="image/webp" />
          <img
            src="/assets/hero-bg.png"
            alt=""
            className="w-full h-full object-cover object-center hero-bg-drift opacity-80 sm:opacity-85 scale-[1.03]"
            loading="eager"
            fetchPriority="high"
          />
        </picture>

        <div className="absolute inset-0 bg-radial-[at_center_center] from-[#0B1739]/70 via-[#0B1739]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1739]/85 via-transparent to-[#0B1739]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1739]/45 via-transparent to-[#0B1739]/45" />

        <div className="absolute top-1/4 left-6 sm:left-16 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-blue-500/25 blur-[90px] hero-pulse-glow" />
        <div className="absolute top-1/3 right-6 sm:right-16 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-cyan-400/25 blur-[100px] hero-pulse-glow-alt" />
        <div className="absolute top-1/2 left-1/3 w-72 sm:w-80 h-72 sm:h-80 rounded-full bg-indigo-500/20 blur-[110px] pointer-events-none" />

        <div className="hero-particle hero-particle-1" />
        <div className="hero-particle hero-particle-2" />
        <div className="hero-particle hero-particle-3" />
        <div className="hero-particle hero-particle-4" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto">
        {/* Pill Badge: 3C Motto */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-950/90 via-[#0B1536]/90 to-indigo-950/90 backdrop-blur-md border border-cyan-500/40 shadow-[0_0_25px_rgba(56,189,248,0.25)] mb-6 animate-in fade-in duration-300 group hover:border-cyan-400/60 transition-all">
          <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white font-extrabold text-[10px] tracking-wider shadow-sm uppercase">
            {t('hero.badge3C')}
          </span>
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide flex-wrap justify-center">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-cyan-200">{t('hero.code')}</span>
            <span className="text-indigo-400/60 text-[10px]">•</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 to-indigo-200">{t('hero.collaborate')}</span>
            <span className="text-indigo-400/60 text-[10px]">•</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-emerald-300">{t('hero.connect')}</span>
          </div>
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse ml-0.5 shrink-0" />
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.15] max-w-4xl drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
          {t('hero.titlePart1')}{' '}
          <span className="gradient-text-combined block sm:inline mt-1 sm:mt-0">
            {t('hero.titlePart2')}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 sm:mt-6 text-sm sm:text-lg lg:text-xl text-slate-200 max-w-2xl font-normal leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] px-2">
          {t('hero.subtitle')}
        </p>

        {/* Primary & Secondary CTA Buttons */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full px-4">
          <button
            onClick={onStartCoding}
            className="w-full sm:w-auto px-7 sm:px-8 py-3.5 rounded-xl btn-combined text-white font-semibold text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center gap-2.5 active:scale-95 group shadow-lg"
          >
            <span>
              {currentUser
                ? t('hero.enterWorkspaceAs', { username: currentUser.username })
                : t('hero.startCoding')}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>

          <button
            onClick={onExploreFeatures}
            className="w-full sm:w-auto px-6 sm:px-7 py-3.5 rounded-xl bg-[#0E1F4D]/85 backdrop-blur-md hover:bg-blue-900/60 border border-blue-600/60 hover:border-blue-400/80 text-slate-100 hover:text-white font-medium text-sm sm:text-base transition-all cursor-pointer shadow-sm text-center"
          >
            {t('hero.exploreFeatures')}
          </button>
        </div>

        {/* Key Capability Highlights Bar */}
        <div className="mt-10 sm:mt-16 flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-6 border-t border-blue-800/40 w-full max-w-3xl">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 font-medium">
                <div className="w-5 h-5 rounded-full bg-blue-900/50 border border-blue-500/30 flex items-center justify-center text-sky-400 shrink-0">
                  <Icon className="w-3 h-3" />
                </div>
                <span>{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
