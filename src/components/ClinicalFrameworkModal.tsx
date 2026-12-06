import React from 'react';
import { BookOpenCheck, HeartHandshake, ShieldCheck, Sparkles, X } from 'lucide-react';

interface ClinicalFrameworkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClinicalFrameworkModal: React.FC<ClinicalFrameworkModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="sanctuary-modal relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between border-b border-amber-200/15 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              Tsinghua BME × Zhihu Hackathon S3
            </p>
            <h3 className="font-serif-warm mt-1 text-xl font-bold text-[#faf3e8]">
              看山心屿 · 循证心理陪伴框架与临床安全伦理
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="关闭框架说明"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs leading-6 text-slate-300">
          <div className="rounded-2xl border border-amber-300/25 bg-amber-400/8 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-amber-200">
              <BookOpenCheck className="h-4 w-4" />
              1. 为什么不是普通的「套壳 AI 聊天」？—— 循证四阶段临床咨访状态机
            </div>
            <p>
              普通通用模型在用户倾诉第一句时往往急着给出 1、2、3 条冷冰冰的建议清单，反而让来访者觉得不被理解。
              「看山心屿」严格遵循临床心理咨询与 <strong>CBT（Beck 认知行为疗法）/ ACT（接纳承诺疗法）</strong> 节奏：
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Stage 01 情绪承接</strong>：纯共情镜像，先接住感受、绝不说教；
              </li>
              <li>
                <strong>Stage 02 情绪颗粒度觉察</strong>：基于 Lieberman「Name it to Tame it」神经机制，可视化拆解复合情绪，降低杏仁核激活；
              </li>
              <li>
                <strong>Stage 03 CBT 认知松绑</strong>：实时辨识 6 大经典自动负性思维陷阱（灾难化、冒名顶替过度自责、非黑即白、「应该」枷锁、读心术、泛化），通过苏格拉底轻反问让用户亲手松绑；
              </li>
              <li>
                <strong>Stage 04 温暖赋权与手账回信</strong>：锚定明天 1 件微小善待自己的动作，并集成国际标准 <strong>PHQ-4 情绪轻自评量表（Kroenke et al., 2009）</strong>。
              </li>
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-teal-300/25 bg-teal-400/8 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-teal-200">
                <HeartHandshake className="h-4 w-4" />
                2. 知乎不可替代的「普遍性疗愈」价值
              </div>
              <p>
                团体心理治疗大师 Irvin Yalom 指出，<strong>「普遍性（Universality）」</strong>——让痛苦的人真切知道「我并不是唯一破碎的人，且有人走过来了」——本身就具备极强疗愈力。
                后端深度对接官方 <code className="text-teal-200">zhihu-cli</code> 与魔搭 LLM，将知乎专业心理师科普与真实过来人长夜微光融入陪伴室，每条均可直达原帖溯源。
              </p>
            </div>

            <div className="rounded-2xl border border-rose-300/25 bg-rose-400/8 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-rose-200">
                <ShieldCheck className="h-4 w-4" />
                3. 临床级生命安全护栏与伦理底线
              </div>
              <p>
                作为清华大学生物医学工程团队，我们将<strong>医疗与心理伦理安全</strong>置于最高优先级：
                独立确定性危机识别引擎在每一轮对话最前端运行，一旦识别高风险自伤/绝望信号，立即绕过生成模型，置顶触发
                <strong> 全国统一 12356 心理援助热线</strong> 与 <strong>深圳康宁 24 小时危机热线 400-995-995-9</strong>，并明确声明本应用仅作心理科普与温暖陪伴，不替代线下执业心理咨询师或精神科诊疗。
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-300" />
              全链路支持文字 + 浏览器原生语音倾诉 / 温柔语音播报，隐私对话仅留存当前本地会话
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
