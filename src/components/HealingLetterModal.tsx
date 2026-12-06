import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Feather, X } from 'lucide-react';
import type { CounselorReplyPayload } from '../clinical/types';

interface HealingLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  latestState: CounselorReplyPayload;
  releasedCount: number;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  let line = '';
  let cy = y;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

export const HealingLetterModal: React.FC<HealingLetterModalProps> = ({
  isOpen,
  onClose,
  latestState,
  releasedCount,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 1240;
    canvas.width = W;
    canvas.height = H;

    // Deep Warm Harbor Night Backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0d1624');
    bg.addColorStop(0.55, '#162235');
    bg.addColorStop(1, '#0e1726');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Warm Desk Lamp Halo
    const lamp = ctx.createRadialGradient(180, 180, 20, 180, 180, 380);
    lamp.addColorStop(0, 'rgba(245, 185, 113, 0.28)');
    lamp.addColorStop(1, 'rgba(245, 185, 113, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, W, H);

    // Warm Cream Stationery Paper Frame
    ctx.fillStyle = '#fbf6ee';
    ctx.fillRect(58, 62, W - 116, H - 124);
    ctx.strokeStyle = '#d4a056';
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 76, W - 144, H - 152);

    // Subtle vintage corner ornament accents
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
    ctx.lineWidth = 2;
    const corner = 24;
    const corners = [
      [82, 86, 1, 1],
      [W - 82, 86, -1, 1],
      [82, H - 86, 1, -1],
      [W - 82, H - 86, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * corner);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * corner, cy);
      ctx.stroke();
    }

    // Subtle horizontal stationery guide rules behind letter text
    ctx.strokeStyle = 'rgba(212, 160, 86, 0.14)';
    ctx.lineWidth = 1;
    for (let ly = 336; ly <= 470; ly += 44) {
      ctx.beginPath();
      ctx.moveTo(112, ly);
      ctx.lineTo(W - 112, ly);
      ctx.stroke();
    }

    // Header
    ctx.fillStyle = '#b45309';
    ctx.font = '600 20px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillText('MINDHARBOR · 看山心屿驻岛回信', 112, 144);

    ctx.fillStyle = '#64748b';
    ctx.font = '400 18px "Noto Sans SC", sans-serif';
    ctx.fillText('清华大学 BME × 知乎黑客松 S3 湾区共创季', 112, 178);

    // Horizontal Gold Hairline
    ctx.strokeStyle = 'rgba(212, 160, 86, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(112, 204);
    ctx.lineTo(W - 112, 204);
    ctx.stroke();

    // Salutation
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 32px "Noto Serif SC", Georgia, serif';
    ctx.fillText(latestState.letterDraft.salutation, 112, 268);

    // Letter Body
    ctx.fillStyle = '#334155';
    ctx.font = '500 25px "Noto Serif SC", "Noto Sans SC", serif';
    let nextY = wrapText(ctx, latestState.letterDraft.body, 112, 326, W - 224, 44);

    // Emotion & CBT Badge Strip
    nextY += 24;
    ctx.fillStyle = '#f3eadb';
    ctx.fillRect(112, nextY, W - 224, 150);
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.25)';
    ctx.strokeRect(112, nextY, W - 224, 150);

    ctx.fillStyle = '#92400e';
    ctx.font = '600 20px "Noto Sans SC", sans-serif';
    ctx.fillText(
      `今夜被看见的情绪：${latestState.emotions.map((e) => `${e.label} ${e.weight}%`).join(' · ')}`,
      140,
      nextY + 46
    );
    ctx.fillStyle = '#0f766e';
    ctx.font = '600 21px "Noto Sans SC", sans-serif';
    wrapText(
      ctx,
      `今夜松绑的一句平衡念头（已松绑 ${Math.max(1, releasedCount)} 条）：「${latestState.letterDraft.unpackedThought}」`,
      140,
      nextY + 86,
      W - 280,
      32
    );

    // Zhihu Universality Light Box
    nextY += 186;
    ctx.fillStyle = '#152236';
    ctx.fillRect(112, nextY, W - 224, 195);
    ctx.fillStyle = '#f5b971';
    ctx.font = '600 19px "Noto Sans SC", sans-serif';
    ctx.fillText(`来自知乎「${latestState.themeLabel}」的同频微光`, 144, nextY + 44);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 25px "Noto Serif SC", serif';
    wrapText(ctx, `“${latestState.letterDraft.zhihuLightQuote}”`, 144, nextY + 92, W - 288, 40);

    // Tomorrow's Tiny Care Anchor
    nextY += 235;
    ctx.fillStyle = '#0f766e';
    ctx.font = '700 21px "Noto Sans SC", sans-serif';
    ctx.fillText('明天善待自己的一件微小事', 112, nextY);
    ctx.fillStyle = '#334155';
    ctx.font = '500 22px "Noto Sans SC", sans-serif';
    wrapText(ctx, latestState.letterDraft.tomorrowTinyCare, 112, nextY + 38, W - 224, 34);

    // Signature Footer + Artisanal Cinnabar Wax Seal Stamp (心屿印)
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 18px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillText(new Date().toLocaleDateString('zh-CN'), 112, H - 114);
    ctx.fillStyle = '#78350f';
    ctx.font = '700 22px "Noto Serif SC", serif';
    ctx.fillText('—— 驻岛心理师 · 刘看山 敬上', W - 460, H - 114);

    // Wax Seal Circle
    const sealX = W - 142;
    const sealY = H - 124;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#b45309';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sealX, sealY, 27, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 16px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('心屿', sealX, sealY + 6);
    ctx.textAlign = 'start';
  }, [isOpen, latestState, releasedCount]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `mind-harbor-letter-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const shareCopy = `今晚在清华 BME 团队的知乎黑客松 S3 作品「看山心屿 MindHarbor」里和心理师刘看山聊了会儿天 🕯️🦊\n它没有急着灌鸡汤，而是先温柔拆解了我心里的复合情绪、帮我亲手松绑了一个苛刻的念头，还递给我一句来自知乎同路人的微光：\n「${latestState.letterDraft.zhihuLightQuote}」\n#知乎黑客松S3 #湾区共创季 #看山心屿`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="sanctuary-modal relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Feather className="h-5 w-5 text-amber-300" />
            <h3 className="font-serif-warm text-lg font-semibold text-[#faf3e8]">
              今夜心屿回信 · 专属疗愈手账
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="关闭回信"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-[1fr_240px]">
          <div className="overflow-hidden rounded-2xl border border-amber-200/25 bg-[#0a121f]">
            <canvas ref={canvasRef} className="h-auto w-full" />
          </div>
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-3 text-xs text-slate-300">
              <div className="rounded-2xl border border-amber-300/25 bg-amber-300/10 p-3">
                <p className="font-semibold text-amber-200">把今夜的温柔带回明天</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  保存这张高清手账卡片，或把这句知乎同频微光分享出去，也许正好接住另一个深夜失眠的人。
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/25 p-3 text-[11px] leading-relaxed text-slate-300">
                {shareCopy}
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-teal-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:brightness-105"
              >
                <Download className="h-4 w-4" />
                保存高清 PNG 回信
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200/25 bg-white/5 px-4 py-2.5 text-sm font-medium text-amber-100 transition hover:bg-white/10"
              >
                {copied ? <Check className="h-4 w-4 text-teal-300" /> : <Copy className="h-4 w-4" />}
                {copied ? '已复制分享文案' : '复制知乎想法分享文案'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
