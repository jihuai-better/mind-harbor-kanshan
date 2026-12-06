import { useState, useEffect, useRef } from "react";
import { Download, Mail } from "lucide-react";
import { shortQuote } from "../data/postoffice";

interface Props {
  first: string;
  body: string;
  note: string;
  mood: string;
  care: string;
}
function drawLines(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lh: number,
) {
  let line = "";
  for (const ch of text) {
    if (c.measureText(line + ch).width > width && line) {
      c.fillText(line, x, y);
      y += lh;
      line = "";
    }
    line += ch;
  }
  if (line) c.fillText(line, x, y);
  return y + lh;
}
export function IslandPostcard({ first, body, note, mood, care }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [include, setInclude] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    setReady(false);
    const paint = (art?: HTMLImageElement) => {
      if (cancelled) return;
      ctx.fillStyle = "#fbf7ea";
      ctx.fillRect(0, 0, 920, 1100);
      ctx.fillStyle = "#144c4b";
      ctx.fillRect(0, 0, 920, 240);
      if (art) ctx.drawImage(art, 0, 0, 920, 240);
      ctx.fillStyle = "#fff6d9";
      ctx.font = "bold 42px SimSun, serif";
      ctx.fillText("来自心屿的回信", 54, 99);
      ctx.font = "16px Georgia, serif";
      ctx.fillText("M I N D H A R B O R   P O S T", 56, 140);
      ctx.fillStyle = "#6f7769";
      ctx.font = '21px "Microsoft YaHei", sans-serif';
      ctx.fillText(
        new Date().toLocaleDateString("zh-CN") + "  ·  心屿夜邮局",
        60,
        300,
      );
      ctx.fillStyle = "#173f3b";
      ctx.font = "bold 34px SimSun, serif";
      ctx.fillText("给今天的你，", 60, 380);
      ctx.font = '27px "Microsoft YaHei", sans-serif';
      const prose = include
        ? "你说过：「" + shortQuote(first, 45) + "」"
        : body;
      let y = drawLines(ctx, shortQuote(prose, 100), 60, 446, 795, 44);
      y = Math.max(620, y + 30);
      ctx.fillStyle = "#dbe7d9";
      ctx.fillRect(55, y - 28, 810, 144);
      ctx.fillStyle = "#486257";
      ctx.font = '20px "Microsoft YaHei", sans-serif';
      ctx.fillText(note ? "你选进回信的一句" : "看山留给你的一句", 78, y + 8);
      ctx.fillStyle = "#164e43";
      ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
      drawLines(
        ctx,
        shortQuote(note || "今天的话，写到这里也可以。", 56),
        78,
        y + 57,
        755,
        36,
      );
      ctx.fillStyle = "#344e45";
      ctx.font = '23px "Microsoft YaHei", sans-serif';
      drawLines(ctx, "明天的小事　" + shortQuote(care, 54), 60, 855, 790, 36);
      ctx.fillStyle = "#697769";
      ctx.font = '20px "Microsoft YaHei", sans-serif';
      ctx.fillText(
        mood ? "我标记的心情 · " + mood : "看山心屿 · 私人明信片",
        60,
        1011,
      );
      ctx.fillStyle = "#a94d38";
      ctx.font = "bold 32px SimSun, serif";
      ctx.fillText("刘看山 寄", 696, 1015);
      setReady(true);
    };
    const art = new Image();
    art.onload = () => paint(art);
    art.onerror = () => paint();
    art.src = import.meta.env.BASE_URL + "harbor-night.webp";
    return () => {
      cancelled = true;
    };
  }, [first, body, note, mood, care, include]);
  return (
    <div className="postcard-grid">
      <canvas
        aria-label="本次对话生成的心屿明信片"
        ref={ref}
        width="920"
        height="1100"
      />
      <section>
        <Mail className="accent-icon" />
        <h3>把这一句带走</h3>
        <p>明信片只在当前设备生成。保存后，即使关掉这个页面，也能再读一遍。</p>
        <label className="check-row">
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => setInclude(e.target.checked)}
          />
          附上我的第一句原话
        </label>
        <button
          className="primary"
          disabled={!ready}
          onClick={() => {
            const a = document.createElement("a");
            a.href = ref.current!.toDataURL("image/png");
            a.download = "看山心屿-我的回信.png";
            a.click();
          }}
        >
          <Download />
          保存明信片 PNG
        </button>
      </section>
    </div>
  );
}
