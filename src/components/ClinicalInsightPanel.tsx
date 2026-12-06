import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Feather,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  Sparkles,
  Sun,
  Unlock,
} from 'lucide-react';
import { THERAPY_STAGE_META } from '../clinical/cbtEngine';
import type {
  CognitiveDistortion,
  CrisisAssessment,
  EmotionSlice,
  PipelineTraceItem,
  TherapyStage,
  ZhihuBeaconCard,
} from '../clinical/types';

interface ClinicalInsightPanelProps {
  stage: TherapyStage;
  emotions: EmotionSlice[];
  emotionalLoad: number;
  loadHistory: number[];
  distortions: CognitiveDistortion[];
  releasedDistortionIds: string[];
  onToggleReleaseDistortion: (id: string) => void;
  crisis: CrisisAssessment;
  themeLabel: string;
  beacons: ZhihuBeaconCard[];
  pipelineTrace: PipelineTraceItem[];
  modeLabel: string;
  hasStarted: boolean;
  initialLoad: number | null;
  onOpenLetter: () => void;
  onOpenPhq4: () => void;
  theme: 'night' | 'day';
}

type WorkbenchTab = 'cbt' | 'beacons' | 'trace';

export const ClinicalInsightPanel: React.FC<ClinicalInsightPanelProps> = ({
  stage,
  emotions,
  emotionalLoad,
  loadHistory,
  distortions,
  releasedDistortionIds,
  onToggleReleaseDistortion,
  crisis,
  themeLabel,
  beacons,
  pipelineTrace,
  modeLabel,
  hasStarted,
  initialLoad,
  onOpenLetter,
  onOpenPhq4,
  theme,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('cbt');
  const [expandedDistortionId, setExpandedDistortionId] = useState<string | null>(null);
  const [recentReleaseToast, setRecentReleaseToast] = useState<string | null>(null);

  const isDay = theme === 'day';
  const stageOrder: TherapyStage[] = ['empathy', 'explore', 'reframe', 'empower'];
  const activeIdx = stageOrder.indexOf(stage);
  const loadDrop = initialLoad !== null ? initialLoad - emotionalLoad : 0;
  const unreleasedCount = distortions.filter((d) => !releasedDistortionIds.includes(d.id)).length;

  const handleReleaseClick = (d: CognitiveDistortion) => {
    const willRelease = !releasedDistortionIds.includes(d.id);
    onToggleReleaseDistortion(d.id);
    if (willRelease) {
      setRecentReleaseToast(`已松绑「${d.name}」· 情绪负荷 ↓7%`);
      setTimeout(() => setRecentReleaseToast(null), 2600);
    }
  };

  // Build smooth SVG sparkline path for emotional load relief trajectory
  const sparkPoints = loadHistory.length >= 2 ? loadHistory : [emotionalLoad, emotionalLoad];
  const sw = 180;
  const sh = 42;
  const sparkCoords = sparkPoints.map((val, i) => {
    const x = (i / Math.max(1, sparkPoints.length - 1)) * (sw - 8) + 4;
    const clamped = Math.max(15, Math.min(95, val));
    const y = sh - 5 - ((clamped - 15) / 80) * (sh - 12);
    return { x, y };
  });
  const sparkLine = sparkCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const sparkArea = `4,${sh} ${sparkLine} ${sparkCoords[sparkCoords.length - 1].x.toFixed(1)},${sh}`;

  const gaugeStroke =
    crisis.level === 'urgent'
      ? '#fb7185'
      : emotionalLoad >= 68
        ? '#f5b971'
        : '#2dd4bf';

  const beaconStyle: Record<ZhihuBeaconCard['beaconType'], string> = isDay
    ? {
        universality: 'border-amber-600/30 bg-amber-500/12 text-amber-800',
        clinical: 'border-teal-600/30 bg-teal-500/12 text-teal-800',
        reframe: 'border-rose-500/30 bg-rose-500/12 text-rose-700',
      }
    : {
        universality: 'border-amber-300/35 bg-amber-400/10 text-amber-200',
        clinical: 'border-teal-300/35 bg-teal-400/10 text-teal-200',
        reframe: 'border-rose-300/35 bg-rose-400/10 text-rose-200',
      };

  return (
    <aside className="sanctuary-panel flex flex-col overflow-hidden rounded-3xl p-4 sm:p-5 lg:h-[calc(100vh-104px)]">
      {/* 1. PRIORITY CRISIS GUARDIAN BANNER */}
      {crisis.level !== 'safe' && (
        <div
          className={`mb-3.5 shrink-0 rounded-2xl border p-3.5 shadow-lg ${
            crisis.level === 'urgent'
              ? 'border-rose-400/70 bg-gradient-to-br from-rose-950/92 via-[#2e1222] to-[#1a1324] text-rose-50'
              : isDay
                ? 'border-amber-500/40 bg-amber-50 text-amber-950'
                : 'border-amber-300/40 bg-amber-500/12 text-amber-50'
          }`}
        >
          <div className="flex items-start gap-2">
            <ShieldAlert
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                crisis.level === 'urgent' ? 'text-rose-300' : 'text-amber-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-xs font-bold">
                {crisis.level === 'urgent'
                  ? '生命守护暖灯 · 24h 专业真人援助立刻在身边'
                  : '高情绪耗竭温柔提示 · 你不必独自硬撑'}
              </h3>
              <p className="mt-0.5 text-[11px] leading-relaxed opacity-90">
                {crisis.guardianMessage}
              </p>
            </div>
          </div>

          <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
            {crisis.hotlines.slice(0, 2).map((line) => (
              <a
                key={line.phone}
                href={`tel:${line.phone.split('/')[0].trim()}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-rose-300/35 bg-black/30 px-2.5 py-2 text-[11px] text-white transition hover:bg-black/45"
              >
                <span className="truncate font-medium">{line.name}</span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-rose-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                  <PhoneCall className="h-3 w-3" />
                  {line.phone.split('/')[0].trim()}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* 2. PINNED CLINICAL HEADER: 4-Stage Stepper + Live Emotional Cooling Sparkline */}
      <div className="shrink-0">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3
            className={`flex items-center gap-2 text-sm font-semibold ${
              isDay ? 'text-stone-900' : 'text-[#faf3e8]'
            }`}
          >
            <Sun className="h-4 w-4 text-amber-400" />
            心屿临床工作台
          </h3>
          {recentReleaseToast ? (
            <span className="animate-msg-in rounded-full border border-teal-400/50 bg-teal-400/20 px-2.5 py-0.5 text-[10px] font-semibold text-teal-200">
              ✨ {recentReleaseToast}
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              {hasStarted && loadDrop > 0 && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    isDay
                      ? 'border-teal-600/30 bg-teal-500/15 text-teal-800'
                      : 'border-teal-300/35 bg-teal-400/15 text-teal-200'
                  }`}
                >
                  负荷回落 ↓{loadDrop}%
                </span>
              )}
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                  isDay
                    ? 'border-amber-600/25 bg-amber-500/12 text-amber-800'
                    : 'border-amber-300/25 bg-amber-300/10 text-amber-200'
                }`}
              >
                情绪负荷 {emotionalLoad}%
              </span>
            </div>
          )}
        </div>

        {/* Compact 4-Stage Arc */}
        <div className="mb-3 grid grid-cols-4 gap-1.5">
          {stageOrder.map((st, idx) => {
            const done = idx < activeIdx;
            const current = idx === activeIdx;
            return (
              <div
                key={st}
                className={`rounded-xl border px-1.5 py-1.5 text-center transition ${
                  current
                    ? isDay
                      ? 'border-amber-500/55 bg-amber-500/15 text-amber-950'
                      : 'border-amber-300/55 bg-amber-300/15 text-amber-100'
                    : done
                      ? isDay
                        ? 'border-teal-600/35 bg-teal-500/12 text-teal-900'
                        : 'border-teal-300/35 bg-teal-400/10 text-teal-200'
                      : isDay
                        ? 'border-stone-300/60 bg-stone-100/70 text-stone-400'
                        : 'border-white/10 bg-white/[0.02] text-slate-500'
                }`}
              >
                <div className="text-[9px] font-bold opacity-75">0{idx + 1}</div>
                <div className="text-[11px] font-semibold">
                  {THERAPY_STAGE_META[st].shortLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Emotional Cooling Sparkline Strip */}
        <div className="sanctuary-card mb-3 flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
          <div className="min-w-0">
            <div className={`text-[11px] font-semibold ${isDay ? 'text-stone-800' : 'text-amber-100'}`}>
              情绪负荷舒缓曲线
            </div>
            <div className={`mt-0.5 truncate text-[10px] ${isDay ? 'text-stone-500' : 'text-slate-400'}`}>
              {hasStarted
                ? loadDrop > 0
                  ? `已从初次倾诉 ${initialLoad}% 舒缓至 ${emotionalLoad}%`
                  : '随对话深入与松绑 CBT 念头动态回落'
                : '倾诉开始后实时描绘情绪减压曲线'}
            </div>
          </div>
          <svg viewBox={`0 0 ${sw} ${sh}`} className="h-10 w-36 shrink-0">
            <defs>
              <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={gaugeStroke} stopOpacity="0.38" />
                <stop offset="100%" stopColor={gaugeStroke} stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <polygon points={sparkArea} fill="url(#loadGrad)" />
            <polyline fill="none" stroke={gaugeStroke} strokeWidth="2.2" strokeLinecap="round" points={sparkLine} />
            <circle
              cx={sparkCoords[sparkCoords.length - 1].x}
              cy={sparkCoords[sparkCoords.length - 1].y}
              r="3.2"
              fill={gaugeStroke}
            />
          </svg>
        </div>

        {/* Segmented Workbench Tabs */}
        <div
          className={`mb-3 grid grid-cols-3 gap-1 rounded-2xl border p-1 text-xs ${
            isDay
              ? 'border-stone-300/70 bg-stone-200/50'
              : 'border-amber-200/14 bg-[#0a1320]/85'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('cbt')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition ${
              activeTab === 'cbt'
                ? isDay
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'bg-amber-300/18 text-amber-100 ring-1 ring-amber-300/35'
                : isDay
                  ? 'text-stone-600 hover:text-stone-900'
                  : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Unlock className="h-3.5 w-3.5 text-teal-400" />
            <span>情绪 & CBT</span>
            {unreleasedCount > 0 && (
              <span className="rounded-full bg-amber-400/25 px-1.5 text-[10px] text-amber-300">
                {unreleasedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('beacons')}
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition ${
              activeTab === 'beacons'
                ? isDay
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'bg-amber-300/18 text-amber-100 ring-1 ring-amber-300/35'
                : isDay
                  ? 'text-stone-600 hover:text-stone-900'
                  : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5 text-amber-400" />
            <span>知乎微光</span>
            <span className="rounded-full bg-sky-400/20 px-1.5 text-[10px] text-sky-300">
              {beacons.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('trace')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition ${
              activeTab === 'trace'
                ? isDay
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'bg-amber-300/18 text-amber-100 ring-1 ring-amber-300/35'
                : isDay
                  ? 'text-stone-600 hover:text-stone-900'
                  : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 text-sky-400" />
            <span>临床链路</span>
          </button>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB CONTENT AREA (Cleanly contained within viewport height!) */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {activeTab === 'cbt' && (
          <>
            {/* Affective Granularity Block */}
            <div className="sanctuary-card rounded-2xl p-3.5">
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className={`font-semibold ${isDay ? 'text-stone-800' : 'text-[#faf3e8]'}`}>
                  情绪颗粒度拆解（Name it to Tame it）
                </span>
                <span className={`text-[10px] ${isDay ? 'text-amber-700' : 'text-amber-200/80'}`}>
                  {themeLabel}
                </span>
              </div>

              {hasStarted && emotions.length > 0 ? (
                <div className="space-y-2.5">
                  <div
                    className={`flex h-2.5 w-full overflow-hidden rounded-full p-0.5 ${
                      isDay ? 'bg-stone-200' : 'bg-slate-900/90'
                    }`}
                  >
                    {emotions.map((em) => (
                      <div
                        key={em.id}
                        style={{ width: `${em.weight}%`, backgroundColor: em.color }}
                        className="h-full transition-all duration-700 first:rounded-l-full last:rounded-r-full"
                        title={`${em.label} ${em.weight}%`}
                      />
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    {emotions.map((em) => (
                      <div
                        key={em.id}
                        className={`rounded-xl px-2.5 py-2 text-xs ${
                          isDay ? 'bg-stone-100/80' : 'bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`flex items-center gap-2 font-semibold ${
                              isDay ? 'text-stone-900' : 'text-[#faf3e8]'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: em.color }}
                            />
                            {em.label}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-amber-400">
                            {em.weight}%
                          </span>
                        </div>
                        <p className={`mt-1 text-[11px] leading-relaxed ${isDay ? 'text-stone-600' : 'text-slate-400'}`}>
                          {em.warmNote}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className={`text-xs leading-relaxed ${isDay ? 'text-stone-600' : 'text-slate-400'}`}>
                  开始倾诉后，这里会实时将笼统的「难受」拆解成精细的复合情绪比例，帮助你温和看见此刻真实的内在需求。
                </p>
              )}
            </div>

            {/* Interactive CBT Distortion Cards */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 text-[11px]">
                <span className={`font-semibold ${isDay ? 'text-stone-800' : 'text-[#faf3e8]'}`}>
                  CBT 自动负性思维松绑卡片
                </span>
                <span className={isDay ? 'text-stone-500' : 'text-slate-400'}>
                  已松绑 <strong className="text-teal-400">{releasedDistortionIds.length}</strong> /{' '}
                  {distortions.length}
                </span>
              </div>

              {distortions.length === 0 ? (
                <div className="sanctuary-card rounded-2xl p-3.5 text-xs leading-relaxed text-slate-400">
                  对话中如果浮现「灾难化」「过度自责」「应该枷锁」等常见自动思维，看山会在这里温柔呈现，你可以亲手点击松绑。
                </div>
              ) : (
                distortions.map((d) => {
                  const released = releasedDistortionIds.includes(d.id);
                  const expanded = expandedDistortionId === d.id || distortions.length === 1;
                  return (
                    <div
                      key={d.id}
                      className={`rounded-2xl border p-3.5 transition-all duration-300 ${
                        released
                          ? isDay
                            ? 'border-teal-600/35 bg-teal-50/90'
                            : 'border-teal-300/45 bg-teal-400/10'
                          : isDay
                            ? 'border-amber-600/20 bg-white/90'
                            : 'border-amber-200/18 bg-[#121d2e]/88'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDistortionId(expanded && distortions.length > 1 ? null : d.id)
                        }
                        className="flex w-full items-center justify-between gap-2 text-left"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-xs font-bold ${
                                released
                                  ? isDay
                                    ? 'text-teal-700 line-through'
                                    : 'text-teal-200 line-through'
                                  : isDay
                                    ? 'text-amber-900'
                                    : 'text-amber-100'
                              }`}
                            >
                              {d.name}
                            </span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                                isDay
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-white/10 text-slate-300'
                              }`}
                            >
                              关键词：{d.matchedPhrase}
                            </span>
                          </div>
                          <p className={`mt-0.5 text-[10px] ${isDay ? 'text-stone-500' : 'text-slate-400'}`}>
                            {d.clinicalRef}
                          </p>
                        </div>
                        {expanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>

                      {expanded && (
                        <div className="mt-2.5 space-y-2 border-t border-amber-500/15 pt-2.5 text-[11px] leading-relaxed">
                          <p className={isDay ? 'text-stone-700' : 'text-slate-300'}>
                            {d.gentleExplanation}
                          </p>
                          <div
                            className={`rounded-xl px-2.5 py-2 ${
                              isDay
                                ? 'bg-amber-50 text-amber-950'
                                : 'bg-amber-300/10 text-amber-100'
                            }`}
                          >
                            <strong className={isDay ? 'text-amber-800' : 'text-amber-200'}>
                              苏格拉底轻反问：
                            </strong>
                            {d.socraticQuestion}
                          </div>
                          <div
                            className={`rounded-xl px-2.5 py-2 ${
                              isDay
                                ? 'bg-teal-50 text-teal-950'
                                : 'bg-teal-400/10 text-teal-100'
                            }`}
                          >
                            <strong className={isDay ? 'text-teal-800' : 'text-teal-300'}>
                              平衡替代念头：
                            </strong>
                            {d.balancedThought}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleReleaseClick(d)}
                            className={`mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                              released
                                ? isDay
                                  ? 'border border-teal-600/35 bg-teal-100 text-teal-800'
                                  : 'border border-teal-300/40 bg-teal-400/20 text-teal-100'
                                : 'bg-gradient-to-r from-amber-300 to-teal-300 text-slate-950 shadow-sm hover:brightness-105'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {released ? '已松绑这个念头（点击可撤销）' : '接纳平衡念头 · 亲手松绑'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'beacons' && (
          <div className="space-y-2.5">
            <div
              className={`rounded-2xl border px-3.5 py-2.5 text-[11px] leading-relaxed ${
                isDay
                  ? 'border-amber-600/20 bg-amber-50/80 text-amber-900'
                  : 'border-amber-300/20 bg-amber-300/8 text-amber-100/90'
              }`}
            >
              <strong>Yalom「普遍性疗愈」：</strong>当前已为「{themeLabel}」点亮 3 盏来自知乎专业心理师与真实过来人的可溯源微光。
            </div>
            {beacons.map((b) => (
              <div
                key={b.id}
                className="sanctuary-card rounded-2xl p-3.5 transition hover:border-amber-400/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${beaconStyle[b.beaconType]}`}
                  >
                    {b.beaconLabel}
                  </span>
                  <span className={`text-[10px] ${isDay ? 'text-stone-500' : 'text-slate-400'}`}>
                    {b.upvotes}
                  </span>
                </div>
                <h4
                  className={`mt-2 text-xs font-bold leading-snug ${
                    isDay ? 'text-stone-900' : 'text-[#faf3e8]'
                  }`}
                >
                  {b.questionTitle}
                </h4>
                <p className={`mt-0.5 text-[10px] ${isDay ? 'text-stone-500' : 'text-slate-400'}`}>
                  {b.authorPersona}
                </p>
                <p className={`mt-2 text-[11px] leading-relaxed ${isDay ? 'text-stone-700' : 'text-slate-300'}`}>
                  “{b.excerpt}”
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-amber-500/12 pt-2">
                  <span className={`line-clamp-1 text-[10px] ${isDay ? 'text-amber-800' : 'text-amber-200/90'}`}>
                    {b.warmTakeaway}
                  </span>
                  <a
                    href={b.zhihuSearchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold ${
                      isDay ? 'text-sky-700 hover:text-sky-900' : 'text-sky-300 hover:text-sky-200'
                    }`}
                  >
                    知乎原帖
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'trace' && (
          <div className="space-y-2.5">
            <div className="sanctuary-card rounded-2xl p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className={`font-semibold ${isDay ? 'text-stone-900' : 'text-[#faf3e8]'}`}>
                  当前运行模式
                </span>
                <span className="rounded-full border border-teal-400/35 bg-teal-400/12 px-2 py-0.5 text-[10px] font-semibold text-teal-400">
                  {modeLabel}
                </span>
              </div>
              <p className={`mt-1.5 text-[11px] leading-relaxed ${isDay ? 'text-stone-600' : 'text-slate-400'}`}>
                系统优先运行独立确定性危机安全引擎，随后并行融合 `zhihu-cli` 站内检索与魔搭 LLM 四阶段 CBT 对话框架；零配置评审环境下自动启用本地临床语料保底。
              </p>
            </div>

            {pipelineTrace.length > 0 ? (
              pipelineTrace.map((t) => (
                <div key={t.step} className="sanctuary-card rounded-2xl p-3 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${isDay ? 'text-amber-900' : 'text-amber-200'}`}>
                      {t.step}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{t.durationMs}ms</span>
                  </div>
                  <p className="mt-0.5 font-medium text-teal-400">{t.module}</p>
                  <p className={`mt-1 leading-relaxed ${isDay ? 'text-stone-600' : 'text-slate-400'}`}>
                    {t.summary}
                  </p>
                </div>
              ))
            ) : (
              <div className="sanctuary-card rounded-2xl p-3.5 text-xs text-slate-400">
                发送第一条倾诉后，这里将实时呈现 BME 危机护栏、知乎开放能力检索与四阶段 CBT 合成的毫秒级链路追踪。
              </div>
            )}

            <button
              type="button"
              onClick={onOpenPhq4}
              className="sanctuary-card flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition hover:border-amber-400/45"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                打开国际验证 PHQ-4 情绪轻自评
              </span>
              <span className="text-[10px] text-amber-400">1 分钟 →</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. PINNED BOTTOM HEALING LETTER CALL-TO-ACTION */}
      <div className="mt-3 shrink-0 border-t border-amber-500/15 pt-3">
        <button
          type="button"
          onClick={onOpenLetter}
          className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-amber-300/20 via-amber-400/15 to-teal-300/20 px-4 py-2.5 text-left ring-1 ring-amber-300/35 transition hover:brightness-110"
        >
          <div className="flex items-center gap-2.5">
            <Feather className="h-4 w-4 text-amber-400" />
            <div>
              <div className={`text-xs font-bold ${isDay ? 'text-stone-900' : 'text-[#faf3e8]'}`}>
                封存《今夜心屿回信》手账海报
              </div>
              <div className={`text-[10px] ${isDay ? 'text-stone-600' : 'text-amber-100/75'}`}>
                定格松绑后的平衡念头与知乎微光 · 一键保存 PNG
              </div>
            </div>
          </div>
          <span className="rounded-lg bg-amber-300 px-2.5 py-1 text-[11px] font-bold text-slate-950">
            生成
          </span>
        </button>
      </div>
    </aside>
  );
};
