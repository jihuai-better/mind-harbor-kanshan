import {
  assessCrisisRisk,
  detectCognitiveDistortions,
} from "../clinical/cbtEngine";
import type {
  ChatMessage,
  CounselorReplyPayload,
  ZhihuBeaconCard,
} from "../clinical/types";
import {
  generalScene,
  scenes,
  shortQuote,
  type Pace,
  type Scene,
} from "../data/postoffice";
import { ZHIHU_BEACON_CLUSTERS } from "../data/zhihuBeacons";
import { probeScene } from "./islandModel";

export interface IslandReply {
  body: string;
  prompt: string;
  suggestions: string[];
  scene: Scene;
  urgent: boolean;
  model: string;
  beacons: ZhihuBeaconCard[];
  reframe: string;
  question: string;
  letter: string;
}
const greetings =
  /^(你好|嗨|哈喽|在吗|hi|hello|您好|试试)[呀啊嘛么吗？?！!。\s]*$/i;
const stopAsking = /不想说|先听我说|不用问|不想回答|别问|安静一会/;
const joy =
  /好开心|太开心|很开心|终于成功|拿到.{0,4}offer|好高兴|好消息|考上了|升职了|通过答辩/;
const gratitude =
  /^(谢谢|好多了|好一点了|感觉好多了|嗯嗯|谢谢你听我说)[你啦啊了。！!\s]*$/;
function localWords(
  text: string,
  prior: ChatMessage[],
  pace: Pace,
  scene: Scene,
) {
  const earlier = prior.filter((m) => m.role === "user");
  const latest = shortQuote(text);
  const changed =
    earlier.length > 0 && earlier[earlier.length - 1].text === text;
  if (greetings.test(text))
    return {
      body: "你好，我是看山。很高兴在岛上收到你的来信。今天有什么想聊的？",
      prompt: "",
      suggestions: ["我想分享一件开心的事", "有件小事一直放不下"],
    };
  if (stopAsking.test(text))
    return {
      body: "好，这里给你留着。想写多少都可以，也可以先安静一会儿。",
      prompt: "",
      suggestions: [],
    };
  if (joy.test(text))
    return {
      body:
        "「" +
        latest +
        "」——这份高兴也值得留一张明信片。听起来，这件事对你很有分量。",
      prompt: "最想把哪个瞬间记下来？",
      suggestions: ["我想记住听到消息时的那一刻"],
    };
  if (gratitude.test(text))
    return {
      body: "收到。我们可以先停在这里，也可以把你喜欢的一句话留进回信。",
      prompt: "",
      suggestions: [],
    };
  if (changed)
    return {
      body: "你又写了一次「" + latest + "」。我先在这里多停一会儿。",
      prompt: "",
      suggestions: [],
    };
  if (/先停在这里|想先慢慢讲|继续讲下去/.test(text))
    return {
      body: text.includes("停")
        ? "好，就先停在这里。等你想再说时，我们可以接着这封信写。"
        : "你接着写，我读着。先从那个最清楚的小细节说起也好。",
      prompt: "",
      suggestions: [],
    };
  if (text === scene.choice) {
    const follow: Record<string, string> = {
      "gba-loneliness":
        "那我先问你一句：今天累不累？有时真正想要的，是有人记得问，问完也肯留些时间听。",
      "imposter-academic":
        "准备了许久，却偏偏卡在汇报的那一刻，难怪回想起来会懊恼。你花在准备上的那些时间，并没有随着那几秒一起消失。",
      "family-boundary":
        "你其实已经想好了想说什么：先听我讲讲我的打算。这句话里，既有自己的主意，也给家人留了参与的位置。",
      "insomnia-anxiety":
        "脑子已经替明天排演了一次失败，身体还躺在今天的床上。我们可以先把这个「万一」写在信纸上。",
      "relationship-grief":
        "原来最舍不得的，是睡前那句有人回应的晚安。一个小小的习惯空出来，夜里尤其容易感觉到。",
      "social-burnout":
        "「让我先看看有没有时间」已经是一句很清楚的回应了。你给自己留出了做决定的几分钟。",
    };
    return {
      body: follow[scene.id] ?? "我读到了，你可以接着说。",
      prompt: pace === "reflect" ? scene.question : "",
      suggestions: ["我想试着换个说法", "我想先停在这里"],
    };
  }
  if (/想试着换个说法/.test(text))
    return {
      body:
        "我们拿刚才那件事试一下：「" +
        scene.takeaway +
        "」这句话里，有哪个词不像你会说的？你可以在「我的信笺」改写，只留下自己相信的部分。",
      prompt: "",
      suggestions: [],
    };
  if (!earlier.length)
    return {
      body:
        scene === generalScene
          ? "「" + latest + "」。" + scene.opening
          : scene.opening,
      prompt: pace === "reflect" ? scene.question : "",
      suggestions: [scene.choice, "我想先慢慢讲"],
    };
  if (pace === "reflect")
    return {
      body:
        "你刚写下「" +
        latest +
        "」。把它和最初那句「" +
        shortQuote(earlier[0].text, 18) +
        "」放在一起看，哪一句更接近你现在真正想说的话？",
      prompt: "你也可以在手边的信笺上写一个自己的版本。",
      suggestions: ["我想试着换个说法", "我还是想先说说经过"],
    };
  const previous = shortQuote(earlier[earlier.length - 1].text, 19);
  const body =
    earlier.length === 1
      ? "刚才你写到「" +
        previous +
        "」，现在又补了一句「" +
        latest +
        "」。这句补充，我也记在这封信里了。"
      : "我读到了你这句「" + latest + "」。我们可以在这个细节上多停一会儿。";
  return {
    body,
    prompt:
      earlier.length % 2 === 1 ? "这句话里，哪个地方最值得多说一点？" : "",
    suggestions:
      earlier.length % 2 === 1 ? ["我想继续讲下去", "我想先停在这里"] : [],
  };
}
export async function sendLetter(
  text: string,
  history: ChatMessage[],
  pace: Pace,
  previous?: Scene,
): Promise<IslandReply> {
  const urgent =
    assessCrisisRisk(
      [
        ...history.filter((m) => m.role === "user").map((m) => m.text),
        text,
      ].join(" "),
    ).level === "urgent";
  if (urgent)
    return {
      body: "谢谢你把这件事说出来。眼下先照顾你的安全。如果身边有可能伤到自己的东西，请与它拉开距离，尽快到有人在的地方，联系一位可信任的人陪着你。如果你已经受伤或有立即行动的危险，请马上联系当地急救。",
      prompt: "你现在身边有可以马上联系的人吗？",
      suggestions: [],
      scene: generalScene,
      urgent: true,
      model: "安全规则优先",
      beacons: [],
      reframe: "",
      question: "",
      letter: "此刻最重要的是让现实中的人知道你需要陪伴。",
    };
  const match = await probeScene(text);
  const ranked = ZHIHU_BEACON_CLUSTERS.map((c) => ({
    id: c.id,
    score: c.keywords.reduce((sum, k) => sum + (text.includes(k) ? 1 : 0), 0),
  })).sort((a, b) => b.score - a.score);
  const semantic = match.score >= 0.49 && match.margin >= 0.065;
  const followUp =
    previous &&
    (previous.choice === text ||
      /^我想(试着换个说法|先慢慢讲|继续讲下去|先停在这里)/.test(text));
  const id = followUp
    ? previous.id
    : greetings.test(text) || joy.test(text)
      ? undefined
      : ranked[0].score >= 2
        ? ranked[0].id
        : semantic
          ? match.id
          : ranked[0].score
            ? ranked[0].id
            : previous?.id;
  const scene = scenes.find((s) => s.id === id) ?? generalScene;
  const words = localWords(text, history, pace, scene);
  const distortion = detectCognitiveDistortions(text)[0];
  const reply: IslandReply = {
    ...words,
    scene,
    urgent: false,
    model: match.loaded ? "端侧语义检索" : "本地主题匹配",
    beacons: ZHIHU_BEACON_CLUSTERS.find((c) => c.id === id)?.beacons ?? [],
    reframe:
      scene === generalScene
        ? (distortion?.balancedThought ?? scene.takeaway)
        : scene.takeaway,
    question:
      distortion?.socraticQuestion ??
      "如果把这句话写给很要好的朋友，你会怎么写？",
    letter:
      "你在这封信里写下了「" +
      shortQuote(text, 42) +
      "」。谢谢你为自己停留了这几分钟。",
  };
  if (import.meta.env.MODE === "pages" || import.meta.env.MODE === "static")
    return reply;
  try {
    const res = await fetch("/api/counselor-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: history.map(({ role, text }) => ({ role, text })),
        pace,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const live: CounselorReplyPayload = await res.json();
      if (live.beacons?.some((b) => b.sourceTag === "zhihu-cli"))
        reply.beacons = live.beacons;
      if (live.mode === "live_llm_hybrid" || live.mode === "live_zhihu_llm")
        Object.assign(reply, {
          body: live.replyText,
          prompt: live.reflectionPrompt,
          suggestions: live.suggestedReplies,
          letter: live.letterDraft.body,
          model: "服务端模型",
        });
    }
  } catch {
    /* The local response is already complete. */
  }
  return reply;
}
