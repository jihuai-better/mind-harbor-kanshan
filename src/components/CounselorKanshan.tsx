import React, { useEffect, useState } from 'react';
import type { CrisisLevel, TherapyStage } from '../clinical/types';

interface CounselorKanshanProps {
  stage: TherapyStage;
  crisisLevel: CrisisLevel;
  isThinking: boolean;
  isListeningVoice: boolean;
  isAudioActive?: boolean;
  variant?: 'compact' | 'hero';
  theme?: 'night' | 'day';
}

/**
 * Living Counselor Liu Kanshan (驻岛心理师刘看山)
 * - Natural eye-blinking, drifting warm tea steam, glowing desk-lamp aura, and live audio bars
 * - Supports both 'hero' welcome vignette and 'compact' counseling header
 * - Auto-detects official S3 Liu Kanshan PNG at public/assets/kanshan/kanshan-official.png
 */
export const CounselorKanshan: React.FC<CounselorKanshanProps> = ({
  stage,
  crisisLevel,
  isThinking,
  isListeningVoice,
  isAudioActive = false,
  variant = 'compact',
  theme = 'night',
}) => {
  const [hasOfficialAsset, setHasOfficialAsset] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setHasOfficialAsset(true);
    img.onerror = () => setHasOfficialAsset(false);
    img.src = import.meta.env.BASE_URL + 'assets/kanshan/kanshan-official.png';
  }, []);

  const isDay = theme === 'day';
  const auraColor =
    crisisLevel === 'urgent'
      ? 'rgba(244, 63, 94, 0.36)'
      : stage === 'empower'
        ? 'rgba(45, 212, 191, 0.34)'
        : 'rgba(245, 185, 113, 0.38)';

  const statusBadge = isListeningVoice
    ? '正在专注聆听你的声音...'
    : isThinking
      ? '看山正在认真整理你的感受...'
      : crisisLevel === 'urgent'
        ? '生命守护暖灯已点亮 · 陪着你'
        : stage === 'empathy'
          ? '先喝口热茶 · 慢慢说，我在听'
          : stage === 'explore'
            ? '陪你一起看清心里的情绪纹理'
            : stage === 'reframe'
              ? '温柔松开那些苛刻的念头'
              : '愿今夜暖灯照亮你的明天';

  const avatarSvg = hasOfficialAsset ? (
    <img
      src={import.meta.env.BASE_URL + 'assets/kanshan/kanshan-official.png'}
      alt="驻岛心理师刘看山"
      className={variant === 'hero' ? 'h-24 w-24 rounded-full object-contain p-1' : 'h-14 w-14 rounded-full object-contain p-1'}
    />
  ) : (
    <svg
      viewBox="0 0 180 180"
      className={variant === 'hero' ? 'h-28 w-28 drop-shadow-[0_10px_22px_rgba(0,0,0,0.28)]' : 'h-16 w-16'}
      aria-label="驻岛心理师刘看山"
    >
      <defs>
        <linearGradient id="warmFur" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="100%" stopColor="#ece5da" />
        </linearGradient>
        <linearGradient id="cozyScarf" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#f5b971" />
        </linearGradient>
      </defs>

      {/* Soft shoulders & knitted amber scarf */}
      <ellipse cx="90" cy="148" rx="44" ry="26" fill="url(#warmFur)" />
      <path
        d="M55 128 Q90 142 125 128 Q130 138 122 143 Q90 153 58 143 Q50 138 55 128 Z"
        fill="url(#cozyScarf)"
      />
      <path d="M105 138 L116 160 L105 162 L97 142 Z" fill="#d97706" opacity="0.88" />

      {/* Arctic fox ears */}
      <path d="M52 78 L42 30 L78 52 Z" fill="url(#warmFur)" stroke="#d6cfc5" strokeWidth="1.5" />
      <path d="M42 30 L48 47 L59 42 Z" fill="#293548" />
      <path d="M51 68 L48 44 L67 55 Z" fill="#fda4af" opacity="0.45" />

      <path d="M128 78 L138 30 L102 52 Z" fill="url(#warmFur)" stroke="#d6cfc5" strokeWidth="1.5" />
      <path d="M138 30 L132 47 L121 42 Z" fill="#293548" />
      <path d="M129 68 L132 44 L113 55 Z" fill="#fda4af" opacity="0.45" />

      {/* Head */}
      <path
        d="M44 90 C44 60 65 48 90 48 C115 48 136 60 136 90 C136 116 115 130 90 130 C65 130 44 116 44 90 Z"
        fill="url(#warmFur)"
      />

      {/* Warm blush */}
      <ellipse cx="62" cy="102" rx="7.5" ry="4" fill="#fda4af" opacity="0.52" />
      <ellipse cx="118" cy="102" rx="7.5" ry="4" fill="#fda4af" opacity="0.52" />

      {/* Gold-rim counselor spectacles */}
      <circle cx="71" cy="89" r="12.5" fill="rgba(245,185,113,0.10)" stroke="#d4a056" strokeWidth="2.3" />
      <circle cx="109" cy="89" r="12.5" fill="rgba(245,185,113,0.10)" stroke="#d4a056" strokeWidth="2.3" />
      <line x1="83.5" y1="89" x2="96.5" y2="89" stroke="#d4a056" strokeWidth="2.2" />

      {/* Expressive blinking eyes */}
      {stage === 'empower' ? (
        <>
          <path d="M64 90 Q71 83 78 90" fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M102 90 Q109 83 116 90" fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <g className="animate-fox-blink">
          <circle cx="71" cy="89" r="4.5" fill="#1e293b" />
          <circle cx="69.5" cy="87.2" r="1.55" fill="#ffffff" />
          <circle cx="109" cy="89" r="4.5" fill="#1e293b" />
          <circle cx="107.5" cy="87.2" r="1.55" fill="#ffffff" />
        </g>
      )}

      {/* Nose & warm gentle smile */}
      <ellipse cx="90" cy="101" rx="4.5" ry="3.2" fill="#293548" />
      <path
        d="M83 109 Q90 115 97 109"
        fill="none"
        stroke="#475569"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Steaming tea cup */}
      <rect x="116" y="138" width="22" height="17" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
      <path d="M138 142 Q144 146 138 151" fill="none" stroke="#d97706" strokeWidth="1.6" />
      <path
        d="M123 133 Q125 127 123 122"
        fill="none"
        stroke="#f5b971"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="animate-tea-steam"
      />
      <path
        d="M130 132 Q132 126 130 120"
        fill="none"
        stroke="#f5b971"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="animate-tea-steam"
        style={{ animationDelay: '0.9s' }}
      />
    </svg>
  );

  if (variant === 'hero') {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        {/* Warm Hanging Lamp Glow */}
        <div className="relative flex h-32 w-32 items-center justify-center">
          <div
            className="animate-gentle-breathe pointer-events-none absolute -inset-4 rounded-full blur-2xl"
            style={{ background: `radial-gradient(circle, ${auraColor}, transparent 72%)` }}
          />
          <div
            className={`relative z-10 flex h-28 w-28 items-center justify-center rounded-full border shadow-xl ${
              isDay
                ? 'border-amber-600/25 bg-[#fffbf4]'
                : 'border-amber-200/35 bg-[#121e31]/92'
            }`}
          >
            {avatarSvg}
          </div>
        </div>
        <h2
          className={`font-serif-warm mt-3 text-xl font-bold tracking-wide sm:text-2xl ${
            isDay ? 'text-stone-900' : 'text-[#fbf5ec]'
          }`}
        >
          今夜海风微凉，先坐下来喝杯热茶
        </h2>
        <p
          className={`mt-1.5 max-w-md text-xs leading-relaxed sm:text-sm ${
            isDay ? 'text-stone-600' : 'text-amber-100/75'
          }`}
        >
          我是驻岛心理师刘看山。这里没有评判、也没有急着说教的大道理——你可以慢慢打字、开口语音倾诉，或点选下方一张贴近此刻的心境卡片。
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex items-center gap-3.5">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
        <div
          className="animate-gentle-breathe pointer-events-none absolute -inset-1 rounded-full blur-lg transition-colors duration-700"
          style={{ background: `radial-gradient(circle, ${auraColor}, transparent 70%)` }}
        />
        <div
          className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full border shadow-md ${
            crisisLevel === 'urgent'
              ? 'border-rose-400/70'
              : isListeningVoice
                ? 'border-teal-400/70 ring-2 ring-teal-300/35'
                : isDay
                  ? 'border-amber-600/25 bg-[#fffbf4]'
                  : 'border-amber-200/35 bg-[#121d2f]/90'
          }`}
        >
          {avatarSvg}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            className={`font-serif-warm text-base font-bold ${
              isDay ? 'text-stone-900' : 'text-[#faf3e8]'
            }`}
          >
            驻岛心理师 · 刘看山
          </h2>
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              isDay
                ? 'border-amber-600/25 bg-amber-500/12 text-amber-800'
                : 'border-amber-300/30 bg-amber-300/10 text-amber-200'
            }`}
          >
            循证 CBT / ACT
          </span>

          {/* Subtle Living Audio Visualizer when Voice / Ambience active */}
          {(isListeningVoice || isAudioActive) && (
            <div className="flex h-3.5 items-end gap-0.5 pl-1" aria-label="声景运行中">
              <span className="animate-sound-bar h-full w-0.5 rounded-full bg-teal-400" />
              <span
                className="animate-sound-bar h-full w-0.5 rounded-full bg-amber-400"
                style={{ animationDelay: '0.2s' }}
              />
              <span
                className="animate-sound-bar h-full w-0.5 rounded-full bg-teal-400"
                style={{ animationDelay: '0.4s' }}
              />
            </div>
          )}
        </div>
        <p className={`mt-0.5 text-xs ${isDay ? 'text-stone-600' : 'text-amber-100/80'}`}>
          {statusBadge}
        </p>
      </div>
    </div>
  );
};
