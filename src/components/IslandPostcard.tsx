import { useEffect, useRef, useState } from "react";
import { postage, printAsset, type StampId } from "../data/postage";
import { shortQuote } from "../data/postoffice";
import { InkIcon } from "./InkIcon";

interface Props {
  first: string;
  body: string;
  note: string;
  mood: string;
  care: string;
  stamp: StampId;
  onStamp: (id: StampId) => void;
  include: boolean;
  onInclude: (value: boolean) => void;
}

const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
const book = '"STZhongsong", "Songti SC", "SimSun", serif';
const illustrations = new Map<string, Promise<HTMLImageElement>>();

function loadPrint(name: string) {
  let job = illustrations.get(name);
  if (!job) {
    const image = new Image();
    image.src = printAsset(name);
    job = image.decode().then(() => image).catch((error: unknown) => {
      illustrations.delete(name);
      throw error;
    });
    illustrations.set(name, job);
  }
  return job;
}

function writeLines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number, limit: number) {
  let line = "";
  let row = 1;
  for (const ch of text.replace(/\s+/g, " ").trim()) {
    if (line && ctx.measureText(line + ch).width > width) {
      if (row === limit) {
        while (line && ctx.measureText(line + "…").width > width) line = Array.from(line).slice(0, -1).join("");
        ctx.fillText(line + "…", x, y);
        return;
      }
      ctx.fillText(line, x, y);
      y += lineHeight;
      row++;
      line = "";
    }
    line += ch;
  }
  if (line) ctx.fillText(line, x, y);
}

// Keep the engraved corners in proportion when printing a wide panel from square stationery.
function drawMemo(ctx: CanvasRenderingContext2D, paper: HTMLImageElement) {
  const xs = [0, 23, paper.width - 23, paper.width];
  const ys = [0, 23, paper.height - 23, paper.height];
  const dx = [59, 77, 844, 862];
  const dy = [625, 643, 766, 784];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.drawImage(paper, xs[c], ys[r], xs[c+1]-xs[c], ys[r+1]-ys[r],
        dx[c], dy[r], dx[c+1]-dx[c], dy[r+1]-dy[r]);
    }
  }
}

export function IslandPostcard({ first, body, note, mood, care, stamp, onStamp, include, onInclude }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [painted, setPainted] = useState("");
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [date] = useState(() => new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" }));
  const stock = postage.find(p => p.id === stamp)!;
  const words = note || "今天的话，写到这里也可以。";
  const key = JSON.stringify([body, words, include ? first : "", mood, care, stamp, date]);

  useEffect(() => {
    let current = true;
    setError(false);
    const canvas = ref.current;
    Promise.all([loadPrint("postcard-stock"), loadPrint("stamp-" + stamp), loadPrint("skin-sage")]).then(([paper, seal, memo]) => {
      if (!current || !canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw Error("Canvas unavailable");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(paper, 0, 0, 920, 1100);

      ctx.fillStyle = "#233f39";
      ctx.font = "bold 48px " + book;
      ctx.fillText("来自心屿的回信", 68, 363);
      ctx.font = "20px " + font;
      ctx.fillStyle = "#536457";
      ctx.fillText(date + "  ·  心屿夜邮局", 70, 402);

      ctx.fillStyle = "#283d34";
      ctx.font = "bold 29px " + book;
      ctx.fillText("给今天的你，", 70, 478);
      ctx.font = "25px " + font;
      writeLines(ctx, body, 70, 531, 768, 39, 3);
      drawMemo(ctx, memo);
      ctx.fillStyle = "#42614f";
      ctx.font = "18px " + font;
      ctx.fillText(note ? "你选进回信的一句" : "看山留给你的一句", 90, 668);
      ctx.fillStyle = "#203f36";
      ctx.font = "bold 26px " + book;
      writeLines(ctx, words, 90, 710, 736, 35, 2);

      ctx.fillStyle = "#414f42";
      ctx.font = "22px " + font;
      writeLines(ctx, "明天的小事  ·  " + care, 70, 838, 620, 31, 2);
      if (include) {
        ctx.font = "20px " + font;
        writeLines(ctx, "我的第一句  ·  " + shortQuote(first, 40), 70, 906, 603, 28, 2);
      }
      ctx.fillStyle = "#59665a";
      ctx.font = "19px " + font;
      ctx.fillText(mood ? "我此刻的心情  ·  " + mood : "心屿夜邮局  ·  私人明信片", 70, 972);
      ctx.fillStyle = "#865437";
      ctx.font = "bold 25px " + book;
      ctx.fillText("刘看山 寄", 70, 1015);
      const sw = Math.round(163 * seal.width / seal.height);
      ctx.save();
      ctx.translate(764, 942);
      ctx.rotate(0.052);
      ctx.drawImage(seal, -sw/2, -86, sw, 163);
      ctx.restore();
      setPainted(key);
    }).catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [body, words, first, mood, care, stamp, include, note, date, key, attempt]);

  function download() {
    const canvas = ref.current;
    if (!canvas || key !== painted || error) return;
    canvas.toBlob(blob => {
      if (!blob) { setError(true); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "看山心屿-我的回信-" + stock.title + ".png";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }, "image/png");
  }

  return (
    <div className="postcard-grid">
      <canvas aria-label={"本次对话生成的心屿明信片，" + stock.description + "邮票"} ref={ref} width="920" height="1100" />
      <section>
        <h3>把这一句带走</h3>
        <p>这张明信片只在你的设备上制作。</p>
        <fieldset className="postage-picker">
          <legend>给今天的自己挑枚邮票</legend>
          <div>
            {postage.map(p => (
              <label key={p.id} className={p.id === stamp ? "chosen" : ""}>
                <input type="radio" name="postage" value={p.id} checked={p.id === stamp} onChange={() => onStamp(p.id)} />
                <img src={printAsset("stamp-" + p.id)} alt="" />
                <span>{p.title}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="check-row">
          <input type="checkbox" checked={include} onChange={e => onInclude(e.target.checked)} />
          附上我的第一句原话
        </label>
        <button className="primary save-card" disabled={painted !== key || error} onClick={download}>
          <InkIcon name="download" /> 保存明信片 PNG
        </button>
        {error && <p role="alert">回信图稿未能载入。<button className="text-action" onClick={() => setAttempt(a => a+1)}>重试</button></p>}
        <details className="printed-transcript">
          <summary>阅读明信片文字</summary>
          <p>{body}</p><blockquote>{words}</blockquote>
          <p>明天的小事 · {care}</p>
          {include && <p>我的第一句 · {shortQuote(first,40)}</p>}
          {mood && <p>我此刻的心情 · {mood}</p>}
        </details>
      </section>
    </div>
  );
}
