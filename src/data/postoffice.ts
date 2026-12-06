export type Pace = "listen" | "reflect";

export interface Scene {
  id: string;
  short: string;
  title: string;
  snippet: string;
  examples: string[];
  opening: string;
  question: string;
  choice: string;
  takeaway: string;
  care: string;
}
export const scenes: Scene[] = [
  {
    id: "gba-loneliness",
    short: "异乡生活",
    title: "下班推开门，屋里好安静。",
    snippet: "一个人在城里，想被谁惦记一下。",
    examples: [
      "一个人回出租屋，家里冷冷清清",
      "到了陌生城市没有朋友，很想家",
      "吃饭时连个说话的人都没有",
      "下班回家好孤独没人等我",
      "搬家以后常常想念以前的朋友",
    ],
    opening:
      "进门的那一刻，白天攒下来的事还在，屋里却安静得没有人接话。你可以先把今天的事说给我听。",
    question: "如果有人在门口问你「今天怎么样」，你最想告诉他什么？",
    choice: "我最想有人问一句，今天累不累。",
    takeaway: "今天我想要的，只是有人听我说说话。",
    care: "给一个想念的人发句问候。",
  },
  {
    id: "imposter-academic",
    short: "学业与工作",
    title: "好像只有我跟不上。",
    snippet: "越想做好，越担心自己不够好。",
    examples: [
      "实验失败了好几次，我是不是很差",
      "论文被导师退了，怀疑自己没能力",
      "同学们都在进步，就我原地踏步",
      "工作没做好，怕被人发现我不行",
      "汇报没通过觉得自己是冒牌货",
    ],
    opening:
      "一件事做得不顺，很容易连自己一起否定。把你最在意的那一次说给我听吧，我们先看当时发生了什么。",
    question: "最近哪一件小事，让「我跟不上」这句话冒了出来？",
    choice: "是今天的汇报。我准备了很久，却卡住了。",
    takeaway: "一次卡住的汇报，只能说明那一刻很难。",
    care: "写下今天确实做过的一步，哪怕只是开了个头。",
  },
  {
    id: "family-boundary",
    short: "家人的期待",
    title: "我也想按自己的步子走。",
    snippet: "很在意家人，也有自己的愿望。",
    examples: [
      "父母催我结婚想让我考公务员",
      "每次家里来电话都催我做决定",
      "爸妈对我期望很高，好怕他们失望",
      "我想自己决定又怕不孝顺",
      "家人要我听话我觉得很委屈",
    ],
    opening:
      "在意家人，也想给自己留一点决定的余地。两件事放在一起，有时连说句真心话都要先掂量很久。",
    question: "如果暂时不用考虑他们的反应，你最想把哪句话说完？",
    choice: "我想让他们听听我的打算，先别替我决定。",
    takeaway: "我可以在乎家人的感受，也给自己的想法留个位置。",
    care: "把那句还没说出口的话写下来，先给自己看。",
  },
  {
    id: "insomnia-anxiety",
    short: "深夜难眠",
    title: "灯关了，脑子还亮着。",
    snippet: "明天的事，好像都挤进了今晚。",
    examples: [
      "半夜还在床上翻来覆去睡不着",
      "一闭眼就担心明天的事情",
      "凌晨三点脑袋停不下来",
      "脑子里反复想白天说错的话",
      "失眠心慌想了好多最坏的结果",
    ],
    opening:
      "身体已经躺下了，脑子还在替明天值班。我们可以先给那个反复回来的念头找个地方放一会儿。",
    question: "此刻在你脑中重复最多的，是哪一句话？",
    choice: "我总在想，明天要是又搞砸了怎么办。",
    takeaway: "我可以等天亮后，再处理属于明天的事。",
    care: "把明天想处理的一件事记在纸上，先合上本子。",
  },
  {
    id: "relationship-grief",
    short: "关系里的失落",
    title: "我还在适应一个人的日子。",
    snippet: "有些话，好像还停在上一段关系里。",
    examples: [
      "分手后总是忍不住想前任",
      "我们最近冷战好久不说话",
      "喜欢的人离开了我很难过",
      "看到两个人的照片心里空落落",
      "吵架以后觉得自己不被爱",
    ],
    opening:
      "关系变了，很多习惯却还留在原地。你可以从今天最让你想起对方的那个瞬间说起。",
    question: "你最舍不得的，是那个人，还是一起做过的某件小事？",
    choice: "我最想念的是以前睡前互道晚安。",
    takeaway: "想念一段日常，也是我在慢慢适应变化。",
    care: "给自己留一点时间，做一件以前也喜欢的小事。",
  },
  {
    id: "social-burnout",
    short: "人际边界",
    title: "答应别人之后，我又累了。",
    snippet: "想给自己留一点拒绝的余地。",
    examples: [
      "每次聚会我都耗尽力气",
      "同事让我帮忙我总不好意思拒绝",
      "一直讨好别人感觉累坏了",
      "不想去应酬又怕不合群",
      "想一个人待一会儿却得不停回消息",
    ],
    opening:
      "嘴上先答应了，自己的那点犹豫却没来得及被听见。我们可以让那句犹豫在这里说完整。",
    question: "如果有十秒钟可以想一想，你本来想怎么回答？",
    choice: "我想说，让我先看看自己有没有时间。",
    takeaway: "我可以先想一想，再决定要不要答应。",
    care: "给下一次请求留一句「我想一下再答复你」。",
  },
];
export const generalScene: Scene = {
  id: "general",
  short: "此刻的心事",
  title: "写下此刻想说的话",
  snippet: "",
  examples: [],
  opening: "我读到了。你可以挑一小段慢慢说，也可以先停在这一句话。",
  question: "在这件事里，你最希望我听懂哪一部分？",
  choice: "我想先说说事情是怎么发生的。",
  takeaway: "我可以给这件事一点时间。",
  care: "给自己留五分钟，做一件想做的小事。",
};
export const shortQuote = (s: string, limit = 34) => {
  const clean = s.replace(/[\r\n]+/g, " ").trim();
  return Array.from(clean).length > limit
    ? Array.from(clean).slice(0, limit).join("") + "…"
    : clean;
};
