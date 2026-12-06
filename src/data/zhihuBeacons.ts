import type { StarterStory, ZhihuBeaconCard } from '../clinical/types';

const zhihuSearch = (q: string) =>
  `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(q)}`;

export const STARTER_STORIES: StarterStory[] = [
  {
    id: 'gba-loneliness',
    badge: '大湾区异地青年',
    title: '深圳独居打拼第三年，下班回家突然崩溃大哭',
    preview: '白天在工位像个情绪稳定的大人，推开出租屋门那一秒突然觉得整座城市没人等我…',
    openingMessage:
      '我在深圳一个人打拼第三年了，白天开会加班都假装很稳，刚刚推开出租屋门突然就崩溃大哭。觉得自己好孤独，永远都是一个人扛着，好像在这座城市里彻底没人懂我。',
    themeHint: 'gba-loneliness',
  },
  {
    id: 'imposter-academic',
    badge: '高校硕博 / 职场',
    title: '觉得自己像个冒牌货，科研和工作快撑不住了',
    preview: '周围人都那么厉害，只有我实验和进度一团糟，总怕哪天被看穿自己根本没用…',
    openingMessage:
      '最近科研和项目进度一团糟，看身边同学和同事都游刃有余，我觉得自己完全是个冒牌货，肯定迟早会被导师和大家看穿。我觉得我太差了，如果这次搞砸了我就彻底完了。',
    themeHint: 'imposter-academic',
  },
  {
    id: 'family-boundary',
    badge: '原生家庭与期待',
    title: '爸妈期待太重，我好像一直在为别人活',
    preview: '每次通话都要报喜不报忧，生怕他们失望，但我真的快被「应该懂事」压垮了…',
    openingMessage:
      '爸妈一直以我为骄傲，每次打电话都在说亲戚朋友多羡慕我，但我最近压力大到喘不过气。我觉得我必须做到最好、不能让他们失望，可我好累，感觉自己一直在为别人活。',
    themeHint: 'family-boundary',
  },
  {
    id: 'insomnia-anxiety',
    badge: '深夜失眠与焦虑',
    title: '连续失眠两周，总担心最坏的事会发生',
    preview: '一到凌晨脑子就开始自动播放所有糟糕假设，越想逼自己睡着越心慌…',
    openingMessage:
      '我最近连续失眠快两周了，一到深夜躺下脑子就停不下来，总是担心未来工作和健康会出最坏的状况。越逼自己必须立刻睡着越心慌，感觉自己彻底失控了。',
    themeHint: 'insomnia-anxiety',
  },
];

export interface ThemeBeaconCluster {
  id: string;
  label: string;
  keywords: string[];
  tomorrowTinyCare: string;
  zhihuLightQuote: string;
  beacons: ZhihuBeaconCard[];
}

export const ZHIHU_BEACON_CLUSTERS: ThemeBeaconCluster[] = [
  {
    id: 'gba-loneliness',
    label: '异地独居与城市孤独疗愈',
    keywords: ['深圳', '独居', '异地', '孤独', '出租屋', '一个人', '哭', '湾区', '想家', '没人懂', '漂泊', '城市'],
    tomorrowTinyCare: '明天下班路上，特意绕道买一束十几块钱的小花或一杯温热甜饮，把回出租屋变成一件有仪式感的小事。',
    zhihuLightQuote: '成年人深夜在出租屋里大哭一场，不是脆弱的证据，而是你替白天那个太懂事的自己，补发了一次迟到的拥抱。',
    beacons: [
      {
        id: 'gba-b1',
        beaconType: 'universality',
        beaconLabel: '知乎同频微光 · 过来人',
        questionTitle: '在深圳/北上广一个人独居打拼，突然情绪崩溃的夜晚是怎么熬过来的？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '我也在深圳第三年对着一碗凉掉的外卖哭到喘不上气。后来我才明白，那不是我不够坚强，而是你一直把所有的体面都给了白天的世界，却忘了给晚上的自己留一点脆弱的配额。',
        warmTakeaway: '在这座灯火通明的城市里，此刻有很多和你一样温柔而疲惫的同路人，你并不孤单。',
        zhihuSearchUrl: zhihuSearch('深圳 独居 情绪崩溃 孤独 怎么走出来'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'gba-b2',
        beaconType: 'clinical',
        beaconLabel: '专业心理师 · 循证科普',
        questionTitle: '为什么白天情绪稳定的人，一回到家关上门就会突然崩溃？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '这在临床心理学上叫「情绪延迟释放」：白天为了应对社交与职场，交感神经一直维持着高警戒防御；直到回到私密空间，大脑确认安全了，压抑了一整天的眼泪才敢涌出来。哭出来其实是神经系统在自救减压。',
        warmTakeaway: '允许眼泪流出来，它不是失控，而是身体在帮你排空积压的皮质醇。',
        zhihuSearchUrl: zhihuSearch('情绪延迟释放 白天正常 晚上崩溃 心理学'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'gba-b3',
        beaconType: 'reframe',
        beaconLabel: '温柔认知松绑',
        questionTitle: '如何和异地打拼时的孤独感和平共处，而不是被它吞噬？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '试着区分「独自一人（Solitude）」和「无人可依（Loneliness）」。先在生活里建立三个低门槛的微小锚点——一家熟络的楼下糖水铺、每周一次不用装强的通话、以及一本只写给自己看的睡前手账。',
        warmTakeaway: '归属感不是等别人颁发的奖状，而是从今晚先温柔接住自己开始的。',
        zhihuSearchUrl: zhihuSearch('异地 独居 孤独感 自我关怀 心理'),
        sourceTag: 'zhihu-curated',
      },
    ],
  },
  {
    id: 'imposter-academic',
    label: '冒名顶替感与科研/职场自我接纳',
    keywords: ['冒牌货', '科研', '论文', '导师', '同学', '同事', '搞砸', '太差', '没用', '成绩', '考核', '绩效', '优秀', '清华'],
    tomorrowTinyCare: '明天打开记事本，只写下过去半年里你克服过的 3 件小难题——用客观事实轻轻反驳脑海里的苛刻声音。',
    zhihuLightQuote: '真正不称职的人从不怀疑自己；只有足够认真、把标准定得太高的人，才常常在深夜怀疑自己是个冒牌货。',
    beacons: [
      {
        id: 'imp-b1',
        beaconType: 'clinical',
        beaconLabel: '专业心理师 · 循证科普',
        questionTitle: '为什么越是在顶尖高校或高强度团队里，越容易觉得自己是「冒牌货」？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '「冒名顶替综合征（Imposter Phenomenon）」在硕博与高成就群体中检出率高达 70%。因为你拿自己「还在试错的后台草稿」，去对比别人「反复精修后的光鲜前台」，大脑自然会产生虚假的落差感。',
        warmTakeaway: '怀疑自己不代表你真的不行，只是你把自己关在了「拿后台比前台」的错觉镜子里。',
        zhihuSearchUrl: zhihuSearch('冒名顶替综合征 科研 焦虑 自我怀疑 心理学'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'imp-b2',
        beaconType: 'universality',
        beaconLabel: '知乎同频微光 · 过来人',
        questionTitle: '读研/工作期间觉得自己一无是处、随时会被淘汰，后来怎么样了？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '我研二那年觉得自己连最基础的文献都读不懂，恨不得退学。后来跟师兄喝完一顿夜宵才发现，连发了顶刊的他也在半夜偷偷删过三版草稿。每个人都是在摇摇晃晃里把路走出来的。',
        warmTakeaway: '把「我必须时刻无所不能」换成「我是一个正在学习、允许卡壳的研究者」。',
        zhihuSearchUrl: zhihuSearch('科研 觉得自己很蠢 冒牌货 过来人 知乎'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'imp-b3',
        beaconType: 'reframe',
        beaconLabel: '温柔认知松绑',
        questionTitle: '如何停止用一次实验失败或绩效波动来全盘否定自己？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '在 CBT 里有一个非常重要的解离练习：把「我是一个失败者」改写为「我目前手里有一个暂时卡住的问题」。问题可以拆解、可以求助，但它永远不等于你的全部人格价值。',
        warmTakeaway: '你不是那个卡住的 Bug，你是那个有能力休息一晚再回来修它的人。',
        zhihuSearchUrl: zhihuSearch('自我价值感 CBT 认知解离 挫折 心理学'),
        sourceTag: 'zhihu-curated',
      },
    ],
  },
  {
    id: 'family-boundary',
    label: '原生家庭期待与温柔边界感',
    keywords: ['爸妈', '父母', '期待', '失望', '别人活', '懂事', '亲戚', '家里', '家庭', '控制', '孝顺', '愧疚'],
    tomorrowTinyCare: '明天给自己留出完全属于自己的 30 分钟，做一件「不为让任何人满意、只因为我喜欢」的小事。',
    zhihuLightQuote: '你可以深爱你的父母，同时诚实地承认：你的人生不是用来替他们兑现遗憾的答卷。',
    beacons: [
      {
        id: 'fam-b1',
        beaconType: 'clinical',
        beaconLabel: '专业心理师 · 循证科普',
        questionTitle: '总觉得不能让父母失望、一直在透支自己去「懂事」，该如何建立心理边界？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '很多高敏感的「好孩子」在不知不觉中替父母扛起了情绪照料的责任。建立心理边界并不意味着不再爱他们，而是温和地把「他们的焦虑」还给他们自己，把「我的人生方向盘」稳稳握回自己手里。',
        warmTakeaway: '允许父母偶尔对你有一点小失望，往往是成年人真正长出自由生命力的起点。',
        zhihuSearchUrl: zhihuSearch('父母期待 边界感 讨好 心理学 家庭治疗'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'fam-b2',
        beaconType: 'universality',
        beaconLabel: '知乎同频微光 · 过来人',
        questionTitle: '从「活在父母期待里」到真正开始为自己而活，是一种怎样的体验？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '第一次拒绝家里安排、坦白我最近也很累的时候，我怕得手都在抖。结果并没有天塌下来——爸妈沉默了两天，后来反而小心翼翼地问我最近吃得好不好。原来很多恐惧，只是小时候留下来的旧回声。',
        warmTakeaway: '温柔而坚定地表达疲惫，反而让亲密关系有机会从「表演优秀」走向「真实相爱」。',
        zhihuSearchUrl: zhihuSearch('为自己而活 摆脱父母期待 心理成长 过来人'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'fam-b3',
        beaconType: 'reframe',
        beaconLabel: '温柔认知松绑',
        questionTitle: '面对亲人沉重的爱，怎样沟通既不爆发争吵又能保护自己？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '试试「先接纳爱意，再划定边界」句式：“爸妈，我知道你们是怕我吃苦才操心，我心里都记着；但这个决定我想按自己的节奏走，走稳了再第一时间跟你们分享。”',
        warmTakeaway: '爱与独立并不冲突，你可以既温柔，又有力量。',
        zhihuSearchUrl: zhihuSearch('和父母沟通 心理边界 非暴力沟通 知乎'),
        sourceTag: 'zhihu-curated',
      },
    ],
  },
  {
    id: 'insomnia-anxiety',
    label: '失眠反刍与广泛性焦虑安抚',
    keywords: ['失眠', '睡不着', '焦虑', '心慌', '最坏', '未来', '失控', '担心', '害怕', '胡思乱想', '反刍', '凌晨'],
    tomorrowTinyCare: '今晚把手机放到一臂之外，把脑海里翻滚的 3 件事随手记在纸上，告诉大脑「明天早上 9 点再统一处理」。',
    zhihuLightQuote: '凌晨两点想出来的绝望结论，从来不具备白天的法律效力——先让身体歇一晚，明天阳光照进来时世界会轻很多。',
    beacons: [
      {
        id: 'ins-b1',
        beaconType: 'clinical',
        beaconLabel: '专业心理师 · 循证科普',
        questionTitle: '为什么越逼自己「必须马上睡着」，反而心跳越快、越清醒？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '这在失眠认知行为疗法（CBT-I）里叫「睡眠努力悖论」：睡眠是副交感神经自然接管的结果，一旦你把入睡当成一场必须考满分的任务，交感神经立刻拉响警报。告诉自己「哪怕闭眼躺着休息也很好」，反而更容易入眠。',
        warmTakeaway: '今晚放下「必须立刻睡着」的考核，安静闭眼休息本身就能恢复 70% 的体力。',
        zhihuSearchUrl: zhihuSearch('CBT-I 失眠 越想睡越睡不着 睡眠努力悖论'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'ins-b2',
        beaconType: 'universality',
        beaconLabel: '知乎同频微光 · 过来人',
        questionTitle: '被广泛性焦虑和深夜胡思乱想折磨了很久，最后是怎么真正好起来的？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '我以前总想消灭焦虑，结果越对抗越恐慌。后来心理咨询师教我把焦虑想象成一个过度尽职的小保安——它拉警报只是想保护你。我每次对它说「谢谢提醒，现在安全，先去歇着吧」，心慌反而慢慢退潮了。',
        warmTakeaway: '不必把焦虑当成要消灭的敌人，温柔看见它，它的音量就会自然调低。',
        zhihuSearchUrl: zhihuSearch('广泛性焦虑 深夜反刍 怎么走出来 ACT 接纳'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'ins-b3',
        beaconType: 'reframe',
        beaconLabel: '温柔认知松绑',
        questionTitle: '大脑停不下来反复预演最坏结果，有哪些 5 分钟见效的心理落地技巧？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '试着给自己设立每天 15 分钟的「专属担忧时段」（比如傍晚 6 点）。凌晨冒出来的担忧，温柔写进备忘录里说一句「我把你排到明天傍晚 6 点处理」，大脑确认不会被遗忘后，反刍开关就会松开。',
        warmTakeaway: '把未解之事安放在纸上，而不是扛在深夜的枕头上。',
        zhihuSearchUrl: zhihuSearch('担忧时段 停止反刍思维 心理技巧 CBT'),
        sourceTag: 'zhihu-curated',
      },
    ],
  },
  {
    id: 'relationship-grief',
    label: '亲密关系失落与自我疗愈',
    keywords: ['分手', '失恋', '前任', '喜欢的人', '恋爱', '感情', '冷战', '吵架', '背叛', '不被爱', '对象'],
    tomorrowTinyCare: '明天把注意力从「对方为什么这样」温柔收回 10 分钟，给自己做一顿热乎的饭或去公园晒一会儿太阳。',
    zhihuLightQuote: '一段关系的结束确实很痛，但它带走的是那段旅途，而不是你值得被温柔爱护的资格。',
    beacons: [
      {
        id: 'rel-b1',
        beaconType: 'clinical',
        beaconLabel: '专业心理师 · 循证科普',
        questionTitle: '分手或亲密关系受挫后为什么会出现真实的胸口疼和戒断反应？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '功能磁共振（fMRI）研究早已证实，情感拒绝激活的脑区与生理疼痛中枢高度重合。你感到胸口发空、反复想翻看聊天记录，并不是你不够洒脱，而是大脑正在经历真实的依恋戒断期。',
        warmTakeaway: '允许自己像对待一次生理伤口一样，给心碎一点按天计算的恢复时间。',
        zhihuSearchUrl: zhihuSearch('分手 戒断反应 神经科学 依恋 怎么走出来'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'rel-b2',
        beaconType: 'universality',
        beaconLabel: '知乎同频微光 · 过来人',
        questionTitle: '那些曾在深夜痛哭觉得再也走不出来的失恋，一年后回头看是什么感觉？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '最痛的前三周我以为天永远黑下去了。后来我每天只要求自己完成三件小事：按时吃饭、下楼走 20 分钟、睡前不看对方动态。某天傍晚吹到深圳湾的海风时，突然发现心里那块石头轻了。',
        warmTakeaway: '痛感不是线性消失的，但每一次你温柔接住自己，都在悄悄把力量拿回来。',
        zhihuSearchUrl: zhihuSearch('失恋 走出来 过来人 治愈 知乎'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'rel-b3',
        beaconType: 'reframe',
        beaconLabel: '温柔认知松绑',
        questionTitle: '如何停止在感情受挫后不断自我归因「是不是我不够好」？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '关系里的错位就像两块拼图弧度不合，不匹配并不代表其中一块有残缺。停止拿别人的反馈当作衡量自己全部价值的尺子，是你送给自己最好的成人礼。',
        warmTakeaway: '一段关系的谢幕，不否定你本来的珍贵与可爱。',
        zhihuSearchUrl: zhihuSearch('亲密关系 自我否定 自我价值 心理学'),
        sourceTag: 'zhihu-curated',
      },
    ],
  },
  {
    id: 'social-burnout',
    label: '社交耗竭与讨好型自我松绑',
    keywords: ['社恐', '讨好', '合群', '同事', '社交', '人际', '委屈自己', '不好意思拒绝', '察言观色', '敏感'],
    tomorrowTinyCare: '明天遇到一件不太想答应的小事时，试着温和地说一次「我先看看时间，稍后回复你」，给自己留 5 分钟缓冲。',
    zhihuLightQuote: '你的高敏感不是脆弱，而是极其精细的雷达——只是别忘了把雷达的开关握在自己手里，该省电时就关机。',
    beacons: [
      {
        id: 'soc-b1',
        beaconType: 'clinical',
        beaconLabel: '专业心理师 · 循证科普',
        questionTitle: '为什么高敏感、习惯照顾别人情绪的人，总是特别容易精力耗竭？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '习惯察言观色的人，大脑在社交场合就像后台同时开了二十个监测进程——替别人预判尴尬、替别人收拾情绪。学会区分「这是我的责任」和「这是他人的情绪课题」，精力立刻回来一半。',
        warmTakeaway: '课题分离不是冷漠，而是让你有余力真诚去爱这个世界的保护罩。',
        zhihuSearchUrl: zhihuSearch('高敏感 讨好型人格 课题分离 精力耗竭'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'soc-b2',
        beaconType: 'universality',
        beaconLabel: '知乎同频微光 · 过来人',
        questionTitle: '从「不敢拒绝任何人」到学会温和表达底线，生活发生了什么变化？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '我以前以为拒绝一次同事就会被孤立。结果当我第一次礼貌说「这个需求我本周排期满了，下周二可以吗」时，对方干脆回了个「好呀没问题」。原来真正消耗我的，一直都是脑补出来的恐惧。',
        warmTakeaway: '温和的拒绝并不会毁掉真关系，反而会帮你筛选出真正尊重你的人。',
        zhihuSearchUrl: zhihuSearch('学会拒绝 讨好型人格 职场人际 过来人'),
        sourceTag: 'zhihu-curated',
      },
      {
        id: 'soc-b3',
        beaconType: 'reframe',
        beaconLabel: '温柔认知松绑',
        questionTitle: '内向或慢热的人，有必要逼自己变得外向合群吗？',
        authorPersona: '编辑整理的搜索话题',
        upvotes: '',
        excerpt:
          '心理学从未把内向定义为需要矫正的缺陷。安静、深度思考与慢热是一种极稀缺的稳定力量——你不必把自己削尖去挤进喧闹的模子，去找到能欣赏你安静频率的角落就足够好。',
        warmTakeaway: '允许自己用舒服的频率呼吸和社交，安静本身就是一种力量。',
        zhihuSearchUrl: zhihuSearch('内向 慢热 自我接纳 人格心理学'),
        sourceTag: 'zhihu-curated',
      },
    ],
  },
];

export function matchBeaconCluster(text: string): ThemeBeaconCluster {
  const normalized = (text || '').toLowerCase();
  let best = ZHIHU_BEACON_CLUSTERS[0];
  let bestScore = -1;

  for (const c of ZHIHU_BEACON_CLUSTERS) {
    let score = 0;
    for (const kw of c.keywords) {
      if (normalized.includes(kw)) score += kw.length >= 2 ? 2.5 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }

  return bestScore > 0 ? best : ZHIHU_BEACON_CLUSTERS[0];
}
