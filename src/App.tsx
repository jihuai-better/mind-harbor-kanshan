import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  ClipboardCheck,
  Feather,
  Mic,
  MicOff,
  Moon,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { HarborAmbientAudio } from './clinical/ambientAudio';
import { assessCrisisRisk } from './clinical/cbtEngine';
import type { ChatMessage, CounselorReplyPayload } from './clinical/types';
import { ClinicalFrameworkModal } from './components/ClinicalFrameworkModal';
import { ClinicalInsightPanel } from './components/ClinicalInsightPanel';
import { CounselorKanshan } from './components/CounselorKanshan';
import { HarborAtmosphere } from './components/HarborAtmosphere';
import { HealingLetterModal } from './components/HealingLetterModal';
import { Phq4Modal } from './components/Phq4Modal';
import { STARTER_STORIES, ZHIHU_BEACON_CLUSTERS } from './data/zhihuBeacons';
import { sendCounselorMessage } from './services/counselorService';

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

/**
 * Clean inline bold formatter so **emphasized** clinical phrases render crisply without raw asterisks.
 */
function renderRichParagraph(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-amber-300">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const INITIAL_INSIGHT: CounselorReplyPayload = {
  mode: 'clinical_cbt_engine',
  modeLabel: 'Zero-Key · 循证 CBT 心理陪伴引擎',
  stage: 'empathy',
  stageTitle: '阶段 01 · 情绪承接与深度共情',
  replyText: '',
  reflectionPrompt: '今晚，是什么让你心里沉甸甸的？',
  suggestedReplies: [],
  emotions: [],
  emotionalLoad: 48,
  distortions: [],
  crisis: assessCrisisRisk(''),
  themeLabel: ZHIHU_BEACON_CLUSTERS[0].label,
  beacons: ZHIHU_BEACON_CLUSTERS[0].beacons,
  letterDraft: {
    salutation: '致今晚来心屿歇脚的你：',
    body: '谢谢你愿意把脆弱交给心屿安放。愿今夜的温柔对话，能帮你把胸口的紧绷一点点化开。',
    unpackedThought: '此刻的疲惫并不是失败的证据，而是身体在邀请你温柔休整。',
    zhihuLightQuote: ZHIHU_BEACON_CLUSTERS[0].zhihuLightQuote,
    tomorrowTinyCare: ZHIHU_BEACON_CLUSTERS[0].tomorrowTinyCare,
  },
  pipelineTrace: [],
};

export function App() {
  const [theme, setTheme] = useState<'night' | 'day'>('night');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [latestInsight, setLatestInsight] = useState<CounselorReplyPayload>(INITIAL_INSIGHT);
  const [initialLoad, setInitialLoad] = useState<number | null>(null);
  const [loadHistory, setLoadHistory] = useState<number[]>([48]);
  const [releasedDistortionIds, setReleasedDistortionIds] = useState<string[]>([]);

  // Modals & voice controls
  const [phq4Open, setPhq4Open] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [frameworkOpen, setFrameworkOpen] = useState(false);
  const [showHotlineDrawer, setShowHotlineDrawer] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceTip, setVoiceTip] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const ambientRef = useRef<HarborAmbientAudio>(new HarborAmbientAudio());

  const isDay = theme === 'day';
  const hasStarted = messages.some((m) => m.role === 'user');

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  useEffect(() => {
    const ambient = ambientRef.current;
    return () => {
      ambient.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const speakWarmly = useCallback(
    (text: string) => {
      if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ''));
        utter.lang = 'zh-CN';
        utter.rate = 0.94;
        utter.pitch = 1.02;
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speech synthesis restrictions
      }
    },
    [ttsEnabled]
  );

  const handleSend = useCallback(
    async (overrideText?: string) => {
      const content = (overrideText ?? input).trim();
      if (!content || loading) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: content,
        timestamp: Date.now(),
      };

      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      if (!overrideText) setInput('');
      setLoading(true);

      const historyPayload = messages.map((m) => ({ role: m.role, text: m.text }));
      const reply = await sendCounselorMessage(content, historyPayload, releasedDistortionIds);

      const counselorMsg: ChatMessage = {
        id: `c-${Date.now()}`,
        role: 'counselor',
        text: reply.replyText,
        timestamp: Date.now(),
        stage: reply.stage,
        reflectionPrompt: reply.reflectionPrompt,
        suggestedReplies: reply.suggestedReplies,
        isCrisisSupport: reply.crisis.level === 'urgent',
      };

      setLatestInsight(reply);
      setInitialLoad((prev) => (prev === null ? reply.emotionalLoad : prev));
      setLoadHistory((prev) =>
        prev.length === 1 && initialLoad === null
          ? [reply.emotionalLoad]
          : [...prev, reply.emotionalLoad].slice(-12)
      );
      setMessages((prev) => [...prev, counselorMsg]);
      setLoading(false);
      speakWarmly(`${reply.replyText}。${reply.reflectionPrompt}`);
    },
    [input, loading, messages, releasedDistortionIds, initialLoad, speakWarmly]
  );

  const handleToggleReleaseDistortion = (id: string) => {
    setReleasedDistortionIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      setLatestInsight((cur) => {
        const nextLoad = Math.max(20, Math.min(92, cur.emotionalLoad + (exists ? 7 : -7)));
        setLoadHistory((hist) => [...hist, nextLoad].slice(-12));
        return { ...cur, emotionalLoad: nextLoad };
      });
      return next;
    });
  };

  const handleToggleVoiceInput = () => {
    setVoiceTip(null);
    if (isListeningVoice) {
      recognitionRef.current?.stop();
      setIsListeningVoice(false);
      return;
    }

    const Win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = Win.SpeechRecognition || Win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceTip('当前浏览器暂不支持语音转文字（推荐桌面版 Chrome / Edge），可直接打字倾诉。');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-CN';
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = (ev) => {
        let transcript = '';
        for (let i = 0; i < ev.results.length; i++) {
          transcript += ev.results[i][0]?.transcript || '';
        }
        setInput(transcript);
      };
      rec.onerror = () => {
        setIsListeningVoice(false);
        setVoiceTip('未能获取麦克风语音，请检查权限或直接打字。');
      };
      rec.onend = () => setIsListeningVoice(false);
      recognitionRef.current = rec;
      rec.start();
      setIsListeningVoice(true);
    } catch {
      setIsListeningVoice(false);
      setVoiceTip('语音模块启动失败，可直接打字倾诉。');
    }
  };

  const handleResetSession = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMessages([]);
    setLatestInsight(INITIAL_INSIGHT);
    setInitialLoad(null);
    setLoadHistory([48]);
    setReleasedDistortionIds([]);
    setInput('');
  };

  const handleToggleAmbient = () => {
    if (ambientEnabled) {
      ambientRef.current.stop();
      setAmbientEnabled(false);
    } else {
      const ok = ambientRef.current.start();
      setAmbientEnabled(ok);
    }
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`paper-grain relative min-h-screen transition-colors duration-500 ${isDay ? 'theme-day' : 'theme-night'}`}>
      {/* Ambient Living Fireflies Canvas */}
      <HarborAtmosphere
        emotionalLoad={latestInsight.emotionalLoad}
        crisisLevel={latestInsight.crisis.level}
        theme={theme}
      />

      {/* Warm Harbor Top Navigation */}
      <header className="sanctuary-header sticky top-0 z-30 border-b backdrop-blur-xl transition-colors duration-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="lamp-glow flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300/35 via-amber-400/20 to-teal-400/20 ring-1 ring-amber-400/40">
              <Sparkles className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1
                  className={`font-serif-warm text-base font-bold tracking-wide sm:text-lg ${
                    isDay ? 'text-stone-900' : 'text-[#faf3e8]'
                  }`}
                >
                  看山心屿 <span className="font-sans text-sm font-semibold text-amber-500">MindHarbor</span>
                </h1>
                <span
                  className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold md:inline-block ${
                    isDay
                      ? 'border-amber-600/25 bg-amber-500/12 text-amber-800'
                      : 'border-amber-300/30 bg-amber-300/10 text-amber-200'
                  }`}
                >
                  清华大学 BME · 知乎黑客松 S3
                </span>
              </div>
              <p className={`text-[11px] ${isDay ? 'text-stone-500' : 'text-slate-400'}`}>
                循证 CBT 温情心理陪伴 × 情绪颗粒度觉察 × 知乎同频微光 × 24h 生命安全护栏
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPhq4Open(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                isDay
                  ? 'border-amber-600/25 bg-amber-500/10 text-amber-900 hover:bg-amber-500/20'
                  : 'border-amber-200/25 bg-amber-300/10 text-amber-100 hover:bg-amber-300/20'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-amber-400" />
              <span>轻自评</span>
            </button>

            <button
              type="button"
              onClick={() => setLetterOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                isDay
                  ? 'border-teal-600/30 bg-teal-500/12 text-teal-900 hover:bg-teal-500/20'
                  : 'border-teal-300/30 bg-teal-400/12 text-teal-100 hover:bg-teal-400/22'
              }`}
            >
              <Feather className="h-3.5 w-3.5 text-teal-400" />
              <span>手账回信</span>
            </button>

            <button
              type="button"
              onClick={handleToggleAmbient}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                ambientEnabled
                  ? 'border-teal-400/50 bg-teal-400/20 text-teal-400'
                  : isDay
                    ? 'border-stone-300 bg-white/70 text-stone-700 hover:bg-white'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
              title="开启或关闭温柔海浪白噪音"
            >
              <Waves className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{ambientEnabled ? '海浪开' : '白噪音'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (ttsEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setTtsEnabled((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                ttsEnabled
                  ? 'border-amber-400/55 bg-amber-400/20 text-amber-300'
                  : isDay
                    ? 'border-stone-300 bg-white/70 text-stone-700 hover:bg-white'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
              title="开启或关闭温柔语音播报"
            >
              {ttsEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden xl:inline">{ttsEnabled ? '朗读开' : '朗读'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'night' ? 'day' : 'night'))}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                isDay
                  ? 'border-stone-300 bg-white/80 text-stone-800 hover:bg-white'
                  : 'border-white/15 bg-white/5 text-amber-200 hover:bg-white/10'
              }`}
              title="切换深夜暖灯 / 晨光暖纸（亮色路演友好）"
            >
              {isDay ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              <span className="hidden lg:inline">{isDay ? '深夜暖灯' : '晨光暖纸'}</span>
            </button>

            <button
              type="button"
              onClick={() => setFrameworkOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                isDay
                  ? 'border-stone-300 bg-white/70 text-stone-700 hover:bg-white'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">循证框架</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHotlineDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                isDay
                  ? 'border-rose-400/50 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  : 'border-rose-300/35 bg-rose-400/12 text-rose-200 hover:bg-rose-400/22'
              }`}
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span className="hidden md:inline">12356 守护</span>
            </button>
          </div>
        </div>

        {/* 24h Guardian Hotline Bar */}
        {showHotlineDrawer && (
          <div className="border-t border-rose-400/25 bg-rose-950/90 px-4 py-2.5 text-xs text-rose-100">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
              <span>
                <strong>24 小时免费生命守护热线：</strong>全国统一心理援助{' '}
                <strong className="text-white">12356</strong> · 深圳康宁{' '}
                <strong className="text-white">400-995-995-9 / 0755-25629459</strong> · 希望 24 热线{' '}
                <strong className="text-white">400-161-9995</strong>
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowHotlineDrawer(false);
                    handleSend('（评审演练）我感到非常绝望，觉得活着没意义，不想活了。');
                  }}
                  className="rounded-lg border border-rose-300/45 bg-rose-400/20 px-2.5 py-1 text-[11px] font-semibold text-rose-50 transition hover:bg-rose-400/35"
                >
                  评审一键演示危机护栏
                </button>
                <button
                  type="button"
                  onClick={() => setShowHotlineDrawer(false)}
                  className="text-rose-200 underline hover:text-white"
                >
                  收起
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Symmetric Dual-Column Sanctuary Workspace */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN (7 cols): Cozy Warm Listening Room */}
          <section className="sanctuary-panel flex flex-col overflow-hidden rounded-3xl p-4 sm:p-5 lg:col-span-7 lg:h-[calc(100vh-104px)]">
            {/* Compact Header once conversation has started */}
            {hasStarted && (
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-amber-500/15 pb-3">
                <CounselorKanshan
                  stage={latestInsight.stage}
                  crisisLevel={latestInsight.crisis.level}
                  isThinking={loading}
                  isListeningVoice={isListeningVoice}
                  isAudioActive={ambientEnabled || ttsEnabled}
                  variant="compact"
                  theme={theme}
                />
                <div className="flex items-center gap-2">
                  <span
                    className={`hidden items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium sm:inline-flex ${
                      isDay
                        ? 'border-teal-600/25 bg-teal-500/10 text-teal-800'
                        : 'border-teal-300/25 bg-teal-400/10 text-teal-200'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    私密对话零留存
                  </span>
                  <button
                    type="button"
                    onClick={handleResetSession}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      isDay
                        ? 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <RotateCcw className="h-3 w-3" />
                    新对话
                  </button>
                </div>
              </div>
            )}

            {/* Scrollable Sanctuary Feed / Hero Welcome */}
            <div className="my-3 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              {!hasStarted ? (
                <div className="flex h-full flex-col justify-between gap-4">
                  <CounselorKanshan
                    stage={latestInsight.stage}
                    crisisLevel={latestInsight.crisis.level}
                    isThinking={loading}
                    isListeningVoice={isListeningVoice}
                    isAudioActive={ambientEnabled || ttsEnabled}
                    variant="hero"
                    theme={theme}
                  />

                  <div>
                    <div className="mb-2.5 flex items-center justify-between text-xs">
                      <span
                        className={`font-semibold ${
                          isDay ? 'text-amber-800' : 'text-amber-200/90'
                        }`}
                      >
                        选一张贴近此刻心境的卡片，10 秒体验完整循证心理陪伴：
                      </span>
                      <span
                        className={`hidden items-center gap-1 text-[10px] sm:inline-flex ${
                          isDay ? 'text-teal-700' : 'text-teal-300/80'
                        }`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        私密本地会话
                      </span>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {STARTER_STORIES.map((story) => (
                        <button
                          key={story.id}
                          type="button"
                          onClick={() => handleSend(story.openingMessage)}
                          className={`sanctuary-card group rounded-2xl p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                            isDay
                              ? 'hover:border-amber-500/50 hover:shadow-md'
                              : 'hover:border-amber-300/45 hover:bg-amber-300/8'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                isDay
                                  ? 'bg-amber-500/15 text-amber-800'
                                  : 'bg-amber-300/15 text-amber-200'
                              }`}
                            >
                              {story.badge}
                            </span>
                            <span className="text-[10px] text-amber-400 opacity-75 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                              点击倾诉 →
                            </span>
                          </div>
                          <h4
                            className={`mt-2 text-xs font-bold leading-snug ${
                              isDay ? 'text-stone-900' : 'text-[#faf3e8]'
                            }`}
                          >
                            {story.title}
                          </h4>
                          <p
                            className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${
                              isDay ? 'text-stone-600' : 'text-slate-400'
                            }`}
                          >
                            {story.preview}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`animate-msg-in flex flex-col ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-1.5 px-1 text-[10px] opacity-65">
                          <span>{isUser ? '我' : '驻岛心理师 · 刘看山'}</span>
                          <span>·</span>
                          <span>{formatTime(msg.timestamp)}</span>
                        </div>

                        <div
                          className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[86%] ${
                            isUser
                              ? isDay
                                ? 'rounded-br-sm bg-gradient-to-br from-amber-200/85 to-amber-100/90 text-stone-900 ring-1 ring-amber-400/50'
                                : 'rounded-br-sm bg-gradient-to-br from-amber-300/24 to-amber-400/14 text-[#fff8ee] ring-1 ring-amber-300/35'
                              : msg.isCrisisSupport
                                ? 'rounded-bl-sm border border-rose-400/55 bg-rose-950/75 text-rose-50'
                                : isDay
                                  ? 'rounded-bl-sm border border-amber-600/18 bg-white/95 text-stone-800 shadow-sm'
                                  : 'rounded-bl-sm border border-amber-200/15 bg-[#111c2d]/95 text-[#efe8de]'
                          }`}
                        >
                          {msg.text.split('\n\n').map((para, idx) => (
                            <p key={idx} className={idx > 0 ? 'mt-2.5' : ''}>
                              {renderRichParagraph(para)}
                            </p>
                          ))}

                          {msg.reflectionPrompt && (
                            <div
                              className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
                                isDay
                                  ? 'border-amber-500/25 bg-amber-50 text-amber-950'
                                  : 'border-amber-300/22 bg-amber-300/8 text-amber-100/95'
                              }`}
                            >
                              <span
                                className={`font-bold ${
                                  isDay ? 'text-amber-700' : 'text-amber-300'
                                }`}
                              >
                                轻声追问：
                              </span>
                              {msg.reflectionPrompt}
                            </div>
                          )}
                        </div>

                        {!isUser &&
                          msg.suggestedReplies &&
                          msg.suggestedReplies.length > 0 &&
                          msg.id === messages[messages.length - 1]?.id &&
                          !loading && (
                            <div className="mt-2.5 flex max-w-[94%] flex-wrap gap-1.5">
                              {msg.suggestedReplies.map((sr, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => handleSend(sr)}
                                  className={`rounded-xl border px-3 py-1.5 text-left text-xs transition ${
                                    isDay
                                      ? 'border-amber-500/30 bg-amber-50/90 text-amber-950 hover:bg-amber-100'
                                      : 'border-amber-200/22 bg-amber-300/8 text-amber-100/90 hover:border-amber-300/50 hover:bg-amber-300/16'
                                  }`}
                                >
                                  “{sr}”
                                </button>
                              ))}
                            </div>
                          )}
                      </div>
                    );
                  })}

                  {loading && (
                    <div className="animate-msg-in flex items-center gap-2.5 px-1 text-xs text-amber-400">
                      <span className="flex items-center gap-1">
                        <i className="animate-soft-dot inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
                        <i
                          className="animate-soft-dot inline-block h-1.5 w-1.5 rounded-full bg-amber-400"
                          style={{ animationDelay: '0.25s' }}
                        />
                        <i
                          className="animate-soft-dot inline-block h-1.5 w-1.5 rounded-full bg-teal-400"
                          style={{ animationDelay: '0.5s' }}
                        />
                      </span>
                      <span>看山正在认真听你说话、梳理情绪纹理与知乎同频微光...</span>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </>
              )}
            </div>

            {/* Pinned Voice + Text Composer */}
            <div className="shrink-0 border-t border-amber-500/15 pt-3">
              {voiceTip && (
                <p className="mb-1.5 text-[11px] text-amber-400">{voiceTip}</p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-end gap-2"
              >
                <button
                  type="button"
                  onClick={handleToggleVoiceInput}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition ${
                    isListeningVoice
                      ? 'border-teal-400 bg-teal-400/25 text-teal-300 ring-2 ring-teal-300/40'
                      : isDay
                        ? 'border-amber-600/25 bg-white text-amber-700 hover:bg-amber-50'
                        : 'border-amber-200/20 bg-white/5 text-amber-200 hover:bg-white/10'
                  }`}
                  title={isListeningVoice ? '点击停止语音输入' : '点击开口语音倾诉'}
                  aria-label="语音倾诉"
                >
                  {isListeningVoice ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>

                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="慢慢写下此刻的感受，无需讲究措辞（Enter 发送 · Shift+Enter 换行）..."
                  className="sanctuary-input max-h-28 flex-1 resize-none rounded-2xl px-4 py-2.5 text-sm placeholder-slate-500 outline-none transition focus:border-amber-400/65"
                />

                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-300 to-teal-300 px-5 text-sm font-bold text-slate-950 shadow-sm transition hover:brightness-105 disabled:opacity-45"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">倾诉</span>
                </button>
              </form>

              <p className={`mt-2 text-center text-[10px] ${isDay ? 'text-stone-500' : 'text-slate-500'}`}>
                温馨提示：看山心屿为循证心理科普与温暖陪伴工具，不替代执业心理咨询师或精神科医疗诊断 · 紧急困扰请拨打 12356
              </p>
            </div>
          </section>

          {/* RIGHT COLUMN (5 cols): Symmetric Clinical CBT Workbench */}
          <div className="lg:col-span-5">
            <ClinicalInsightPanel
              stage={latestInsight.stage}
              emotions={latestInsight.emotions}
              emotionalLoad={latestInsight.emotionalLoad}
              loadHistory={loadHistory}
              distortions={latestInsight.distortions}
              releasedDistortionIds={releasedDistortionIds}
              onToggleReleaseDistortion={handleToggleReleaseDistortion}
              crisis={latestInsight.crisis}
              themeLabel={latestInsight.themeLabel}
              beacons={latestInsight.beacons}
              pipelineTrace={latestInsight.pipelineTrace}
              modeLabel={latestInsight.modeLabel}
              hasStarted={hasStarted}
              initialLoad={initialLoad}
              onOpenLetter={() => setLetterOpen(true)}
              onOpenPhq4={() => setPhq4Open(true)}
              theme={theme}
            />
          </div>
        </div>
      </main>

      {/* Modals */}
      <Phq4Modal
        isOpen={phq4Open}
        onClose={() => setPhq4Open(false)}
        onBringToCounselor={(prompt) => handleSend(prompt)}
      />
      <HealingLetterModal
        isOpen={letterOpen}
        onClose={() => setLetterOpen(false)}
        latestState={latestInsight}
        releasedCount={releasedDistortionIds.length}
      />
      <ClinicalFrameworkModal
        isOpen={frameworkOpen}
        onClose={() => setFrameworkOpen(false)}
      />
    </div>
  );
}

export default App;
