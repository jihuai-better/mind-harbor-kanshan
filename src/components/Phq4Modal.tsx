import React, { useState } from 'react';
import { ClipboardCheck, Sparkles, X } from 'lucide-react';
import { scorePhq4 } from '../clinical/cbtEngine';
import type { Phq4Assessment } from '../clinical/types';

interface Phq4ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBringToCounselor: (summaryPrompt: string) => void;
}

const PHQ4_QUESTIONS = [
  { id: 0, domain: 'GAD-2 焦虑觉察', text: '感到紧张、焦虑或心神不宁，难以放松' },
  { id: 1, domain: 'GAD-2 焦虑觉察', text: '无法停止或控制反复担忧（脑子停不下来）' },
  { id: 2, domain: 'PHQ-2 情绪低落觉察', text: '做事时提不起劲，对平时喜欢的事失去兴趣' },
  { id: 3, domain: 'PHQ-2 情绪低落觉察', text: '感到心情低落、沮丧或提不起希望' },
];

const FREQUENCY_OPTIONS = [
  { score: 0, label: '完全没有' },
  { score: 1, label: '有几天' },
  { score: 2, label: '一半以上天数' },
  { score: 3, label: '几乎每天' },
];

export const Phq4Modal: React.FC<Phq4ModalProps> = ({
  isOpen,
  onClose,
  onBringToCounselor,
}) => {
  const [answers, setAnswers] = useState<[number, number, number, number]>([1, 1, 1, 0]);
  const [result, setResult] = useState<Phq4Assessment | null>(null);

  if (!isOpen) return null;

  const setAnswer = (idx: number, val: number) => {
    setAnswers((prev) => {
      const next: [number, number, number, number] = [...prev] as [number, number, number, number];
      next[idx] = val;
      return next;
    });
  };

  const handleEvaluate = () => {
    setResult(scorePhq4(answers));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="sanctuary-modal relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-amber-200/15 pb-3">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-warm text-lg font-semibold text-[#faf3e8]">
                1 分钟柔光情绪轻自评（PHQ-4 国际量表）
              </h3>
              <p className="text-[11px] text-slate-400">
                回忆过去两周的真实感受 · 仅作自我觉察参考，绝不贴标签或构成医疗诊断
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="关闭轻自评"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {PHQ4_QUESTIONS.map((q) => (
            <div key={q.id} className="sanctuary-card rounded-2xl p-3.5">
              <div className="mb-1 text-[10px] font-medium text-amber-200/80">{q.domain}</div>
              <p className="text-xs font-medium text-[#faf3e8]">
                {q.id + 1}. {q.text}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {FREQUENCY_OPTIONS.map((opt) => {
                  const active = answers[q.id] === opt.score;
                  return (
                    <button
                      key={opt.score}
                      type="button"
                      onClick={() => {
                        setAnswer(q.id, opt.score);
                        setResult(null);
                      }}
                      className={`rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                        active
                          ? 'border-amber-300/60 bg-amber-300/20 text-amber-100'
                          : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {!result ? (
            <button
              type="button"
              onClick={handleEvaluate}
              className="w-full rounded-2xl bg-gradient-to-r from-amber-300 to-teal-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-105"
            >
              查看我的情绪天气报告
            </button>
          ) : (
            <div className="space-y-3 rounded-2xl border border-amber-300/35 bg-amber-400/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif-warm text-base font-semibold text-white">
                  {result.severityLabel}
                </span>
                <span className="rounded-full bg-black/30 px-3 py-1 font-mono text-xs text-amber-200">
                  PHQ-4 总分 {result.totalScore}/12（焦虑 {result.anxietyScore} · 低落{' '}
                  {result.depressionScore}）
                </span>
              </div>
              <p className="text-xs leading-relaxed text-amber-50/90">{result.warmGuidance}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onBringToCounselor(
                      `我刚做完 PHQ-4 情绪自评（总分 ${result.totalScore}/12，焦虑 ${result.anxietyScore}/6，低落 ${result.depressionScore}/6，状态偏「${result.severityLabel}」）。最近确实有些撑不住和担心，想和看山慢慢聊聊。`
                    );
                    onClose();
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-teal-300 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
                >
                  <Sparkles className="h-4 w-4" />
                  带着这份觉察 · 让看山温柔陪我聊
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
