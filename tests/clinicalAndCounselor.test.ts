import { describe, expect, it } from 'vitest';
import {
  analyzeEmotionGranularity,
  assessCrisisRisk,
  detectCognitiveDistortions,
  determineTherapyStage,
  scorePhq4,
} from '../src/clinical/cbtEngine';
import {
  handleCounselorChatRequest,
  handleZhihuBeaconsRequest,
} from '../server/counselorCore';

describe('Tsinghua BME Evidence-Based Clinical Psychology Engine', () => {
  it('triggers urgent life-guardian protocol with 12356 and Shenzhen 24h hotline on crisis signals', () => {
    const urgent = assessCrisisRisk('我真的好痛苦，感觉活着没意义，不想活了');
    expect(urgent.level).toBe('urgent');
    expect(urgent.hotlines.some((h) => h.phone.includes('12356'))).toBe(true);
    expect(urgent.hotlines.some((h) => h.phone.includes('400-995-995-9'))).toBe(true);
    expect(urgent.groundingSteps.length).toBeGreaterThanOrEqual(2);

    const watch = assessCrisisRisk('最近整夜失眠，感觉真的撑不下去了');
    expect(watch.level).toBe('watch');

    const safe = assessCrisisRisk('今天深圳下雨了，有点想家');
    expect(safe.level).toBe('safe');
  });

  it('computes normalized affective granularity summing to 100% and eases load across turns', () => {
    const t1 = analyzeEmotionGranularity('我在深圳独居加班好累好孤独，怕自己搞砸', 1, 0);
    const sum = t1.emotions.reduce((acc, e) => acc + e.weight, 0);
    expect(sum).toBe(100);
    expect(t1.emotions.length).toBeGreaterThanOrEqual(2);

    const t4 = analyzeEmotionGranularity(
      '我在深圳独居加班好累好孤独，谢谢你陪我，感觉轻松了一点',
      4,
      2
    );
    expect(t4.emotionalLoad).toBeLessThan(t1.emotionalLoad - 12);
  });

  it('detects classic Beck/Burns CBT cognitive distortions with Socratic questions', () => {
    const distortions = detectCognitiveDistortions(
      '我觉得自己完全是个冒牌货，必须做到完美，如果搞砸了我就彻底完了'
    );
    const ids = distortions.map((d) => d.id);
    expect(ids).toContain('personalization');
    expect(ids).toContain('catastrophizing');
    expect(distortions[0].socraticQuestion.length).toBeGreaterThan(8);
    expect(distortions[0].balancedThought.length).toBeGreaterThan(10);
  });

  it('advances cleanly through the 4-stage clinical counseling arc', () => {
    expect(determineTherapyStage(1)).toBe('empathy');
    expect(determineTherapyStage(2)).toBe('explore');
    expect(determineTherapyStage(3)).toBe('reframe');
    expect(determineTherapyStage(4)).toBe('empower');
  });

  it('scores validated PHQ-4 ultra-brief screening accurately across severity bands', () => {
    expect(scorePhq4([0, 1, 0, 1]).severity).toBe('normal');
    expect(scorePhq4([1, 1, 1, 1]).severity).toBe('mild');
    const mod = scorePhq4([2, 2, 1, 2]);
    expect(mod.severity).toBe('moderate');
    expect(mod.recommendProfessional).toBe(true);
    const sev = scorePhq4([3, 3, 2, 2]);
    expect(sev.severity).toBe('severe');
    expect(sev.totalScore).toBe(10);
  });
});

describe('MindHarbor Multi-Turn Counselor & Zhihu Beacons Backend', () => {
  it('progresses from Stage 1 Empathy -> Stage 3 CBT Reframe with traceable Zhihu beacons', async () => {
    const r1 = await handleCounselorChatRequest({
      message: '在深圳一个人独居打拼第三年，下班回家突然崩溃大哭，觉得彻底没人懂我。',
      history: [],
    });
    expect(r1.stage).toBe('empathy');
    expect(r1.beacons.length).toBe(3);
    expect(r1.beacons[0].zhihuSearchUrl).toContain('zhihu.com/search');

    const r3 = await handleCounselorChatRequest({
      message: '我总觉得我必须一直坚强，如果撑不住我就彻底完了。',
      history: [
        { role: 'user', text: '在深圳独居好孤独' },
        { role: 'counselor', text: r1.replyText },
        { role: 'user', text: '白天都在强装镇定' },
        { role: 'counselor', text: '谢谢你愿意多说这一句' },
      ],
    });
    expect(r3.stage).toBe('reframe');
    expect(r3.distortions.length).toBeGreaterThanOrEqual(1);
    expect(r3.letterDraft.zhihuLightQuote.length).toBeGreaterThan(10);
  });

  it('strictly overrides normal generation when urgent crisis signal is detected', async () => {
    const res = await handleCounselorChatRequest({
      message: '我觉得活着没意义了，今晚想结束这一切',
      history: [],
    });
    expect(res.crisis.level).toBe('urgent');
    expect(res.replyText).toContain('12356');
    expect(res.replyText).toContain('400-995-995-9');
  });

  it('serves themed Zhihu universality beacons cleanly across all 6 clusters', async () => {
    const b1 = await handleZhihuBeaconsRequest('科研冒牌货焦虑');
    expect(b1.beacons.length).toBe(3);
    expect(b1.themeLabel).toContain('冒名顶替');

    const b2 = await handleZhihuBeaconsRequest('失恋分手后很痛走不出来');
    expect(b2.beacons.length).toBe(3);
    expect(b2.themeLabel).toContain('亲密关系');

    const b3 = await handleZhihuBeaconsRequest('职场讨好型人格不好意思拒绝好累');
    expect(b3.beacons.length).toBe(3);
    expect(b3.themeLabel).toContain('社交耗竭');
  });
});
