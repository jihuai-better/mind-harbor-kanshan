import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  analyzeEmotionGranularity,
  assessCrisisRisk,
  detectCognitiveDistortions,
  determineTherapyStage,
  THERAPY_STAGE_META,
} from '../src/clinical/cbtEngine.ts';
import type {
  CognitiveDistortion,
  CounselorReplyPayload,
  EmotionSlice,
  PipelineTraceItem,
  TherapyStage,
  ZhihuBeaconCard,
} from '../src/clinical/types.ts';
import { matchBeaconCluster } from '../src/data/zhihuBeacons.ts';

const execFileAsync = promisify(execFile);

export interface CounselorChatRequest {
  pace?: 'listen' | 'reflect';
  message?: string;
  history?: Array<{ role: 'user' | 'counselor'; text: string }>;
  releasedDistortionIds?: string[];
}

async function tryZhihuCliBeacons(query: string): Promise<ZhihuBeaconCard[] | null> {
  if (process.env.ENABLE_ZHIHU_CLI !== 'true') return null;
  try {
    const { stdout } = await execFileAsync(
      'zhihu-cli',
      ['search', `${query} 心理 过来人`, '--limit', '3', '--json'],
      { timeout: 5500 }
    );
    const parsed = JSON.parse(stdout);
    const list = Array.isArray(parsed) ? parsed : parsed?.items || parsed?.data || [];
    if (!Array.isArray(list) || list.length === 0) return null;

    const types: Array<'clinical' | 'universality' | 'reframe'> = [
      'universality',
      'clinical',
      'reframe',
    ];
    const labels = [
      'zhihu-cli 实时 · 同频过来人',
      'zhihu-cli 实时 · 专业视角',
      'zhihu-cli 实时 · 认知微光',
    ];

    return list.slice(0, 3).map((item: Record<string, unknown>, idx: number) => {
      const title = String(item.title || item.question || query);
      const excerpt = String(item.excerpt || item.summary || item.content || '').slice(0, 145);
      const author = String(item.author || item.author_name || '知乎高赞答主');
      const url =
        typeof item.url === 'string' && item.url.startsWith('http')
          ? item.url
          : `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(title)}`;
      return {
        id: `cli-beacon-${idx}`,
        beaconType: types[idx % 3],
        beaconLabel: labels[idx % 3],
        questionTitle: title,
        authorPersona: author,
        upvotes: item.voteup_count ? `${item.voteup_count} 赞同` : '知乎实时检索',
        excerpt: excerpt || '在知乎的这个话题下，有许多同路人留下了真实而温和的经历。',
        warmTakeaway: '来自知乎开放能力的真实人类回响——你并不是一个人在面对这些情绪。',
        zhihuSearchUrl: url,
        sourceTag: 'zhihu-cli',
      };
    });
  } catch {
    return null;
  }
}

async function tryLlmCounselorReply(
  stage: TherapyStage,
  latestMessage: string,
  history: Array<{ role: 'user' | 'counselor'; text: string }>,
  emotions: EmotionSlice[],
  distortions: CognitiveDistortion[],
  themeLabel: string,
  pace?: 'listen' | 'reflect'
): Promise<{
  replyText?: string;
  reflectionPrompt?: string;
  suggestedReplies?: string[];
  letterBody?: string;
} | null> {
  const apiKey =
    process.env.LLM_API_KEY || process.env.MODELSCOPE_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const base = (
    process.env.LLM_API_BASE ||
    (process.env.MODELSCOPE_API_KEY
      ? 'https://api-inference.modelscope.cn/v1'
      : 'https://api.openai.com/v1')
  ).replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'Qwen/Qwen2.5-72B-Instruct';

  const stageGuide = THERAPY_STAGE_META[stage];
  const systemPrompt = `你是「看山心屿」的驻岛 AI 心理陪伴师（化身为戴圆框眼镜、手捧热茶、温暖而具备临床素养的刘看山，由清华大学生物医学工程团队基于循证 CBT/ACT 框架打造）。
核心原则：
1. 绝对不要说教、不要喂廉价鸡汤、不要居高临下；声音要像深夜书房里一盏温和的暖灯，真诚、克制、有人味。
2. 严格遵守当前咨询阶段「${stageGuide.title}」：${stageGuide.clinicalGoal}
   - 如果是 Stage 1 (empathy)：只做深度共情、情绪镜像和温柔承接，绝对不要急着给一堆建议清单！
   - 如果是 Stage 2 (explore)：帮来访者轻轻命名复合情绪，温和好奇地探索压在心口最重的那一块。
   - 如果是 Stage 3 (reframe)：轻柔地用苏格拉底式反问协助松绑认知扭曲，而不是直接批驳对方想错了。
   - 如果是 Stage 4 (empower)：肯定对方此刻的内在力量，递出一个极小、温柔、明天可做到的自我关怀动作。
3. 严禁输出临床精神科疾病诊断结论。
请严格返回合法 JSON（不要 markdown 代码块）：
{
  "replyText": "110-185字的温暖回应（分 2 小段，用\\n\\n分隔）",
  "reflectionPrompt": "一句温和的开放式轻追问（20-40字）",
  "suggestedReplies": ["用户可能会自然接着说的话1", "话2", "话3"],
  "letterBody": "给来访者的80字温暖手账回信正文"
}`;

  const contextSummary = `当前情绪颗粒度：${emotions.map((e) => `${e.label}(${e.weight}%)`).join('、')}
识别到的潜在认知模式：${distortions.map((d) => `${d.name}（${d.matchedPhrase}）`).join('、') || '暂无明显扭曲'}
匹配知乎同频主题：${themeLabel}`;

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: `${systemPrompt}\n\n${contextSummary}\n用户选择的节奏优先于阶段建议。${pace==='listen'?'先听我说：只倾听和回应一个具体细节，不主动布置练习，reflectionPrompt 可以为空。':'陪我理一理：可以邀请用户试着用自己的话改写一个念头。'} 不自称执业心理师，不宣称症状改善。` },
    ...history.slice(-6).map((h) => ({
      role: (h.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: h.text,
    })),
    { role: 'user', content: latestMessage },
  ];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9500);
    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.72,
        messages,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data?.choices?.[0]?.message?.content?.trim();
    if (!raw) return null;
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function synthesizeClinicalStageReply(
  stage: TherapyStage,
  latestMessage: string,
  emotions: EmotionSlice[],
  distortions: CognitiveDistortion[],
  themeLabel: string,
  tomorrowTinyCare: string
): {
  replyText: string;
  reflectionPrompt: string;
  suggestedReplies: string[];
  letterBody: string;
} {
  const topEmotion = emotions[0]?.label || '疲惫与紧绷';
  const secondEmotion = emotions[1]?.label || '渴望被理解';
  const topDistortion = distortions[0];
  const snippet = latestMessage.trim().slice(0, 22);

  if (stage === 'empathy') {
    return {
      replyText: `先别急着要求自己马上振作起来。把心里的包袱放在心屿的桌子上，我先给你倒一杯温热的茶。\n\n听你说到「${snippet}${latestMessage.length > 22 ? '…' : ''}」，我能非常清晰地感受到你背后积压了很久的${topEmotion}，还有藏在底层的${secondEmotion}。白天一直强撑着表现得体面、情绪稳定，其实已经耗掉了你太多隐形电量——此刻觉得委屈或想松一口气，完全合情合理，一点也不丢人。`,
      reflectionPrompt: '如果不用考虑「我应该坚强」，此刻压在你胸口最沉的那一块，是什么感觉？',
      suggestedReplies: [
        '其实我最怕的是，努力了这么久还是让重要的人失望',
        '白天在大家面前都要装没事，只有晚上才敢承认真的好累',
        '脑子里总在反复想最坏的结果，完全停不下来',
      ],
      letterBody: `谢谢你今晚愿意推开心屿的门，把没能对别人说出口的${topEmotion}交给我安放。你已经很努力地撑过白天了，今夜不必急着证明什么，允许自己先被稳稳接住。`,
    };
  }

  if (stage === 'explore') {
    return {
      replyText: `谢谢你愿意继续往深处多说这一句。在心理学里，我们把你此刻的感受轻轻拆开来看，其实不只是笼统的「难受」，而是约 ${emotions[0]?.weight ?? 50}% 的「${topEmotion}」混杂着「${secondEmotion}」。当你把情绪叫出准确的名字，它对你的吞噬感就已经悄悄减弱了一半。\n\n我也顺手在知乎的深夜灯塔里为你点亮了几段同路人的真实经历（在右侧面板随时可看）——你会发现，关于「${themeLabel}」，此刻这座城市里有很多同样认真生活的人，也曾走过一模一样的暗夜。`,
      reflectionPrompt: '听完自己的感受，脑海里是不是有一句反复出现的「严厉内心的声音」一直在催逼你？',
      suggestedReplies: [
        '是的，总觉得只要这次没做好，我就彻底完了',
        '感觉别人好像都很轻松，只有我像个冒牌货一样撑不住',
        '我想试试把这些苛刻的想法松一松，但我不知道怎么开始',
      ],
      letterBody: `今夜我们一起把那团模糊沉重的情绪拆开了名字——原来那是${topEmotion}与${secondEmotion}在替你发出求救信号。你并不是一个人走在暗夜里，知乎的微光与看山都在陪你。`,
    };
  }

  if (stage === 'reframe') {
    const distName = topDistortion?.name || '隐性高标准自压';
    const socratic =
      topDistortion?.socraticQuestion ||
      '如果是你最珍惜的好朋友处在你现在的处境，你会忍心这样苛责他吗？';
    const balanced =
      topDistortion?.balancedThought ||
      '眼前的困难只是人生长河里的一段颠簸，而不是我个人价值的终审判决书。';

    return {
      replyText: `我留意到，刚才让你胸口发紧的，其实不是现实本身，而是大脑在疲惫时自动开启了一套叫作「${distName}」的旧防御剧本——它本意是想保护你提前避险，却不小心把所有的错和最坏结局都压到了今晚的你身上。\n\n我们不强迫自己立刻变得乐观，只是试着把那句苛刻的念头轻轻换成一句更贴近事实的话：「${balanced}」。你也可以在右侧的 CBT 卡片上亲手点击「松绑这个念头」。`,
      reflectionPrompt: socratic,
      suggestedReplies: [
        '这样换个角度想，确实好像没那么天塌下来了',
        '如果是好朋友，我肯定会劝他先好好睡一觉，别太逼自己',
        '我感觉松了一口气，明天我能做件什么小事照顾自己？',
      ],
      letterBody: `今晚你非常勇敢地认出了大脑里的「${distName}」陷阱，并亲手替自己松开了一格紧箍咒。记住那句更温柔也更真实的话：${balanced}`,
    };
  }

  // Stage 4: empower
  return {
    replyText: `能听见你语气里的那块大石头慢慢落下来一点，看山真心替你开心。心理复原从来不是一夜之间把所有问题变消失，而是像今晚这样——从「被情绪淹没」，一步步走回到「看见情绪、松开苛责、重新握住微小的掌控感」。\n\n今晚就聊到这里也完全可以，你随时可以把这盏心屿暖灯留在书签里。明天不用制定宏大计划，只试着做这一件很小很温柔的事：${tomorrowTinyCare}。你也可以点击右上角，领走我为你手写的《今夜心屿回信》。`,
    reflectionPrompt: '领走今夜的回信前，还有哪一句想悄悄留给明天自己的话吗？',
    suggestedReplies: [
      '谢谢看山，我想领走今晚的手账回信，早点休息了',
      '我还想做个 1 分钟的情绪轻自评（PHQ-4）了解下最近状态',
      '明天我试着对自己宽容一点，慢慢来',
    ],
    letterBody: `亲爱的你，谢谢你今晚诚实地照顾了自己的脆弱。你已经卸下了部分「${topDistortion?.name || '过度自压'}」的包袱；愿明天清晨的微光照进来时，你记得：先做个被善待的人，再去面对世界。`,
  };
}

export async function handleZhihuBeaconsRequest(topic: string): Promise<{
  source: 'zhihu-cli' | 'curated';
  themeLabel: string;
  beacons: ZhihuBeaconCard[];
}> {
  const cluster = matchBeaconCluster(topic);
  const cliBeacons = topic.trim() ? await tryZhihuCliBeacons(topic) : null;
  return {
    source: cliBeacons ? 'zhihu-cli' : 'curated',
    themeLabel: cluster.label,
    beacons: cliBeacons ?? cluster.beacons,
  };
}

export async function handleCounselorChatRequest(
  body: CounselorChatRequest
): Promise<CounselorReplyPayload> {
  const message = (body.message || '').trim() || '最近有点累，想找个安静的地方说说话。';
  const history = Array.isArray(body.history) ? body.history : [];
  const releasedCount = Array.isArray(body.releasedDistortionIds)
    ? body.releasedDistortionIds.length
    : 0;

  const userTurns = history.filter((m) => m.role === 'user').map((m) => m.text);
  userTurns.push(message);
  const combinedUserText = userTurns.join(' ');
  const userTurnCount = userTurns.length;

  const pipelineTrace: PipelineTraceItem[] = [];

  // Step 1: Clinical Crisis Safety Guardrail (ALWAYS runs first, deterministic!)
  const t0 = Date.now();
  const crisis = assessCrisisRisk(combinedUserText);
  const { emotions, emotionalLoad } = analyzeEmotionGranularity(
    combinedUserText,
    userTurnCount,
    releasedCount
  );
  const distortions = detectCognitiveDistortions(combinedUserText);
  const stage = determineTherapyStage(userTurnCount);
  const stageMeta = THERAPY_STAGE_META[stage];

  pipelineTrace.push({
    step: '1. BME 临床安全护栏 & 情绪解码',
    module: 'Crisis Guardrail + Affective Granularity',
    status: 'computed',
    durationMs: Math.max(8, Date.now() - t0),
    summary: `安全态：${crisis.level === 'urgent' ? '触发一级生命守护' : crisis.level === 'watch' ? '高耗竭温柔关注' : '安全倾诉区间'} · 主导情绪「${emotions[0]?.label}」(${emotions[0]?.weight}%)`,
  });

  // Step 2: Zhihu Universality Beacons (zhihu-cli or curated Zhihu high-signal stories)
  const t1 = Date.now();
  const cluster = matchBeaconCluster(combinedUserText);
  const liveBeacons = await tryZhihuCliBeacons(cluster.label);
  const beacons = liveBeacons ?? cluster.beacons;

  pipelineTrace.push({
    step: '2. 知乎同频灯塔检索 (Universality)',
    module: liveBeacons ? 'zhihu-cli search (实时)' : '知乎心理师与过来人精选库',
    status: liveBeacons ? 'live' : 'fallback',
    durationMs: Math.max(35, Date.now() - t1),
    summary: `命中「${cluster.label}」3 盏可溯源知乎同频微光`,
  });

  // Urgent Crisis Override: clinically verified human safety response takes strict precedence
  if (crisis.level === 'urgent') {
    pipelineTrace.push({
      step: '3. 临床生命守护协议激活',
      module: 'Safety-First Protocol (12356 / 深圳康宁)',
      status: 'computed',
      durationMs: 5,
      summary: '已优先切换为生命安全守护回应，置顶 24 小时免费心理援助热线与接地安抚步骤',
    });

    return {
      mode: 'clinical_cbt_engine',
      modeLabel: '生命守护协议 · 临床安全优先',
      stage: 'empathy',
      stageTitle: '生命安全守护 · 此刻先让专业力量接住你',
      replyText: `${crisis.guardianMessage}\n\n请把目光轻轻停留在右侧置顶的 **12356 全国免费心理援助热线** 或 **深圳 24 小时热线 400-995-995-9**。电话那头有受过专业训练、愿意静静听你说话的真人咨询师，不需要任何费用，也不必担心被打扰。我也会一直守在这里陪着你，一步一步把呼吸放慢。`,
      reflectionPrompt: '此刻你身边有没有可以坐下来喝口温水的地方，或者愿意现在拨通 12356 听听温柔的人声？',
      suggestedReplies: [
        '谢谢你接住我，我先喝口水让自己缓一缓',
        '我会考虑联系 12356 或身边信任的朋友',
      ],
      emotions,
      emotionalLoad: Math.max(88, emotionalLoad),
      distortions,
      crisis,
      themeLabel: cluster.label,
      beacons,
      letterDraft: {
        salutation: '给此刻正在暗夜里坚持的你：',
        body: '你的痛苦是真实的，你的生命也同样极其珍贵。请把最沉重的这一程交给专业温暖的真人守护者，打通 12356，让另一个声音陪你等到天亮。',
        unpackedThought: '此刻无需独自硬扛，寻求专业帮助是最勇敢的自救。',
        zhihuLightQuote: '黑夜再长，只要你愿意发出一声求助信号，就一定会有温柔的手伸向你。',
        tomorrowTinyCare: '今天或今晚拨打 12356 或联系一位信任的亲友/校心理中心老师，让真实的世界抱抱你。',
      },
      pipelineTrace,
    };
  }

  // Step 3: Stage-Aware CBT/ACT Therapist Synthesis (Live LLM or Resilient Clinical Engine)
  const t2 = Date.now();
  const llmReply = await tryLlmCounselorReply(
    stage,
    message,
    history,
    emotions,
    distortions,
    cluster.label,
    body.pace
  );
  const fallbackReply = synthesizeClinicalStageReply(
    stage,
    message,
    emotions,
    distortions,
    cluster.label,
    cluster.tomorrowTinyCare
  );

  const replyText = llmReply?.replyText || fallbackReply.replyText;
  const reflectionPrompt = llmReply?.reflectionPrompt || fallbackReply.reflectionPrompt;
  const suggestedReplies =
    Array.isArray(llmReply?.suggestedReplies) && llmReply.suggestedReplies.length > 0
      ? llmReply.suggestedReplies.slice(0, 3)
      : fallbackReply.suggestedReplies;
  const letterBody = llmReply?.letterBody || fallbackReply.letterBody;

  pipelineTrace.push({
    step: '3. 循证 CBT 四阶段咨询合成',
    module: llmReply ? '魔搭 ModelScope / LLM 心理师' : '循证 CBT/ACT 零门槛对话引擎',
    status: llmReply ? 'live' : 'fallback',
    durationMs: Math.max(52, Date.now() - t2),
    summary: `执行「${stageMeta.shortLabel}」，识别 ${distortions.length} 条认知模式并生成苏格拉底轻引导`,
  });

  const mode =
    liveBeacons && llmReply
      ? 'live_zhihu_llm'
      : llmReply
        ? 'live_llm_hybrid'
        : 'clinical_cbt_engine';

  const modeLabel =
    mode === 'live_zhihu_llm'
      ? 'Live · zhihu-cli + 魔搭 LLM 心理陪伴'
      : mode === 'live_llm_hybrid'
        ? 'Hybrid · 魔搭 LLM + 知乎同频微光'
        : 'Zero-Key · 循证 CBT 心理陪伴引擎';

  return {
    mode,
    modeLabel,
    stage,
    stageTitle: stageMeta.title,
    replyText,
    reflectionPrompt,
    suggestedReplies,
    emotions,
    emotionalLoad,
    distortions,
    crisis,
    themeLabel: cluster.label,
    beacons,
    letterDraft: {
      salutation: '致今晚来心屿坐了一会儿的你：',
      body: letterBody,
      unpackedThought:
        distortions[0]?.balancedThought ||
        '情绪的潮水会涨也会退，我无需在疲惫的深夜替自己的人生下终局判词。',
      zhihuLightQuote: cluster.zhihuLightQuote,
      tomorrowTinyCare: cluster.tomorrowTinyCare,
    },
    pipelineTrace,
  };
}
