export type TherapyStage = 'empathy' | 'explore' | 'reframe' | 'empower';

export type CrisisLevel = 'safe' | 'watch' | 'urgent';

export interface EmotionSlice {
  id: string;
  label: string;
  enLabel: string;
  weight: number; // percentage summing to 100
  color: string;
  warmNote: string;
}

export interface CognitiveDistortion {
  id: string;
  name: string;
  enName: string;
  matchedPhrase: string;
  gentleExplanation: string;
  socraticQuestion: string;
  balancedThought: string;
  clinicalRef: string;
}

export interface CrisisHotline {
  name: string;
  phone: string;
  hours: string;
  region: string;
}

export interface CrisisAssessment {
  level: CrisisLevel;
  matchedSignals: string[];
  guardianMessage: string;
  hotlines: CrisisHotline[];
  groundingSteps: string[];
}

export interface ZhihuBeaconCard {
  id: string;
  beaconType: 'clinical' | 'universality' | 'reframe';
  beaconLabel: string;
  questionTitle: string;
  authorPersona: string;
  upvotes: string;
  excerpt: string;
  warmTakeaway: string;
  zhihuSearchUrl: string;
  sourceTag: 'zhihu-cli' | 'zhihu-curated';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'counselor';
  text: string;
  timestamp: number;
  stage?: TherapyStage;
  reflectionPrompt?: string;
  suggestedReplies?: string[];
  isCrisisSupport?: boolean;
}

export interface PipelineTraceItem {
  step: string;
  module: string;
  status: 'live' | 'computed' | 'fallback';
  durationMs: number;
  summary: string;
}

export interface CounselorReplyPayload {
  mode: 'live_zhihu_llm' | 'live_llm_hybrid' | 'clinical_cbt_engine';
  modeLabel: string;
  stage: TherapyStage;
  stageTitle: string;
  replyText: string;
  reflectionPrompt: string;
  suggestedReplies: string[];
  emotions: EmotionSlice[];
  emotionalLoad: number; // 0-100 emotional distress load
  distortions: CognitiveDistortion[];
  crisis: CrisisAssessment;
  themeLabel: string;
  beacons: ZhihuBeaconCard[];
  letterDraft: {
    salutation: string;
    body: string;
    unpackedThought: string;
    zhihuLightQuote: string;
    tomorrowTinyCare: string;
  };
  pipelineTrace: PipelineTraceItem[];
}

export interface StarterStory {
  id: string;
  badge: string;
  title: string;
  preview: string;
  openingMessage: string;
  themeHint: string;
}

export interface Phq4Assessment {
  totalScore: number; // 0 - 12
  anxietyScore: number; // 0 - 6 (GAD-2)
  depressionScore: number; // 0 - 6 (PHQ-2)
  severity: 'normal' | 'mild' | 'moderate' | 'severe';
  severityLabel: string;
  warmGuidance: string;
  recommendProfessional: boolean;
}
