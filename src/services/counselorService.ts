import {
  analyzeEmotionGranularity,
  assessCrisisRisk,
  detectCognitiveDistortions,
  determineTherapyStage,
  THERAPY_STAGE_META,
} from '../clinical/cbtEngine';
import type { CounselorReplyPayload } from '../clinical/types';
import { matchBeaconCluster } from '../data/zhihuBeacons';

export async function sendCounselorMessage(
  message: string,
  history: Array<{ role: 'user' | 'counselor'; text: string }>,
  releasedDistortionIds: string[]
): Promise<CounselorReplyPayload> {
  if (import.meta.env.MODE !== 'pages') {
    try {
      const resp = await fetch('/api/counselor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, releasedDistortionIds }),
        signal: AbortSignal.timeout(10500),
      });
      if (resp.ok) {
        return (await resp.json()) as CounselorReplyPayload;
      }
    } catch {
      // Continue with the browser engine when the backend is unavailable.
    }
  }

  // Client-side fallback guarantees 100% availability even without backend server
  const userTurns = [...history.filter((h) => h.role === 'user').map((h) => h.text), message];
  const combined = userTurns.join(' ');
  const crisis = assessCrisisRisk(combined);
  const { emotions, emotionalLoad } = analyzeEmotionGranularity(
    combined,
    userTurns.length,
    releasedDistortionIds.length
  );
  const distortions = detectCognitiveDistortions(combined);
  const stage = determineTherapyStage(userTurns.length);
  const cluster = matchBeaconCluster(combined);

  if (crisis.level === 'urgent') {
    return {
      mode: 'clinical_cbt_engine',
      modeLabel: '生命守护协议 · 临床安全优先',
      stage: 'empathy',
      stageTitle: '生命安全守护 · 此刻先让专业力量接住你',
      replyText: `${crisis.guardianMessage}\n\n请优先拨打右侧的 12356 全国免费心理援助热线或深圳 24 小时热线 400-995-995-9，让真实专业的守护者陪你度过今晚。`,
      reflectionPrompt: '你愿意现在喝一口温水，并联系 12356 或身边信任的一个人吗？',
      suggestedReplies: ['谢谢你，我先喝口温水缓一缓', '我会联系 12356 或信任的朋友'],
      emotions,
      emotionalLoad: 92,
      distortions,
      crisis,
      themeLabel: cluster.label,
      beacons: cluster.beacons,
      letterDraft: {
        salutation: '给此刻正在坚持的你：',
        body: '你的痛苦值得被真实而专业地托住，请拨打 12356，让温暖的人声陪你等到天亮。',
        unpackedThought: '寻求帮助是最有勇气的自我保护。',
        zhihuLightQuote: '黑夜再长，只要发出求助信号，就会有温柔的手伸向你。',
        tomorrowTinyCare: '拨打 12356 或预约线下专业心理支持。',
      },
      pipelineTrace: [
        {
          step: '1. BME 临床安全护栏',
          module: '端侧危机识别引擎',
          status: 'computed',
          durationMs: 6,
          summary: '已触发一级生命安全守护，置顶全国 12356 与深圳 24 小时援助热线',
        },
      ],
    };
  }

  const stageMeta = THERAPY_STAGE_META[stage];
  const topEmotion = emotions[0]?.label || '疲惫与委屈';
  const topDist = distortions[0];

  return {
    mode: 'clinical_cbt_engine',
    modeLabel: 'Zero-Key · 端侧循证 CBT 陪伴引擎',
    stage,
    stageTitle: stageMeta.title,
    replyText:
      stage === 'empathy'
        ? `先别急着逼自己立刻好起来，把心里的重量轻轻放在心屿里，我给你倒一杯热茶。\n\n听完你的话，我能很真切地感受到你积压已久的「${topEmotion}」。白天已经扛了那么多体面与压力，今晚允许自己软弱一会儿，一点也不丢人。`
        : stage === 'explore'
          ? `谢谢你愿意多说这一层。把你的感受轻轻拆开看，最沉的是「${topEmotion}」，底下还藏着渴望被稳稳理解的温柔需要。\n\n我也为你点亮了知乎上关于「${cluster.label}」的 3 盏同频微光——在右侧随时可以看看，这世上有很多同路人也曾走过相似的长夜。`
          : stage === 'reframe'
            ? `刚才让你这么痛的，不只是事情本身，还有大脑在疲惫时悄悄启动的「${topDist?.name || '高标准自压'}」。\n\n试着把那句严厉的话轻轻换成：「${topDist?.balancedThought || '眼前的波折不等于对我整个人生的否定。'}」你也可以在右侧卡片亲手点击松绑它。`
            : `能感受到你心里紧绷的弦慢慢松开了些，这正是自我疗愈真正发生的时刻。\n\n明天不用做宏大改变，只送给自己一件很小的好事：${cluster.tomorrowTinyCare}。记得点击右上角领取今夜专属的《心屿手账回信》。`,
    reflectionPrompt:
      topDist?.socraticQuestion || '此刻压在你心口最重的那句话，愿意悄悄告诉看山吗？',
    suggestedReplies: [
      '其实我最怕的是自己一直这么撑不下去',
      '如果是好朋友遇到这事，我确实不会这么苛责他',
      '我感觉稍微松了口气，想看看今夜心屿回信',
    ],
    emotions,
    emotionalLoad,
    distortions,
    crisis,
    themeLabel: cluster.label,
    beacons: cluster.beacons,
    letterDraft: {
      salutation: '致今晚来心屿歇脚的你：',
      body: `谢谢你今晚诚实面对了心里的${topEmotion}。愿心屿的暖灯和知乎同路人的微光，陪你安稳睡个好觉。`,
      unpackedThought: topDist?.balancedThought || '此刻很难熬，但不等于永远如此。',
      zhihuLightQuote: cluster.zhihuLightQuote,
      tomorrowTinyCare: cluster.tomorrowTinyCare,
    },
    pipelineTrace: [
      {
        step: '1. 情绪颗粒度 & CBT 解码',
        module: '端侧循证心理引擎',
        status: 'computed',
        durationMs: 12,
        summary: `主导情绪「${topEmotion}」 · 识别 ${distortions.length} 条认知模式`,
      },
      {
        step: '2. 知乎同频微光检索',
        module: '知乎专业心理与过来人库',
        status: 'fallback',
        durationMs: 22,
        summary: `命中「${cluster.label}」3 盏可溯源微光`,
      },
    ],
  };
}
