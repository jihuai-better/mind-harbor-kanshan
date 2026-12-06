import { useEffect, useRef, useState, type FormEvent } from "react";
import { InkIcon } from "./components/InkIcon";
import type { ChatMessage } from "./clinical/types";
import { CRISIS_HOTLINES } from "./clinical/cbtEngine";
import { HarborAmbientAudio } from "./clinical/ambientAudio";
import { communityPages } from "./data/reading";
import { STARTER_STORIES } from "./data/zhihuBeacons";
import { scenes, shortQuote, type Pace } from "./data/postoffice";
import { sendLetter, type IslandReply } from "./services/counselorService";
import { warmModel } from "./services/islandModel";
import { IslandDialog } from "./components/IslandDialog";
import { IslandCheckin } from "./components/IslandCheckin";
import { printAsset, type StampId } from "./data/postage";
import { IslandPostcard } from "./components/IslandPostcard";

type Panel =
  | "about"
  | "letter"
  | "settings"
  | "help"
  | "checkin"
  | "reset"
  | null;
type SpeechInput = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
const avatarsrc = printAsset("stamp-kanshan");
const sceneStyles = ["sage", "clay", "honey", "lilac"];
const modalTitles = {
  about: "关于看山心屿",
  letter: "我的心屿回信",
  settings: "海岛设置",
  help: "此刻需要真人支持",
  checkin: "近两周的心情 · PHQ-4",
  reset: "开始一封新的来信？",
};
const moods = ["有点累", "闷闷的", "不安", "松了一些", "还说不清"];
function Avatar({ stamp = false }: { stamp?: boolean }) {
  return (
    <span className={stamp ? "fox-stamp" : "fox-avatar"} aria-hidden="true">
      <img src={stamp ? avatarsrc : printAsset("portrait")} alt="" />
    </span>
  );
}
function PaceChoice({
  pace,
  change,
}: {
  pace: Pace;
  change: (p: Pace) => void;
}) {
  return (
    <div className="pace" aria-label="选择陪伴方式">
      <button
        type="button"
        aria-pressed={pace === "listen"}
        onClick={() => change("listen")}
      >
        <InkIcon name="message" />
        先听我说
      </button>
      <button
        type="button"
        aria-pressed={pace === "reflect"}
        onClick={() => change("reflect")}
      >
        <InkIcon name="compass" />
        陪我理一理
      </button>
    </div>
  );
}
export function App() {
  const [home, setHome] = useState(true),
    [panel, setPanel] = useState<Panel>(null),
    [pace, setPace] = useState<Pace>("listen");
  const [draft, setDraft] = useState(""),
    [messages, setMessages] = useState<ChatMessage[]>([]),
    [reply, setReply] = useState<IslandReply | null>(null),
    [busy, setBusy] = useState(false);
  const [note, setNote] = useState(""),
    [editing, setEditing] = useState(false),
    [noteDraft, setNoteDraft] = useState(""),
    [mood, setMood] = useState("");
  const [tab, setTab] = useState<"notes" | "reading">("notes"),
    [night, setNight] = useState(false),
    [sound, setSound] = useState(false),
    [speak, setSpeak] = useState(false),
    [mic, setMic] = useState(false),
    [status, setStatus] = useState("");
  const [stamp, setStamp] = useState<StampId>("light");
  const [includeQuote, setIncludeQuote] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null),
    log = useRef<HTMLDivElement>(null),
    audio = useRef<HarborAmbientAudio | null>(null),
    voice = useRef<SpeechInput | null>(null),
    lock = useRef(false),
    epoch = useRef(0),
    readingEnabled = useRef(false);
  useEffect(() => {
    warmModel();
    return () => {
      epoch.current++;
      audio.current?.stop();
      voice.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, home, busy]);
  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(""), 3800);
    return () => clearTimeout(t);
  }, [status]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [home]);
  function changePace(p: Pace) {
    setPace(p);
  }
  function focusInput() {
    setHome(!messages.length);
    requestAnimationFrame(() => {
      input.current?.focus({ preventScroll: true });
      input.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "center",
      });
    });
  }
  async function send(value = draft) {
    const text = value.trim().slice(0, 1200);
    if (!text || lock.current) return;
    voice.current?.stop();
    lock.current = true;
    const ticket = ++epoch.current;
    const before = messages;
    setBusy(true);
    setHome(false);
    setDraft("");
    setPanel(null);
    setMessages([
      ...before,
      { role: "user", id: "u" + ticket, timestamp: Date.now(), text },
    ]);
    try {
      const out = await sendLetter(text, before, pace, reply?.scene);
      if (ticket !== epoch.current) return;
      setReply(out);
      setMessages((v) => [
        ...v,
        {
          role: "counselor",
          id: "c" + ticket,
          timestamp: Date.now(),
          text: out.body,
          reflectionPrompt: out.prompt,
          isCrisisSupport: out.urgent,
        },
      ]);
      if (out.urgent) {
        setEditing(false);
        setTab("notes");
      }
      if (readingEnabled.current && "speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(out.body + " " + out.prompt);
        u.lang = "zh-CN";
        window.speechSynthesis.speak(u);
      }
    } catch {
      if (ticket === epoch.current) {
        setMessages(before);
        setDraft(text);
        setStatus("这封信未发出，原文已放回输入框。");
      }
    } finally {
      if (ticket === epoch.current) {
        lock.current = false;
        setBusy(false);
      }
    }
  }
  function reset() {
    epoch.current++;
    lock.current = false;
    voice.current?.stop();
    window.speechSynthesis?.cancel();
    setBusy(false);
    setReply(null);
    setMessages([]);
    setNote("");
    setNoteDraft("");
    setStamp("light");
    setIncludeQuote(false);
    setMood("");
    setTab("notes");
    setEditing(false);
    setPanel(null);
    setHome(true);
    setDraft("");
    setPace("listen");
  }
  function toggleSound() {
    audio.current ??= new HarborAmbientAudio();
    if (sound) {
      audio.current.stop();
      setSound(false);
    } else if (audio.current.start()) setSound(true);
    else setStatus("这台设备暂时无法播放海浪声。");
  }
  function toggleSpeech() {
    const enabled = !speak;
    if (!enabled) window.speechSynthesis?.cancel();
    readingEnabled.current = enabled;
    setSpeak(enabled);
  }
  function toggleMic() {
    if (mic) {
      voice.current?.stop();
      return;
    }
    const api = window as unknown as {
      SpeechRecognition?: new () => SpeechInput;
      webkitSpeechRecognition?: new () => SpeechInput;
    };
    const Impl = api.SpeechRecognition || api.webkitSpeechRecognition;
    if (!Impl) {
      setStatus("当前浏览器没有语音输入，可以直接打字。");
      return;
    }
    try {
      const rec = new Impl();
      const prefix = draft;
      rec.lang = "zh-CN";
      rec.interimResults = true;
      rec.onresult = (e) => {
        setDraft(
          (
            prefix +
            Array.from(e.results)
              .map((r) => r[0]?.transcript ?? "")
              .join("")
          ).slice(0, 1200),
        );
      };
      rec.onend = () => setMic(false);
      rec.onerror = () => {
        setMic(false);
        setStatus("未收到语音，请检查麦克风权限。");
      };
      voice.current = rec;
      rec.start();
      setMic(true);
    } catch {
      setMic(false);
      setStatus("麦克风暂不可用。");
    }
  }
  function composer(landing = false) {
    return (
      <form
        className={landing ? "letter-form" : "chat-form"}
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          ref={input}
          aria-label="写给看山的来信"
          value={draft}
          maxLength={1200}
          rows={landing ? 2 : 1}
          placeholder={
            landing ? "看山，今天我想说……" : "想说什么，就从这里写下……"
          }
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (
              (e.ctrlKey || e.metaKey) &&
              e.key === "Enter" &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <div className="form-foot">
          <button
            type="button"
            className={"quiet mic" + (mic ? " on" : "")}
            aria-label={mic ? "停止语音输入" : "语音输入"}
            onClick={toggleMic}
          >
            <InkIcon name="mic" />
            {mic ? "正在听" : "语音"}
          </button>
          <button
            className="primary"
            disabled={!draft.trim() || busy}
            type="submit"
          >
            {landing ? "寄给看山" : "寄出"}
            <InkIcon name="send" />
          </button>
        </div>
      </form>
    );
  }
  const letters = messages.filter((m) => m.role === "user");
  const hasSession = letters.length > 0;
  const safe = reply?.urgent;
  const community = reply ? communityPages[reply.scene.id] : undefined;
  function helpBody() {
    return (
      <div className="help-body">
        <p>
          如果你或身边的人正处于紧迫危险，请联系当地急救服务，或请身边可信任的人陪你前往急诊。
        </p>
        <div className="resource">
          <InkIcon name="help" />
          <div>
            <b>{CRISIS_HOTLINES[0].name}</b>
            <p>中国大陆心理援助资源</p>
          </div>
          <a className="primary" href={"tel:" + CRISIS_HOTLINES[0].phone}>
            {CRISIS_HOTLINES[0].phone}
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className={"island " + (night ? "night" : "day")}>
      <header className="mast">
        <div className="mast-inner">
          <button
            className="brand"
            aria-label="看山心屿首页"
            onClick={() => setHome(true)}
          >
            <span className="brand-icon"><img src={avatarsrc} alt="" /></span>
            <span>
              看山心屿<small>MindHarbor</small>
            </span>
          </button>
          <nav aria-label="主导航">
            <button
              className={!panel ? "active" : ""}
              onClick={() => setHome(!hasSession)}
            >
              <InkIcon name="mail" />
              夜邮局
            </button>
            <button
              className={panel === "letter" ? "active" : ""}
              onClick={() => setPanel("letter")}
            >
              <InkIcon name="nib" />
              我的回信
            </button>
            <button className={"nav-about" + (panel === "about" ? " active" : "")} onClick={() => setPanel("about")}>
              <InkIcon name="compass" />
              关于心屿
            </button>
          </nav>
          <div className="mast-tools">
            <button
              className={"sound" + (sound ? " on" : "")}
              aria-pressed={sound}
              aria-label={sound ? "关闭海浪声" : "开启海浪声"}
              onClick={toggleSound}
            >
              <InkIcon name="audio" />
              <span>{sound ? "海浪声已开" : "海浪声"}</span>
            </button>
            <button
              className="icon-btn"
              aria-label="海岛设置"
              onClick={() => setPanel("settings")}
            >
              <InkIcon name="settings" />
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        {home ? (
          <>
            <section
              className="harbor-hero"
              style={{
                backgroundImage:
                  "url(" + printAsset("harbor-counter") + ")",
              }}
            >
              <div className="hero-copy">
                <span className="on-duty">
                  <i />
                  AI 陪伴 · 刘看山值班
                </span>
                <h1>
                  把心事，
                  <br />
                  寄来海岛。
                </h1>
                <p>
                  给今天的自己留一点空白。
                  <br className="mobile-br" />
                  岛上有灯，看山在听。
                </p>
                <button className="hero-cta" onClick={focusInput}>
                  {hasSession ? "回到这封来信" : "写下第一句"}
                  <InkIcon name="arrow" />
                </button>
              </div>

            </section>
            <div className="landing-grid">
              <section className="scene-section" id="scenes">
                <div className="section-title">
                  <div>
                    <span className="overline">来信情境</span>
                    <h2>今天，想从哪里说起？</h2>
                  </div>
                  <span className="corner-mark" aria-hidden="true">
                    <InkIcon name="compass" />
                  </span>
                </div>
                <div className="scene-list">
                  {scenes.slice(0, 4).map((s, i) => {
                    return (
                      <button
                        className={"scene " + sceneStyles[i]}
                        key={s.id}
                        disabled={busy}
                        onClick={() => {
                          if (hasSession) {
                            setHome(false);
                            setDraft(STARTER_STORIES[i].openingMessage);
                            requestAnimationFrame(() => input.current?.focus());
                          } else void send(STARTER_STORIES[i].openingMessage);
                        }}
                      >
                        <span className="scene-kind">
                          {s.short}
                        </span>
                        <b>{s.title}</b>
                        <span className="scene-sub">{s.snippet}</span>
                        <InkIcon name="arrow" className="scene-arrow" />
                      </button>
                    );
                  })}
                </div>
              </section>
              <section className="desk">
                <div className="desk-top">
                  <div>
                    <span className="overline">私人信笺</span>
                    <h2>写给刘看山</h2>
                  </div>
                  <Avatar stamp />
                </div>
                <PaceChoice pace={pace} change={changePace} />
                {composer(true)}
              </section>
            </div>
          </>
        ) : (
          <>
            <div className="session-heading">
              <button className="quiet" onClick={() => setHome(true)}>
                <InkIcon name="back" />
                回到夜邮局
              </button>
              <button
                className="quiet"
                disabled={busy}
                onClick={() => setPanel("reset")}
              >
                <InkIcon name="nib" />
                新来信
              </button>
            </div>
            <div className="session-grid">
              <section className="conversation">
                <header className="chat-title">
                  <Avatar />
                  <div>
                    <span className="overline">心屿夜邮局</span>
                    <h1>与刘看山通信</h1>
                  </div>
                  <span className="local-mode">
                    {reply?.model ?? "正在收信"}
                  </span>
                </header>
                <div
                  className="dialog-log"
                  ref={log}
                  role="log"
                  aria-live="polite"
                >
                  {messages.map((m) => (
                    <div key={m.id} className={"bubble-row " + m.role}>
                      <small>
                        {m.role === "user" ? "我的来信" : "刘看山回信"}
                      </small>
                      <div className="bubble">
                        {m.text.replace(/\*\*/g, "")}
                        {m.reflectionPrompt && <p>{m.reflectionPrompt}</p>}
                      </div>
                    </div>
                  ))}
                  {busy && (
                    <p role="status" className="writing">
                      看山正在读信…
                    </p>
                  )}
                </div>
                {safe ? (
                  <div className="urgent-banner">
                    <InkIcon name="help" />
                    <span>此刻优先联系真人支持。</span>
                    <button onClick={() => setPanel("help")}>
                      打开求助资源 <InkIcon name="arrow" />
                    </button>
                  </div>
                ) : (
                  <div className="suggestions">
                    {!busy &&
                      reply?.suggestions.slice(0, 2).map((t) => (
                        <button key={t} onClick={() => void send(t)}>
                          {t}
                          <InkIcon name="arrow" />
                        </button>
                      ))}
                  </div>
                )}
                <div className="chat-controls">
                  <PaceChoice pace={pace} change={changePace} />
                  {composer()}
                </div>
              </section>
              <aside className="session-desk">
                <div className="section-title">
                  <div>
                    <span className="overline">随信手记</span>
                    <h2>我的信笺</h2>
                  </div>
                  <InkIcon name="mail" />
                </div>
                {safe ? (
                  <section className="side-card">
                    <h3>先照顾当下的安全</h3>
                    {helpBody()}
                  </section>
                ) : (
                  <>
                    <div className="desk-tabs">
                      <button
                        aria-pressed={tab === "notes"}
                        onClick={() => setTab("notes")}
                      >
                        <InkIcon name="nib" />
                        随手记
                      </button>
                      <button
                        aria-pressed={tab === "reading"}
                        onClick={() => setTab("reading")}
                      >
                        <InkIcon name="book" />
                        知乎微光
                      </button>
                    </div>
                    {tab === "notes" ? (
                      <>
                        <div className="side-card">
                          <h3>我此刻的心情</h3>
                          <p>愿意的话，选一个贴近自己的词。</p>
                          <div className="moods">
                            {moods.map((m) => (
                              <button
                                aria-pressed={mood === m}
                                className={mood === m ? "selected" : ""}
                                key={m}
                                onClick={() => setMood(mood === m ? "" : m)}
                              >
                                {m === mood && <InkIcon name="check" />}
                                {m}
                              </button>
                            ))}
                          </div>
                        </div>
                        {pace === "listen" && !note && !editing ? (
                          <div className="folded-note">
                            <InkIcon name="nib" />
                            <div>
                              <h3>先把话说完</h3>
                              <p>这页手记可以空着。</p>
                              <button className="text-action" onClick={() => changePace("reflect")}>
                                我想整理一句话 <InkIcon name="arrow" />
                              </button>
                            </div>
                          </div>
                        ) : (
                        <div className="practice">
                          <span className="overline">换个角度 · CBT 练习</span>
                          <h3>给自己换一句话</h3>
                          {editing ? (
                            <>
                              <label htmlFor="rewrite">
                                写成你愿意相信的版本
                              </label>
                              <textarea
                                id="rewrite"
                                autoFocus
                                maxLength={56}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                              />
                              <div className="edit-actions">
                                <button
                                  className="quiet"
                                  onClick={() => setEditing(false)}
                                >
                                  取消
                                </button>
                                <button
                                  className="primary"
                                  disabled={!noteDraft.trim()}
                                  onClick={() => {
                                    setNote(noteDraft.trim());
                                    setEditing(false);
                                  }}
                                >
                                  <InkIcon name="check" />
                                  夹进回信
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <blockquote>
                                {note ||
                                  reply?.reframe ||
                                  "来信后，这里会留下一句话。"}
                              </blockquote>
                              <button
                                className="text-action"
                                disabled={!reply}
                                onClick={() => {
                                  setNoteDraft(note || reply?.reframe || "");
                                  setEditing(true);
                                }}
                              >
                                {note ? "修改我留下的这句" : "试着改写这句"}
                                <InkIcon name="arrow" />
                              </button>
                            </>
                          )}
                        </div>
                        )}
                      </>
                    ) : (
                      <div className="side-card reading">
                        <h3>换个角度读一读</h3>
                        <p>
                          {reply?.beacons.some(
                            (b) => b.sourceTag === "zhihu-cli",
                          )
                            ? "以下来自知乎实时检索。"
                            : "先读一则社区内容，也可以继续搜索相近的话题。"}
                        </p>
                        {community && (
                          <a
                            className="source-reading"
                            href={community.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>
                              <small>知乎原文</small>
                              {community.title}
                            </span>
                            <InkIcon name="external" />
                          </a>
                        )}
                        {reply?.beacons.length ? (
                          reply.beacons.slice(0, 2).map((b) => (
                            <a
                              key={b.id}
                              href={b.zhihuSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <span>
                                <small>
                                  {b.sourceTag === "zhihu-cli"
                                    ? "实时检索"
                                    : "站内搜索"}
                                </small>
                                {b.questionTitle}
                              </span>
                              <InkIcon name="external" />
                            </a>
                          ))
                        ) : (
                          <a
                            href="https://www.zhihu.com/search?type=content&q=日常情绪记录"
                            target="_blank"
                            rel="noreferrer"
                          >
                            日常情绪记录
                            <InkIcon name="external" />
                          </a>
                        )}
                      </div>
                    )}
                  </>
                )}
                <button
                  className="mail-button"
                  disabled={!reply}
                  onClick={() => setPanel("letter")}
                >
                  <InkIcon name="mail" />
                  查看我的回信
                  <InkIcon name="arrow" />
                </button>
              </aside>
            </div>
          </>
        )}
      </main>
      <footer className="footer">
        <span>
          <InkIcon name="mail" /> 看山心屿 · 知乎黑客松 S3
        </span>
        <div>
          <button onClick={() => setPanel("checkin")}><InkIcon name="book" />PHQ-4 轻自评</button>
          <button onClick={() => setPanel("help")}><InkIcon name="help" />真人支持</button>
          <button onClick={() => setPanel("about")}><InkIcon name="compass" />体验说明</button>
        </div>
      </footer>
      {status && (
        <div className="toast" role="status">
          {status}
        </div>
      )}
      {panel && (
        <IslandDialog
          title={modalTitles[panel]}
          onClose={() => setPanel(null)}
          wide={panel === "letter" && !!reply}
        >
          {panel === "letter" &&
            (reply ? (
              <IslandPostcard
                first={letters[0]?.text || ""}
                stamp={stamp}
                onStamp={setStamp}
                include={includeQuote}
                onInclude={setIncludeQuote}
                body={
                  reply.urgent
                    ? reply.letter
                    : reply.scene.id === "general"
                      ? "谢谢你愿意来信。想把哪句话留下，由你决定。"
                      : "这次你写到了「" +
                        reply.scene.short +
                        "」。" +
                        reply.scene.takeaway
                }
                mood={mood}
                note={reply.urgent ? "" : note}
                care={
                  reply.urgent
                    ? "联系一个现在可以陪在身边的人。"
                    : reply.scene.care
                }
              />
            ) : (
              <div className="empty">
                <InkIcon name="mail" />
                <h3>信封还空着</h3>
                <p>写下第一句后，看山会为这次对话准备一张私人明信片。</p>
                <button
                  className="primary"
                  onClick={() => {
                    setPanel(null);
                    focusInput();
                  }}
                >
                  去写第一句
                  <InkIcon name="arrow" />
                </button>
              </div>
            ))}
          {panel === "about" && (
            <div className="about">
              <p>
                看山心屿是一间由刘看山值班的夜邮局。在这里，你可以选陪伴的节奏，把一句话改成自己愿意相信的版本，再把它带走。
              </p>
              <h3>这封信怎样被读懂</h3>
              <p>
                评审静态版在设备上运行中文词向量检索，把来信同六类生活情境比对。匹配不清楚时会请你多说一点。回复来自编写的情境内容，系统不会推算你的情绪分数。
              </p>
              <h3>隐私与来源</h3>
              <p>
                静态版的文字和手记仅在当前页面内存中。语音输入使用浏览器语音服务。知乎阅读卡区分社区原文与站内搜索；心理自评仅供自我观察。
              </p>
              <p>
                刘看山参照知乎 S3 赛事素材绘制。邮票、按键、信纸与图标均取自本作使用图像生成工具制作的印刷图稿。语义模型采用{" "}
                <a
                  href="https://huggingface.co/minishlab/potion-multilingual-128M"
                  target="_blank"
                  rel="noreferrer"
                >
                  MinishLab Potion
                </a>{" "}
                的压缩中文子集。
              </p>
            </div>
          )}
          {panel === "help" && helpBody()}
          {panel === "checkin" && (
            <IslandCheckin
              onUse={(s) => {
                setPanel(null);
                setHome(false);
                void send(s);
              }}
            />
          )}
          {panel === "settings" && (
            <div className="settings-list">
              <button onClick={() => setNight(!night)}>
                {night ? <InkIcon name="sun" /> : <InkIcon name="moon" />}纸张主题{" "}
                <b>{night ? "深海夜色" : "晨光暖纸"}</b>
              </button>
              <button onClick={toggleSound}>
                <InkIcon name="audio" />
                海浪白噪音<b>{sound ? "已开启" : "已关闭"}</b>
              </button>
              <button
                disabled={!("speechSynthesis" in window)}
                onClick={toggleSpeech}
              >
                <InkIcon name="audio" />
                朗读看山回信<b>{speak ? "已开启" : "已关闭"}</b>
              </button>
              <button onClick={() => setPanel("checkin")}>
                <InkIcon name="book" />
                PHQ-4 轻自评
                <InkIcon name="arrow" />
              </button>
              <button onClick={() => setPanel("help")}>
                <InkIcon name="help" />
                真人支持
                <InkIcon name="arrow" />
              </button>
            </div>
          )}
          {panel === "reset" && (
            <div className="about">
              <p>
                当前来信和手记会从页面清空。想留下这段对话，可以先下载明信片。
              </p>
              <div className="edit-actions">
                <button className="outline-btn" onClick={() => setPanel(null)}>
                  继续这封
                </button>
                <button className="primary" onClick={reset}>
                  开始新来信
                </button>
              </div>
            </div>
          )}
        </IslandDialog>
      )}
    </div>
  );
}
export default App;
