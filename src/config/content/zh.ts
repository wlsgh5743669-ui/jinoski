import type { SiteContent } from "./types";

const siteConfig = {
  name: "JinoSki",
  title: "JinoSki（지노스키）| 韩国大明维瓦尔第滑雪场 双板·单板教学",
  description:
    "JinoSki（지노스키）是位于韩国江原道洪川大明维瓦尔第滑雪场（Vivaldi Park）的双板·单板滑雪学校，距首尔约1.5小时车程。一位教练最多带3人，2小时一对一课程₩140,000起，4岁儿童到成人均可，每节课免费提供照片和视频。",
  url: "https://jinoski.com",
  ogImage: "/images/og-image-2627.jpg",
  locale: "zh_CN",
  keywords: [
    "大明滑雪场滑雪课程",
    "大明滑雪场单板课程",
    "韩国滑雪学校",
    "高端滑雪课程",
    "一对一滑雪教学",
    "朴镇浩滑雪教练",
    "JinoSki",
  ],
};

const contact = {
  phone: "010-4047-7711",
  phoneHref: "tel:+821040477711",
  email: "wlsgh5743668@naver.com",
  kakaoChannel: "https://pf.kakao.com/_RCzHn/chat",
  smartStore: "https://smartstore.naver.com/jinoski",
  instagram: "https://www.instagram.com/jino_ski/",
  youtube: "https://www.youtube.com/@jino_adventure",
  location: "江原道洪川郡西面汉致谷路262号 大明滑雪场（Vivaldi Park）",
  representativeName: "朴珍浩",
  businessRegistrationNumber: "336-14-02452",
  mailOrderSalesNumber: "第2024-仁川富平-2645号",
  meetingPoint: {
    label: "维瓦尔第公园 A售票处内 Good & Goods 店前",
    // TODO: 집합 장소 사진을 public/images/meeting-point.jpg 로 넣고 아래 주석 해제
    // photo: "/images/meeting-point.jpg",
  },
};

const mapLinks = {
  naver: `https://map.naver.com/p/search/${encodeURIComponent(contact.location)}`,
  kakao: `https://map.kakao.com/link/search/${encodeURIComponent(contact.location)}`,
  google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.location)}`,
};

const navLinks = [
  { label: "课程项目", href: "/lessons" },
  { label: "价格说明", href: "/pricing" },
  { label: "公告", href: "/notice" },
  { label: "教练介绍", href: "/instructor" },
  { label: "作品集", href: "/gallery" },
  { label: "人生照", href: "/snap" },
  { label: "青少年等级", href: "/junior" },
  { label: "客户评价", href: "/reviews" },
  { label: "FAQ", href: "/faq" },
  { label: "预约咨询", href: "/reserve" },
  { label: "连住报价", href: "/quote" },
  { label: "我的报价", href: "/quote/my" },
];

const heroContent = {
  // 11-24: 与韩文版相同 — 地点+项目标题，评分和教练放在按钮上方
  eyebrow: "",
  trustLine: "学员满意度 4.8 · 大明滑雪场第8个雪季",
  headline: ["大明滑雪场", "双板·单板滑雪课程"],
  description: "1对1或最多3人小班。持证教练通过无线耳机实时指导。",
  teamLabel: "{n}位持证教练",
  teamLink: "认识教练团队",
  primaryCta: { label: "立即预约", href: "/reserve" },
  secondaryCta: { label: "查看价格", href: "/pricing" },
  videoSrc: "/videos/hero-carving.mp4",
  videoSrcMobile: "/videos/hero-carving-mobile.mp4",
  posterSrc: "/images/hero-poster.jpg",
};

const statsEyebrow = "Trusted by Hundreds of Skiers";

const stats = [
  {
    target: 2500,
    decimals: 0,
    suffix: "+",
    label: "LESSONS COMPLETED",
    description: "迄今为止完成的高端课程",
  },
  {
    target: 670,
    decimals: 0,
    suffix: "+",
    label: "HAPPY STUDENTS",
    description: "累计学员人数",
  },
  {
    target: 8,
    decimals: 0,
    suffix: "+",
    label: "YEARS EXPERIENCE",
    description: "大明滑雪场教学经验",
  },
  {
    target: 4.8,
    decimals: 1,
    suffix: "★",
    label: "CUSTOMER RATING",
    description: "学员真实平均满意度",
  },
];

const whyJinoSki = [
  {
    number: "01",
    image: "/images/team-group.jpg",
    highlight: "8年以上经验",
    title: "丰富的现场经验",
    description: "凭借8年以上的教学经验，提供符合您水平与目标的课程。",
    icon: "Award",
  },
  {
    number: "02",
    image: "/images/gallery-3.jpg",
    highlight: "1:1定制课程",
    title: "个性化课程",
    description: "从初级到高级，根据个人水平和目标量身定制一对一课程，助您快速进步。",
    icon: "UserCheck",
  },
  {
    number: "03",
    image: "/images/gallery-23.jpg",
    highlight: "大明滑雪场专属",
    title: "大明滑雪场专家",
    description: "充分考虑大明滑雪场的雪道与地形，提供高效且令人满意的课程。",
    icon: "Mountain",
  },
  {
    number: "04",
    image: "/images/gallery-21.jpg",
    highlight: "照片·视频拍摄",
    title: "高端摄影服务",
    description: "以照片和视频记录课程中珍贵的瞬间，让您长久珍藏冬日回忆。",
    icon: "Camera",
  },
  {
    number: "05",
    image: "/images/why-radio-coaching.jpg",
    highlight: "无线耳机",
    title: "对讲机实时指导",
    description:
      "通过无线耳机（对讲机）在雪道上也能实时传达讲解和反馈，学得更快更准确。",
    icon: "Radio",
  },
  {
    number: "06",
    highlight: "保险 · EFR认证",
    title: "安全第一",
    description:
      "JinoSki 课程只由已投保责任保险的教练授课；拥有急救（EFR）教练资格的教练从热身到安全守则都细心把关。",
    icon: "ShieldCheck",
  },
];

const lessonPrograms = [
  {
    slug: "beginner-intro",
    level: "入门",
    title: "入门课程",
    duration: "2小时",
    description: "专为初次滑雪者设计的基础姿势与刹车训练课程。",
    image: "/images/lesson-intro.jpg",
  },
  {
    slug: "basic",
    level: "初级",
    title: "初级课程",
    duration: "2小时",
    description: "稳定掌握转弯与平缓雪道滑行的课程。",
    image: "/images/lesson-basic.jpg",
  },
  {
    slug: "intermediate",
    level: "中级",
    title: "中级课程",
    duration: "2小时",
    description: "训练平行转弯与应对多样雪道能力的实战课程。",
    image: "/images/lesson-intermediate.jpg",
  },
  {
    slug: "advanced",
    level: "高级",
    title: "高级课程",
    duration: "2小时",
    description: "掌握转弯技巧（Carving）、蘑菇道与自由式等高级技术的课程。",
    image: "/images/lesson-advanced.jpg",
  },
  {
    slug: "one-day",
    level: "单日",
    title: "单日课程",
    duration: "全天集中",
    description: "在有限时间内实现最大效果的一日速成课程。",
    image: "/images/lesson-oneday.jpg",
  },
  {
    slug: "kids",
    level: "幼儿",
    title: "幼儿课程",
    duration: "2小时",
    description: "4周岁起 · 以游戏方式让儿童轻松适应雪地的专属课程（双板·单板）。",
    image: "/images/lesson-kids.jpg",
  },
];

const scheduleTimes = {
  twoHour: [
    { label: "第1节（上午）", time: "09:00 ~ 11:00" },
    { label: "第2节（上午）", time: "11:00 ~ 13:00" },
    { label: "第3节（下午）", time: "13:20 ~ 15:20" },
    { label: "第4节（下午）", time: "15:30 ~ 17:30" },
    { label: "第5节（夜间）", time: "19:00 ~ 21:00" },
  ],
  threeHour: [
    { label: "上午", time: "09:30 ~ 12:30" },
    { label: "下午", time: "14:00 ~ 17:00" },
    { label: "夜间", time: "19:00 ~ 22:00" },
  ],
  fourHour: [
    { label: "上午", time: "09:00 ~ 13:00" },
    { label: "下午", time: "13:20 ~ 17:20" },
    { label: "夜间", time: "19:00 ~ 23:00" },
  ],
};

const lessonPricing: SiteContent["lessonPricing"] = [
  {
    program: "2h",
    rows: [
      { people: "1:1", price: "140,000韩元" },
      { people: "1:2", price: "200,000韩元" },
      { people: "1:3", price: "240,000韩元" },
    ],
  },
  {
    program: "3h",
    rows: [
      { people: "1:1", price: "210,000韩元" },
      { people: "1:2", price: "300,000韩元" },
      { people: "1:3", price: "360,000韩元" },
    ],
  },
  {
    program: "4h",
    rows: [
      { people: "1:1", price: "280,000韩元" },
      { people: "1:2", price: "400,000韩元" },
      { people: "1:3", price: "480,000韩元" },
    ],
  },
];

const fullCarePrograms: SiteContent["fullCarePrograms"] = [
  {
    slug: "one-day",
    icon: "🎿",
    name: "One Day Full Care",
    tagline: "从见面到拍摄，满满当当的一整天高端单日课程",
    duration: "上午3小时30分 + 下午3小时30分",
    rows: [
      { people: "1p", price: "550,000韩元" },
      { people: "2p", price: "700,000韩元" },
      { people: "3p", price: "900,000韩元" },
    ],
    priceNote: "已包含大明滑雪场教学许可证（挂牌）费用。",
    schedule: [
      {
        time: "08:40",
        title: "见面及装备检查",
        items: ["与教练见面", "装备及安全检查", "确认课程目标与水平", "个性化课程说明"],
      },
      {
        time: "09:00 ~ 12:30",
        title: "上午课程（3小时30分）",
        items: ["提升基础姿势与平衡感", "转弯及基础技术纠正", "个人专属指导", "实时反馈"],
      },
      {
        time: "12:30 ~ 13:00",
        title: "午餐及休息（30分钟）",
        items: ["享用午餐", "上午课程反馈", "下午课程计划说明"],
      },
      {
        time: "13:00 ~ 16:30",
        title: "下午课程（3小时30分）",
        items: ["雪道实战滑行", "个人技术提升", "体验多种雪道", "拍摄照片与视频"],
      },
      {
        time: "16:30 ~ 16:40",
        title: "课程收尾",
        items: ["传送照片及视频", "个人反馈", "后续练习方向指导", "纪念合影"],
      },
    ],
    included: [
      "上午·下午各3小时30分高端课程（不含用餐时间）",
      "上午+下午集中指导",
      "个性化课程安排",
      "拍摄照片与视频",
      "视频回顾与反馈",
      "含午餐",
    ],
  },
  {
    slug: "night",
    icon: "🌙",
    name: "Night Full Care",
    tagline: "在压雪后最佳雪质中体验的高端夜间课程",
    description:
      "JinoSki 的 Night Full Care 是从下午延续到夜晚的高端项目（下午3小时30分 + 夜间3小时）。下午打好基础与姿势，压雪之后在最佳雪质中体验更加精进的课程。",
    duration: "下午3小时30分 + 夜间3小时",
    rows: [
      { people: "1p", price: "550,000韩元" },
      { people: "2p", price: "700,000韩元" },
      { people: "3p", price: "900,000韩元" },
    ],
    priceNote: "已包含大明滑雪场教学许可证（挂牌）费用。",
    schedule: [
      {
        time: "13:40",
        title: "见面及装备检查",
        items: ["与教练见面", "装备及安全检查", "确认课程目标与水平", "个性化课程说明"],
      },
      {
        time: "14:00 ~ 17:30",
        title: "下午课程（3小时30分）",
        items: [
          "提升基础姿势与平衡感",
          "个人专属课程",
          "转弯及技术纠正",
          "雪道适应训练",
          "分级别专属指导",
          "拍摄照片与视频",
        ],
      },
      {
        time: "17:30 ~ 19:00",
        title: "晚餐及压雪时间",
        items: ["享用晚餐", "休息及课程反馈", "等待压雪完成"],
      },
      {
        time: "19:00 ~ 22:00",
        title: "压雪后夜间课程（3小时）",
        items: [
          "在压雪后最佳雪质中授课",
          "转弯技巧（Carving）及进阶技术训练",
          "多种雪道实战滑行",
          "个人专属反馈",
          "夜间照片与视频拍摄",
        ],
      },
      {
        time: "22:00 ~ 22:20",
        title: "课程收尾 · 结束",
        items: ["传送照片及视频", "个人反馈", "后续练习方向指导", "纪念合影"],
      },
    ],
    included: [
      "下午3小时30分 + 夜间3小时高端课程（不含用餐时间）",
      "下午+压雪后夜间集中指导",
      "个性化课程安排",
      "拍摄照片与视频",
      "视频回顾与反馈",
      "含晚餐",
    ],
    recommendedFor: [
      "希望在压雪后最佳雪质中上课的人",
      "希望集中学习转弯技巧（Carving）及中高级技术的人",
      "希望体验夜滑魅力的人",
      "希望用照片和视频记录特别冬日瞬间的人",
    ],
  },
];

const liftPassPricing: SiteContent["liftPassPricing"] = [
  { program: "2h", durationLabel: "2小时", price: "25,000韩元" },
  { program: "3h", durationLabel: "3小时", price: "35,000韩元" },
  { program: "4h", durationLabel: "4小时", price: "50,000韩元" },
];

const preLessonGuidance: SiteContent["preLessonGuidance"] = {
  title: "上课前请务必确认",
  description: "为了安全愉快地完成课程，请提前确认以下事项。",
  items: [
    {
      icon: "🎒",
      title: "准备物品",
      description:
        "请准备防水滑雪服、手套、护目镜和备用袜子。也可以租借装备和服装，预约时告知我们即可。",
    },
    {
      icon: "⏰",
      title: "到达时间",
      description: "集合地点为大明维瓦尔第公园 A售票处内 Good & Goods 店前。请提前20~30分钟到达。",
    },
    {
      icon: "🎫",
      title: "乘坐缆车的缆车票",
      description:
        "乘坐缆车的缆车票与课程费分开（也不同于教学许可费）。JinoSki学员可按原价7折购买缆车票和装备，与课程费一起付给JinoSki，当天现场领取即可。",
    },
    {
      icon: "📞",
      title: "取消 · 退款 · 改期",
      description:
        "退款规定：课程3天前取消全额退款，1~2天前取消退款50%，当天取消或未到场不予退款。课程2天前可免费改期1次（限教练有空的日期及本雪季内），之后按退款规定处理。如因恶劣天气雪道停止运营，可免费改期或全额退款。",
    },
    {
      icon: "🌨️",
      title: "恶劣天气时",
      description: "如因大雪、大风等导致滑雪道管制，我们会与您协商调整日程。",
    },
  ],
  reminderGreeting: (name, date, program, timeSlot) =>
    `您好${name}！我是JinoSki，提醒您明天(${date})有${program} ${timeSlot}课程 :)\n请提前确认以下上课须知。`,
  reminderClosing: "明天见！",
};

// TODO: translate — Korean content shown to ZH visitors until translated.
const faq: SiteContent["faq"] = [
  {
    question: "从来没滑过雪，也可以学吗？",
    answer:
      "当然可以。\n从穿戴装备、基本姿势、摔倒与起身，到安全停止，我们都会从零开始耐心教学，按照您的节奏安全进步。",
  },
  {
    question: "孩子可以考官方滑雪等级吗？",
    answer:
      "可以。我们提供韩国滑雪指导者联盟（KSIA）官方「青少年滑雪技术等级」考核，对象为7~17周岁双板学员，共10个等级（白色→金色徽章）。2小时内确认水平、练习后直接考核，通过后颁发等级徽章和证书。考到7级，满18岁时自动获得双板指导者 Level 1 资格。\n费用和预约请看菜单「青少年等级」。",
  },
  {
    question: "几岁可以开始上课？",
    answer:
      "滑雪和单板均从满4周岁开始。\n儿童到成人都可以报名，课程会根据年龄和水平量身定制。",
  },
  {
    question: "课程时间是怎样的？",
    answer:
      "各类课程时段如下：\n\n2小时课程\n· 上午 09:00~11:00 / 11:00~13:00\n· 下午 13:20~15:20 / 15:30~17:30\n· 夜间 19:00~21:00\n\n3小时课程：09:30~12:30 / 14:00~17:00 / 19:00~22:00\n4小时课程：09:00~13:00 / 13:20~17:20 / 19:00~23:00\n\n另有全天全程陪护（08:40集合~16:30）和夜间全程陪护（13:40集合 · 14:00~17:30 + 19:00~22:00）。",
  },
  {
    question: "没有装备也能上课吗？",
    answer:
      "可以。\n双板、单板、雪鞋、头盔、雪服等都可以租借，预约时告诉我们即可。",
  },
  {
    question: "缆车票需要另外购买吗？",
    answer:
      "缆车票与课程费分开。\nJinoSki学员可按原价7折购买缆车票和装备租赁，与课程费一起付给JinoSki。当天现场直接领取，无需在售票处排队。",
  },
  {
    question: "课程费以外还有其他费用吗？",
    answer:
      "有。\n可能需要缆车票、教学许可证（挂牌）费用、装备租赁和雪服租赁等，预约前会说明所有预计费用。",
  },
  {
    question: "一个人可以报名吗？",
    answer:
      "当然可以。\n从1:1私教到家庭、朋友、情侣的小组课都可以。",
  },
  {
    question: "会拍照和录像吗？",
    answer:
      "会。\n课程中会为您拍摄自然的照片和视频，留下珍贵的冬日回忆。",
  },
  {
    question: "下雨或下雪也上课吗？",
    answer:
      "大部分情况下正常进行。\n如因天气导致雪道停运，可免费改期或全额退款。",
  },
  {
    question: "什么时候预约比较好？",
    answer:
      "建议尽早预约。\n周末和旺季很快约满，想要理想时段建议至少提前1~2周预约。",
  },
  {
    question: "上课当天需要提前多久到？",
    answer:
      "请在课程开始前20~30分钟到达。\n考虑到租装备和换衣服的时间，建议预留充足时间。",
  },
  {
    question: "应该穿什么？",
    answer:
      "建议穿防水滑雪服。\n为了安全建议佩戴手套、头盔和雪镜，没有的话可以租借。",
  },
  {
    question: "也有单板和轮滑滑雪课程吗？",
    answer:
      "有的。\nJINO SKI & BOARD SCHOOL 教授以下项目：\n\n· 🎿 双板\n· 🏂 单板\n· 🛼 轮滑滑雪\n\n轮滑滑雪是雪季前很好的陆地训练，能提升平衡、立刃感觉和转弯技术，适合初学者到高级者。",
  },
  {
    question: "有中级、高级课程吗？",
    answer:
      "有。\n从姿势纠正到刻滑、短弯、长弯、猫跳、陡坡，根据您的目标进行专业教学。",
  },
  {
    question: "JINO SKI的教学方式有什么不同？",
    answer:
      "量身定制的高端课程。\n不是单纯跟着滑，而是分析您目前的水平，集中改进不足之处，并通过实时反馈快速准确地提升。",
  },
  {
    question: "取消、退款和改期怎么处理？",
    answer:
      "退款规定：\n· 课前3天以上取消：100%退款\n· 课前1~2天取消：50%退款\n· 当天取消及爽约：不退款\n\n改期\n· 最晚在课前2天可免费改期1次（教练有空的日期，雪季内）\n· 之后的改期或取消按上述退款规定处理\n· 如因天气导致雪道停运：免费改期或全额退款",
  },
  {
    question: "JINO SKI & BOARD SCHOOL的特色是什么？",
    answer:
      "不只是上课，而是最好的冬季体验。\n\n✅ 专业教练的系统课程\n✅ 1:1 高端定制教学\n✅ 双板 · 单板 · 轮滑滑雪专业教学\n✅ 照片与视频拍摄服务\n✅ 课后个性化反馈\n✅ 从初级到高级的系统课程\n✅ 安全第一的教学体系",
  },
  {
    question: "什么是教学许可证（挂牌）费用？",
    answer:
      "教学许可证是在大明维瓦尔第滑雪场进行外部教学所需的官方许可。\n按滑雪场规定，外部教学必须佩戴，费用与课程费分开收取。\n※ 该费用并非JINO SKI & BOARD SCHOOL收取，而是滑雪场规定的官方费用。",
  },
  {
    question: "教学许可证在哪里购买？",
    answer:
      "无需自行购买。\n预约确认后，我们会告知办理流程，按指引进行即可。",
  },
  {
    question: "教练也需要缆车票吗？",
    answer:
      "不需要。\n教练的缆车使用已包含在教学许可证中，您只需准备自己的缆车票。",
  },
  {
    question: "课程费包含哪些内容？",
    answer:
      "包含\n· 🎿 专业教练的定制课程\n· 📚 分级课程\n· ✅ 姿势纠正与实时反馈\n· 📸 照片与视频拍摄（提供时）\n· 📝 课后反馈\n\n另付费用\n· 🎫 缆车票\n· 🦺 教学许可证费用\n· 🎿 装备租赁\n· 👕 雪服租赁\n· 🍽️ 餐饮及个人费用",
  },
  {
    question: "外国人也可以上课吗？",
    answer:
      "可以。\n我们欢迎外国客人。\n\n🇰🇷 韩语\n🇺🇸 英语（基本沟通）\n🇨🇳 中文（基本沟通）",
  },
  {
    question: "可以当天预约吗？",
    answer:
      "可以。\n当天预约需视教练档期而定。周末和旺季常常提前约满，建议提前预约。",
  },
  {
    question: "上课需要准备什么？",
    answer:
      "请确认以下物品。\n\n必备\n· 🎿 双板或单板装备（可租借）\n· 🎫 缆车票\n· 🦺 教学许可证（外部教学时）\n\n建议准备\n· 🧥 防水滑雪服\n· 🧤 手套\n· 🥽 雪镜\n· 🪖 头盔\n· 🧦 备用袜子\n· 💧 饮用水或饮料\n\n没有装备或雪服可以租借，预约时会提前告知。",
  },
  {
    question: "如何付款？",
    answer:
      "① 我们确认教练与时间后，请支付全款，收到后预约即确认。\n② 上课当天无需再付课程费。\n③ 缆车票·装备租赁（原价7折）与课程费一起付给JinoSki，当天现场直接领取即可。\n\n· PayPal 或国际信用卡（美元）——海外客人最方便，确认时会告知准确的美元金额。\n· 韩国银行转账（韩元）：国民银行 (KB) 010-4047-7711，收款人 박진호 (PARK JINHO) · Jino Company。可用 Wise 等汇款 App 汇韩元。\n\n价格以韩元为准，网站上显示的美元金额仅供参考。",
  },
  {
    question: "可以用支付宝或微信支付吗？",
    answer:
      "目前暂不支持在线支付宝或微信支付，请先使用 PayPal 或国际信用卡付款。我们正在准备现场二维码付款，开通后会在本页更新。",
  },
];

const faqCta: SiteContent["faqCta"] = {
  eyebrow: "预约咨询",
  title: "告诉我们您想要的日期、时间和人数",
  description: "我们会尽快为您确认预约情况。与JinoSki一起体验安全愉快的冬天。",
  bookButton: "在线预约",
  kakaoButton: "通过KakaoTalk咨询",
};

const pricingCta: SiteContent["pricingCta"] = {
  eyebrow: "预约咨询",
  title: "找到心仪的时间表了吗？",
  description: "现在就预约，在您想要的日期与我们在雪场相见。",
  bookButton: "立即预约",
  kakaoButton: "通过KakaoTalk咨询",
};

const reviewsCta: SiteContent["reviewsCta"] = {
  eyebrow: "预约咨询",
  title: "成为下一篇后记的主人公",
  description: "像上面的学员一样，与JinoSki一起开启满意的冬天。",
  bookButton: "立即预约",
  kakaoButton: "通过KakaoTalk咨询",
};

const galleryCta: SiteContent["galleryCta"] = {
  eyebrow: "预约咨询",
  title: "这样的瞬间，您也可以拥有",
  description: "立即预约以照片和视频记录的高端课程。",
  bookButton: "立即预约",
  kakaoButton: "通过KakaoTalk咨询",
};

const seasonProgram: SiteContent["seasonProgram"] = {
  title: "26/27 季节课程 8次套餐",
  subtitle: "适合希望整个雪季持续学习的学员 · 可自由选择时间预约",
  passes: ["2小时 × 8次课程"],
  priceRows: [
    { people: "1:1", price: "1,120,000韩元" },
    { people: "1:2", price: "1,600,000韩元" },
    { people: "1:3", price: "1,920,000韩元" },
  ],
  benefits: [
    {
      icon: "📈",
      title: "系统性的实力提升",
      description:
        "通过每次课程延续的个性化课程安排，持续纠正姿势，从基础到卡宾、短转弯等目标循序渐进地成长。",
    },
    {
      icon: "👨‍🏫",
      title: "专属教练的1:1定制反馈",
      description:
        "每堂课教练都会记录学员的优点和需要改进的地方并给予反馈，帮助更高效地提升实力。",
    },
    {
      icon: "🎥",
      title: "提供照片・视频拍摄",
      description:
        "课程中精彩的滑行与滑雪瞬间将以照片和视频记录下来。不仅有助于提升实力，也能长久保存冬季的珍贵回忆。",
    },
    {
      icon: "⏰",
      title: "自由预约喜欢的时间",
      description:
        "季节期间可根据个人日程调整预约，上班族、学生、家庭都能没有负担地持续上课。",
    },
    {
      icon: "🏆",
      title: "季末实力大不同",
      description:
        "并非一两次体验，而是通过持续反复的练习，完成自信的滑行与稳定的滑雪。季节结束时，您会明显感受到与之前不同的自己。",
    },
  ],
  priceNote: "教学许可证（挂牌）费用另计。价格根据人数（1:1 / 1:2 / 1:3）有所不同，日程请通过电话或KakaoTalk咨询。",
  phoneButton: "电话咨询",
  kakaoButton: "KakaoTalk咨询",
};

const instructor = {
  name: "朴镇浩",
  role: "Lead Instructor · Founder of JinoSki",
  tagline: "教授冬天，记录瞬间。",
  photo: "/images/instructor-jinho.jpg",
  video: "/videos/instructor-intro.mp4",
  bio: [
    "冬天会过去，但那天的心动会长久留存。JinoSki 不仅仅是教滑雪的时间，更希望与您一起创造值得铭记一生的冬日瞬间。",
    "凭借8年以上的现场教学经验，在大明滑雪场进行滑雪与单板滑雪课程教学。从初次接触滑雪的入门者，到以提升实力为目标的高级学员，都能获得符合个人水平与目标的系统化专属课程。",
    "同时也是一名摄影师，用照片和视频记录课程中珍贵的瞬间。",
  ],
  certifications: [
    { icon: "🎿", label: "大韩滑雪指导者联盟 滑雪 Level 2", image: "/images/certs/cert-ski-l2-jinho.jpg" },
    { icon: "🏂", label: "大韩滑雪指导者联盟 单板滑雪 Level 1", image: "/images/certs/cert-sb-l1-jinho.jpg" },
    { icon: "🤿", label: "PADI 开放水域潜水教练（OWSI）" },
    { icon: "❤️", label: "紧急救护员（EFR）教练资格" },
    { icon: "📷", label: "国家技术资格 摄影技能士" },
  ],
  experienceYears: 8,
  sns: {
    instagram: contact.instagram,
    youtube: contact.youtube,
  },
};

const teamCertificates: SiteContent["teamCertificates"] = {
  eyebrow: "Certified Instructors",
  title: "持有官方资格的教练团队",
  description: "JinoSki 所有教练均持有官方指导者资格（大韩滑雪指导者联盟 KSIA 或日本 SAJ）。点击证书可放大查看。（为保护个人信息，姓名及出生日期已遮挡）",
  items: [
    { image: "/images/certs/cert-ski-l2-jinho.jpg", level: "ski2" },
    { image: "/images/certs/cert-sb-l1-jinho.jpg", level: "sb1" },
    { image: "/images/certs/cert-ski-l1-01.jpg", level: "ski1" },
    { image: "/images/certs/cert-ski-l1-02.jpg", level: "ski1" },
    { image: "/images/certs/cert-ski-l1-03.jpg", level: "ski1" },
    { image: "/images/certs/cert-ski-l1-04.jpg", level: "ski1" },
    { image: "/images/certs/cert-ski-l1-05.jpg", level: "ski1" },
    { image: "/images/certs/cert-ski-l1-06.jpg", level: "ski1" },
    { image: "/images/certs/cert-ski-l1-07.jpg", level: "ski1" },
    { image: "/images/certs/cert-sb-l1-01.jpg", level: "sb1" },
    { image: "/images/certs/cert-sb-l1-02.jpg", level: "sb1" },
    { image: "/images/certs/cert-sb-l1-03.jpg", level: "sb1" },
    { image: "/images/certs/cert-sb-l1-04.jpg", level: "sb1" },
  ],
  levelLabels: { ski2: "双板 Level 2", ski1: "双板 Level 1", sb1: "单板 Level 1" },
  topTier: { label: "Level 2 · Teaching 2", names: ["Jinho Park", "Teru Onodera"] },
};

// TODO: 샘플 영상(public/videos/sample.mp4)·사진(public/images/samples/*.jpg)을 넣고 아래를 채우면 섹션이 자동으로 나타나요.
const shootSamples: SiteContent["shootSamples"] = {
  eyebrow: "Photo & Film",
  title: "拍摄成果示例",
  description: "课程中为您拍摄并发送的真实照片·视频示例。",
  // video: "/videos/sample.mp4",
  // poster: "/images/samples/poster.jpg",
  images: [],
  viewCertLabel: "查看证书",
};

const galleryItems = [
  { type: "image", src: "/images/gallery-1.jpg", alt: "在大明维瓦尔第滑雪场雪道上摆姿势的单板学员", tall: true },
  { type: "image", src: "/images/gallery-2.jpg", alt: "沿橙色护栏刻滑转弯的儿童滑雪者" },
  { type: "image", src: "/images/gallery-3.jpg", alt: "JinoSki 教练跪下帮幼儿调整单板姿势", tall: true },
  { type: "image", src: "/images/gallery-4.jpg", alt: "教练与孩子并排沿护栏滑下", tall: true },
  { type: "image", src: "/images/gallery-5.jpg", alt: "在维瓦尔第 Ski World 雪道下进行的 JinoSki 团体课程" },
  { type: "image", src: "/images/gallery-6.jpg", alt: "戴着雪镜竖起大拇指的 JinoSki 创始人朴镇浩教练", tall: true },
  { type: "image", src: "/images/gallery-7.jpg", alt: "在 VIVALDI PARK 护栏旁初级道陪孩子滑雪的教练" },
  { type: "image", src: "/images/gallery-8.jpg", alt: "教练紧跟在孩子身边查看姿势", tall: true },
  { type: "image", src: "/images/gallery-9.jpg", alt: "阳光下高举双手的幼儿滑雪学员", tall: true },
  { type: "image", src: "/images/gallery-10.jpg", alt: "戴头盔和雪镜微笑的幼儿学员" },
  { type: "image", src: "/images/gallery-11.jpg", alt: "在雪道上比V字手势的青少年学员", tall: true },
  { type: "image", src: "/images/gallery-12.jpg", alt: "回头微笑的青少年滑雪学员", tall: true },
  { type: "image", src: "/images/gallery-13.jpg", alt: "拄着雪杖听教练讲解的学员", tall: true },
  { type: "image", src: "/images/gallery-14.jpg", alt: "戴绿色臂章在雪道上等候的学员", tall: true },
  { type: "image", src: "/images/gallery-15.jpg", alt: "站在雾凇树林间雪道上的滑雪者", tall: true },
  { type: "image", src: "/images/gallery-16.jpg", alt: "晴空下雪景中的滑雪者", tall: true },
  { type: "image", src: "/images/gallery-17.jpg", alt: "用相机查看课程视频的 JinoSki 教练", tall: true },
  { type: "image", src: "/images/gallery-18.jpg", alt: "JinoSki 教练与儿童学员的自拍合影", tall: true },
  { type: "image", src: "/images/gallery-19.jpg", alt: "课后教练与孩子的合影", tall: true },
  { type: "image", src: "/images/gallery-20.jpg", alt: "蓝天下举着雪杖合影的教练与学员", tall: true },
  { type: "image", src: "/images/gallery-21.jpg", alt: "用长焦镜头为学员拍照的 JinoSki 教练", tall: true },
  { type: "image", src: "/images/gallery-22.jpg", alt: "在维瓦尔第雪道上排队练习的团体课程", tall: true },
  { type: "image", src: "/images/gallery-23.jpg", alt: "在宽阔初级道上练习转弯的团体课程" },
  { type: "image", src: "/images/gallery-24.jpg", alt: "跟着教练排成一列滑下的团体课程" },
  { type: "image", src: "/images/gallery-25.jpg", alt: "逆光雪道上的团体滑雪课程", tall: true },
  { type: "image", src: "/images/gallery-26.jpg", alt: "为家庭学员示范动作的 JinoSki 教练", tall: true },
  { type: "image", src: "/images/gallery-27.jpg", alt: "全家一起学滑雪", tall: true },
  { type: "image", src: "/images/gallery-28.jpg", alt: "压低重心练习刻滑转弯的学员" },
  { type: "image", src: "/images/gallery-29.jpg", alt: "在雪道上与教练交谈的青少年学员", tall: true },
  { type: "image", src: "/images/gallery-30.jpg", alt: "在教练自拍后方挥手的青少年滑雪学员", tall: true },
  { type: "image", src: "/images/gallery-31.jpg", alt: "在雪道上一起自拍的 JinoSki 教练们", tall: true },
  { type: "image", src: "/images/gallery-32.jpg", alt: "初级雪道上跟着教练练习姿势的家庭小组课", tall: true },
  { type: "image", src: "/images/gallery-33.jpg", alt: "JinoSki 教练为两位外国学员讲解动作", tall: true },
  { type: "image", src: "/images/gallery-34.jpg", alt: "在维瓦尔第公园日出雪道前与教练合影的外国学员", tall: true },
  { type: "image", src: "/images/gallery-35.jpg", alt: "教练从后方扶着幼儿一起滑下", tall: true },
  { type: "image", src: "/images/gallery-36.jpg", alt: "教练在 Blues 雪道上教孩子握雪杖", tall: true },
  { type: "image", src: "/images/gallery-37.jpg", alt: "晴天站在雪道上的青少年滑雪学员", tall: true },
  { type: "image", src: "/images/gallery-38.jpg", alt: "在造雪机前的三位儿童滑雪学员", tall: true },
  { type: "image", src: "/images/gallery-39.jpg", alt: "夜间灯光下独自滑下的儿童学员", tall: true },
  { type: "image", src: "/images/gallery-40.jpg", alt: "阴天在雪道上摆出搞怪姿势的三个孩子", tall: true },
];

// 네이버 스마트스토어 실제 구매 리뷰 (2026-09-25 엑셀 내보내기: 24/25·25/26 시즌 + 26/27 시즌은 맨 위)
const reviews: SiteContent["reviews"] = [
  // 26/27 시즌 스마트스토어 리뷰 (2026-12-29 상품 리뷰에서 가져옴 · 5점만)
  {
    name: "best******",
    rating: 5,
    lesson: "All-in-One 套餐",
    category: "kids",
    date: "2026.12.27",
    photo: "/images/reviews/r-best-20261227.jpg",
    content:
      "孩子学得非常开心。\n教练很亲切，按照孩子的水平耐心讲解。\n谢谢！",
  },
  {
    name: "dm****",
    rating: 5,
    lesson: "4小时集中课程",
    category: "basic",
    date: "2026.12.26",
    photo: "/images/reviews/r-dm-20261226.jpg",
    content:
      "短时间内水平提高了很多。反馈也很到位，下次还会来找 JinoSki。",
  },
  {
    name: "kh00***",
    rating: 5,
    lesson: "雪季8次课程",
    category: "season",
    date: "2026.12.23",
    photo: "/images/reviews/r-kh00-20261223.jpg",
    content:
      "孩子第一次接触滑雪，教练从基础开始一步步教，即使雪道很拥挤也教得非常细心。",
  },
  {
    name: "sens*****",
    rating: 5,
    lesson: "All-in-One 套餐",
    category: "kids",
    date: "2026.12.11",
    photo: "/images/reviews/r-sens-20261211.jpg",
    content:
      "教练一步步教，让第一次滑雪的孩子慢慢适应。孩子说很喜欢，下次还想再上课。",
  },
  {
    name: "n_****",
    rating: 5,
    lesson: "儿童 1对1 课程",
    category: "kids",
    date: "2026.12.08",
    photo: "/images/reviews/r-n-20261208a.jpg",
    content:
      "孩子跟着亲切的教练开心地学了滑雪，很满意。",
  },
  {
    name: "n_****",
    rating: 5,
    lesson: "幼儿 1对1 课程",
    category: "kids",
    date: "2026.12.08",
    photo: "/images/reviews/r-n-20261208b.jpg",
    content:
      "老师非常亲切，教得很好。",
  },
  {
    name: "a080***",
    rating: 5,
    lesson: "One Day Full Care",
    category: "full",
    date: "2026.11.12",
    photo: undefined,
    content:
      "最棒了，真的非常非常好。",
  },
  {
    name: "srlo****",
    rating: 5,
    lesson: "One Day Full Care",
    category: "full",
    date: "2026.02.01",
    photo: "/images/reviews/review-fullcare-srlo.jpg",
    content:
      "我们在别处也上过全程陪护课，但这里是我和孩子们都真正满意的地方！\n孩子说还想去滑雪，还说一定要Jino老师和Ari老师才去，甚至说如果只有音乐剧那个时间，宁愿不看音乐剧。\n反馈也很细致，把不足之处和进度都讲得很清楚，照片就更不用说了～拍得又美又清晰！\n在现场已经道过谢，但还是想在这里再说一次！\n非常感谢，辛苦了。\n孩子们特别开心，我也很开心^-^",
  },
  {
    name: "o_oa****",
    rating: 5,
    lesson: "One Day Full Care",
    category: "full",
    date: "2026.01.17",
    photo: "/images/reviews/review-fullcare-o_oa.jpg",
    content:
      "5年来每个冬天都会上滑雪课，这次是我和孩子都最满意的一次。\n孩子主动说这是遇到过的老师里绝对的第一名，\n第一次滑雪的侄子说滑雪成了他最喜欢的运动，还一定要老师的联系方式。\n孩子们上着细心的全程陪护课，大人们则可以去周边美食店悠闲放松，\n对大家来说都是有意义又舒适的时光。\n衷心感谢。",
  },
  {
    name: "n430***",
    rating: 5,
    lesson: "One Day Full Care",
    category: "full",
    date: "2025.12.09",
    photo: "/images/reviews/review-fullcare-n430.jpg",
    content:
      "一开始觉得单板太难了，但上了One Day Full Care后，一天下来节奏一下子就找到了！\n从装备调整到基础滑行、速度控制都一步步教，和朋友两个人也能放松、开心地学。\n\n最棒的是最后连初级转弯都成功了✨\n两个人一起滑下来时不停地喊“我们真的做到了！”，超级兴奋。\n照片也拍得很美，这一天成了美好的回忆。\n\n非常适合初学者的分阶段课程，名副其实的“全程陪护”！\n下次还会来学初级转弯❄️🏂💙",
  },
  {
    name: "man1****",
    rating: 5,
    lesson: "One Day Full Care",
    category: "full",
    date: "2025.11.30",
    photo: "/images/reviews/review-fullcare-man1.jpg",
    content:
      "我们上了情侣One Day Full Care课程！\n一开始还担心能不能滑，\n但从基础姿势开始一步步教，很快就熟悉了。\n\n中间有休息，还准备了午餐，\n一整天体力分配都很轻松。\n教练一直在旁边帮我们控制速度，\n连保持平衡的方法都讲得很细，\n比自己滑进步快多了！\n\n还拍了照片，拍到了人生照📸\n一起摔倒、欢笑、学习、成功，\n这个过程本身就成了珍贵的约会。\n\n真心推荐给在考虑冬季约会的情侣们。",
  },
  {
    name: "pm****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2026.02.10",
    photo: undefined,
    content:
      "孩子玩得特别开心，非常感谢\n说下次还想再来学～^^",
  },
  {
    name: "ming***",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.12.14",
    photo: "/images/reviews/review-basic-ming.jpg",
    content:
      "对孩子们亲切又热情地教学～^^\n我们没来得及领照片，\n老师还送到了住处，\n再次感谢～^^",
  },
  {
    name: "lava***",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.12.04",
    photo: "/images/reviews/review-basic-lava.jpg",
    content:
      "孩子对滑雪失去兴趣，正准备放弃的时候，最后抱着试试看的心情选了Jino Ski & Board School。Jinho教练让孩子重新找回兴趣，还把滑雪教得非常到位，回家路上孩子一直吵着还要去😅 谢谢！",
  },
  {
    name: "dkra****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.11.29",
    photo: "/images/reviews/review-basic-dkra.jpg",
    content:
      "前年、去年之后，今年也还是预约了Jinho教练～果然Jinho教练值得信赖！孩子们太喜欢这个课程了，回到家还一直在说。\n讲解循序渐进，教得有趣不让孩子害怕，每年来满意度都在提升～这个雪季也拜托了Jinho教练！最棒",
  },
  {
    name: "man1****",
    rating: 5,
    lesson: "雪季课程",
    category: "season",
    date: "2025.11.16",
    photo: undefined,
    content:
      "去年雪季在Jino Ski & Board School上季卡课程的经历，\n至今每到冬天都会最先想起。\n\n一开始连刹车都刹不好的我，\n在一个雪季里靠着精准的反馈和反复练习，\n现在可以轻松享受中级雪道了。\n\n最好的是，\n他会用“适合我身体的方式”\n讲解我卡在哪里、哪个习惯有问题。\n因此打下了即使一个人滑也不会走样的扎实基本功。\n\n去年学到的不只是技术，\n更让我爱上了冬天。\n今年也打算再去。\n强烈推荐给真心想进步的人。",
  },
  {
    name: "grac********",
    rating: 5,
    lesson: "幼儿1:1课程",
    category: "kids",
    date: "2025.03.01",
    photo: "/images/reviews/r-grac-20250301.jpg",
    content:
      "满5岁的孩子竟然能自己滑下来了。\n她说太好玩了。",
  },
  {
    name: "east*****",
    rating: 5,
    lesson: "青少年课程",
    category: "kids",
    date: "2025.03.01",
    photo: "/images/reviews/r-east-20250301.jpg",
    content:
      "教学许可证和相关附加费用全部包含，很好。\n提前准备好所有租赁装备，快速帮孩子们准备好就开始上课，时间用得满满的，让孩子们能多滑一次。",
  },
  {
    name: "east*****",
    rating: 5,
    lesson: "幼儿1:1课程",
    category: "kids",
    date: "2025.02.27",
    photo: "/images/reviews/r-east-20250227a.jpg",
    content:
      "对满5岁的孩子用亲切温柔的语气教学，第一天就会转弯了！",
  },
  {
    name: "east*****",
    rating: 5,
    lesson: "青少年课程",
    category: "kids",
    date: "2025.02.27",
    photo: "/images/reviews/r-east-20250227b.jpg",
    content:
      "青少年分级课程。\n技术方面教得很好，缆车和租赁也帮忙争取了优惠。",
  },
  {
    name: "me****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.02.24",
    photo: "/images/reviews/r-me-20250224.jpg",
    content:
      "我们上的是2:1课程。第一次通过对讲耳机上课，孩子们说能更专注地学习，很好。",
  },
  {
    name: "milk****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.01.17",
    photo: "/images/reviews/r-milk-20250117.jpg",
    content:
      "在洪川维瓦尔第公园留下了非常美好的回忆。\n首先各方面都非常亲切，无论电话还是短信，回复都很快。在集合地点提前等候，还提前租好了装备，准备得很从容。\n也租了衣服，事先发照片给我们看，不用去租赁店，当天直接拿到。\n还有在维瓦尔第当过多年巡逻员的教练一起，更加安心。\n开始前做热身，中途还准备了热乎的零食，照片视频拍得很好，人生照是赠品～（还按人数冲印照片）\n对疑问和进度也讲解得很清楚，信任度提升^^\n下次再见，生意兴隆～",
  },
  {
    name: "smap***",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.01.10",
    photo: undefined,
    content:
      "教得很亲切。\n孩子戴着对讲耳机，上课时可以互相沟通。\n孩子上过很多次课，说Jino老师教得最好。\n每个雪季都打算找Jino老师上课。",
  },
  {
    name: "smap***",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2025.01.09",
    photo: undefined,
    content:
      "四年级男孩，说是3年来上过课的老师里教得最好的。\n亲切又有趣。\n照片拍得好，还给冲印了。",
  },
  {
    name: "wone***",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.29",
    photo: "/images/reviews/r-wone-20241229.jpg",
    content:
      "⭐️单板或双板课程一定要在这里上⭐️\n\n教练真的教得又亲切又好。\n一开始先教基本姿势和怎样摔倒才不会受伤，照着教练说的滑，摔得少也不那么害怕了！\n\n下坡时总是在后面看着，摔倒了马上反馈问题出在哪里，很好。\n\n今年的目标是S弯，多亏Jino教练成功了！\n会努力练习，下次再见～",
  },
  {
    name: "jung****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.21",
    photo: undefined,
    content:
      "首先非常满意^^\n第一次学，又是小学女孩子，担心能不能学好，孩子们说3个小时非常开心。\n拍了视频和漂亮的照片，还用心冲印了照片。\n可能因为教得好，孩子们第一次滑也滑得不错。\n下次还想再来。\n我很少写评价，这次强烈推荐。",
  },
  {
    name: "dlgu*******",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.21",
    photo: "/images/reviews/r-dlgu-20241221.jpg",
    content:
      "平日夜间人生第一次上滑雪课，真是惊人的体验！多亏专业教练和系统的课程，连我这样的初学者也感觉进步很快。\n\n【课程优点】\n- 专业教练：经验丰富又亲切，教学安全\n- 定制教学：1:1私教，按我的水平细致指导\n- 优质装备：安全舒适地学习\n\n【课程效果】\n仅2小时就扎实掌握了基础。细致的反馈让姿势很快得到纠正，课程后半段就能自信地滑下初级雪道。\n\n【推荐人群】\n- 第一次学滑雪的初学者\n- 想提升水平的人\n- 想要安全系统课程的人\n- 想在短时间内高效学习的人\n\n通过这次课程深深爱上了滑雪，强烈推荐！下次100%要上更高级的课程。\n\n自学和上课差别真的很大，虽然花费多一点，但学得扎实！",
  },
  {
    name: "55****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.12",
    photo: "/images/reviews/r-55-20241212.jpg",
    content:
      "从普通人的角度讲解，很好懂！\n\n作为滑雪入门者，有很多难懂的术语，教练用通俗的话解释并教我在实战中运用，滑的时候帮助很大。\n上了2天课，非常满意，还想多上几次！",
  },
  {
    name: "am****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.11",
    photo: "/images/reviews/r-am-20241211.jpg",
    content:
      "朋友第一次去滑雪场，想上课就咨询了，教练非常亲切，我们马上就决定了，满怀期待地去了维瓦尔第公园。\n\n从舍堂坐班车8:30左右到达，9:00-11:00的1:2课程。我们第一次穿滑雪靴很笨拙，时间可能很紧，但Jinho教练提前来到租赁店，耐心教我们怎么穿。\n\n担心人多会撞到、听不清讲解，教练带来了对讲耳机，声音非常清楚，实时反馈令人印象深刻。还说上课受伤有保险，很安心。\n\n从热身、装备说明、摔倒后起身、平地移动等基础开始，讲得很细致，还讲理论，全都记住了。技巧和需要改的姿势都细心指点，第一次滑雪就能滑下爵士（Jazz）雪道，后悔没早点学，一天就爱上了滑雪！\n\n照片和视频拍得太好了，吓了一跳！高清，角度和光线都完美⭐️ 看照片就知道……谁第一次滑能这样？全靠Jinho教练。\n\n2小时太短了，下次要上更长时间的课！真心感谢！\n\n听说夏天还做潜水……夏天也见吧 :)\n\n【自费真实评价】",
  },
  {
    name: "csw7***",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.11",
    photo: "/images/reviews/r-csw7-20241211.jpg",
    content:
      "第一次滑单板，预约后教练马上联系我，帮忙了解准备物品和租赁，去得很轻松！！听说第一次滑会一直摔，很害怕，教练一直看着我，最后连中级道都滑下来了\n最后还发了照片，今天太开心了！！！",
  },
  {
    name: "pwk9*****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.11",
    photo: "/images/reviews/r-pwk9-20241211.jpg",
    content:
      "继去年之后，今年维瓦尔第一开业就和儿子去了。\n\nJino教练教得很亲切，所以又来了一次。\n也要推荐给朋友家的孩子们。\n\n给拍照片，留下回忆也很好。\n和我一样犹豫的人，\n去一次吧👌👌☃️🎄",
  },
  {
    name: "man1****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.11",
    photo: "/images/reviews/r-man1-20241211.jpg",
    content:
      "和朋友们一起去的，3个朋友第一次滑就报了课，教练非常亲切。都说单板第一天是用屁股滑的，我朋友们的屁股都没事，看来教练把技巧讲得很好懂。\n教练还带着相机滑，给拍照片，留下了回忆。\n\n照片拍得很好！推荐给第一次上课的人～！！\n我们的教练是朴镇浩（Park Jinho）教练～～",
  },
  {
    name: "gaoh*****",
    rating: 5,
    lesson: "基础课程",
    category: "basic",
    date: "2024.12.09",
    photo: "/images/reviews/r-gaoh-20241209.jpg",
    content:
      "在Jino滑雪学校上了课！！\n\n最好的几点：\n\n1. 预约后的说明非常亲切，要准备什么、注意什么都写得很详细。\n2. 开车去的，人比想象的多，但预约说明里有停车小贴士，停车很方便。\n3. 教练非常有耐心（摔倒了一直扶我起来，太不好意思了），从A到Z一步步教。\n\n玩得很开心！！！",
  },
  {
    name: "dnjs*******",
    rating: 5,
    lesson: "幼儿1:1课程",
    category: "kids",
    date: "2024.12.09",
    photo: "/images/reviews/r-dnjs-20241209.jpg",
    content:
      "侄子说今年冬天想去滑雪场，预约后去了，朴镇浩教练教得很亲切☃️☃️🤍\n\n侄子说很好玩还想再去。\n会约好时间再去一次。\n短时间留下了有趣的回忆👌👌",
  },
];

const reservationSteps = [
  {
    step: "STEP 1",
    title: "咨询",
    description: "通过 KakaoTalk、电话或预约表单咨询您想要的课程。",
  },
  {
    step: "STEP 2",
    title: "确认日程",
    description: "共同确认可预约的课程时间与雪道状况。",
  },
  {
    step: "STEP 3",
    title: "确定预约",
    description: "最终确定课程日程、装备与地点，并支付课程费。",
  },
  {
    step: "STEP 4",
    title: "课程进行",
    description: "在大明滑雪场见面，进行专属高端课程。",
  },
];

const programLabels: SiteContent["programLabels"] = {
  "2h": "2小时课程",
  "3h": "3小时课程",
  "4h": "4小时课程",
  "one-day": "One Day Full Care（上午·下午各3小时30分）",
  night: "Night Full Care（下午3小时30分 + 夜间3小时）",
  "junior-a": "青少年技术等级 1~6级",
  "junior-b": "青少年技术等级 7~10级",
};

const equipmentLabels: SiteContent["equipmentLabels"] = {
  ski: "双板滑雪",
  snowboard: "单板滑雪",
  "inline-ski": "旱地滑雪板",
};

const levelLabels: SiteContent["levelLabels"] = {
  beginner: {
    label: "入门",
    description: "专为初次滑雪者设计的基础姿势与刹车训练课程。",
  },
  basic: {
    label: "初级",
    description: "稳定掌握转弯与平缓雪道滑行的课程。",
  },
  intermediate: {
    label: "中级",
    description: "训练平行转弯与应对多样雪道能力的实战课程。",
  },
  advanced: {
    label: "高级",
    description: "掌握转弯技巧（Carving）、蘑菇道与自由式等高级技术的课程。",
  },
};

const levelDescriptionsByEquipment: SiteContent["levelDescriptionsByEquipment"] = {
  ski: {
    beginner: "专为初次滑雪者设计的基础姿势与刹车（犁式制动）训练课程。",
    basic: "通过犁式转弯稳定掌握转向与平缓雪道滑行的课程。",
    intermediate: "训练平行转弯与应对多样雪道能力的实战课程。",
    advanced: "掌握刻滑（Carving）、短转与蘑菇道等高级技术的课程。",
  },
  snowboard: {
    beginner: "专为初次单板者设计：站姿与固定器穿戴、单脚滑行、落叶飘训练。",
    basic: "前后刃控制、J型转弯与连续初级转弯，在平缓雪道稳定滑行。",
    intermediate: "完善搓雪转弯与速度控制，提升中级雪道应对能力的实战课程。",
    advanced: "掌握刻滑转弯、平地花式与陡坡滑行等高级技术的课程。",
  },
  "inline-ski": {
    beginner: "专为初次轮滑滑雪者设计：基础姿势、平衡与安全停止。",
    basic: "犁式转弯与转向练习，在平缓坡道稳定滑行。",
    intermediate: "平行转弯、有节奏的连续转弯及应对坡度变化的实战课程。",
    advanced: "衔接雪上滑雪的刻滑与短转等高级技术，雪季前找回状态。",
  },
};

const levelSelfCheckByEquipment: SiteContent["levelSelfCheckByEquipment"] = {
  ski: {
    beginner: "从未或几乎没有滑过双板",
    basic: "能用犁式滑下初级雪道",
    intermediate: "能用平行式滑下中级雪道",
    advanced: "能自由滑行中高级雪道",
  },
  snowboard: {
    beginner: "从未或几乎没有滑过单板",
    basic: "能用落叶飘滑下初级雪道",
    intermediate: "能在初级雪道连续转弯",
    advanced: "能在中高级雪道自由转弯",
  },
  "inline-ski": {
    beginner: "第一次尝试轮滑滑雪",
    basic: "能在平地保持平衡并停下",
    intermediate: "能在缓坡转弯滑下",
    advanced: "能在坡道自由平行转弯",
  },
};

const groupSizeFullCareLabels: SiteContent["groupSizeFullCareLabels"] = {
  "1p": "1人",
  "2p": "2人",
  "3p": "3人",
};

const liftPassPaymentLabels: SiteContent["liftPassPaymentLabels"] = {
  "pay-onsite": "现场支付",
  "pay-together": "一并支付",
};

const ageGroupLabels: SiteContent["ageGroupLabels"] = {
  kids: "幼儿（满4岁以上）",
  elementary: "小学生",
  teen: "初中~高中生",
  adult: "成人",
  family: "家庭",
};

const bookingWizard: SiteContent["bookingWizard"] = {
  stepTitles: [
    "请选择日期",
    "请选择课程项目",
    "请选择时间段",
    "请选择人数",
    "请选择项目",
    "请告诉我们您当前的水平",
    "教学许可证费用说明",
    "请填写预约人信息",
  ],
  fullCareGroupLabel: "Full Care（全天课程）",
  fullCareInfo: {
    groupDescription: "教练全天专属的高端课程 · 含餐食、照片/视频拍摄及教学许可证",
    oneDay: "08:40 见面 · 上午3小时30分（09:00~12:30）+ 下午3小时30分（13:00~16:30）· 16:30结束 · 含午餐、照片/视频拍摄及教学许可证",
    night: "13:40 见面 · 下午3小时30分（14:00~17:30）+ 压雪后夜间3小时（19:00~22:00）· 22:00结束 · 含晚餐、照片/视频拍摄及教学许可证",
    scheduleTitle: "当天流程",
    scheduleNote: "具体时间可能根据天气、雪道状况及学员状态略有调整。",
  },
  guide: {
    groupSizeOption: (count: number) => `${count}人（教练1 : 学员${count}）`,
    priceFrom: (price: string) => `1人 ${price} 起`,
    lessonFee: (price: string) => `课程费 ${price}`,
    liftPassPlus: (price: string) => `+ 教学许可证 每人 ${price}`,
    liftPassIncluded: "含教学许可证",
    extrasNotice: "缆车票和装备租赁可按原价7折与课程费一起付给JinoSki（当天现场领取即可）。也可租滑雪服（每套每天：上1节课的日子₩20,000 · 上2节课或全程陪滑的日子₩35,000），预约时告诉我们即可。",
    bookingNoticeTitle: "预约流程",
    bookingNoticeLines: [
      "① 现在发送的是“预约申请”，尚未确认。",
      "📍 集合地点：维瓦尔第公园 A售票处内 Good & Goods 店前",
      "② 确认教练日程后我们会联系您确认预约。",
      "③ 收到确认通知后，请支付全款（PayPal或银行转账），上课当天无需再付课程费。缆车票·装备（7折）与课程费一起付给JinoSki。\nPayPal：确认时发送链接 · 国民银行（KB Kookmin）010-4047-7711 · 户名 박진호（PARK JINHO）· Jino Company · 可用 Wise 等汇款 App 汇韩元",
      "④ 退款规定：课程3天前取消全额退款 · 1~2天前退款50% · 当天取消或未到场不予退款",
      "⑤ 改期：课程2天前可免费改期1次（限教练有空的日期及本雪季内）· 之后按退款规定处理",
      "⑥ 如因恶劣天气雪道停止运营，可免费改期或全额退款。",
    ],
    missingFields: (fields: string) => `请填写：${fields}。`,
    fieldNames: { name: "姓名", phone: "联系方式", ageGroup: "学员年龄段" },
    familyHint: "家庭预约请在备注中写明成员构成（例：成人1，小学生1）。",
    selfCheckPrefix: "适合",
    reviewTitle: "您的选择",
  },
  fixedTimeNote: {
    oneDay: "08:40 开始见面（上午·下午各3小时30分）",
    night: "13:40 开始见面（下午3小时30分 + 夜间3小时）",
  },
  fixedTimeDisabledNote: "该项目将于固定时间开始。",
  liftPassExplainer:
    "挂牌是指在大明滑雪场进行课程教学时，为了使用指定教学区域及缆车而由度假村发放的教学专用许可证。此费用与普通缆车票分开计算，并按学员人数计费，因此总额会随人数增加。",
  liftPassIncludedNote: "该项目已包含挂牌（教学许可证）费用，无需另行支付。",
  liftPassPayTogetherNote:
    "挂牌费用将与课程费用一起一次性支付。现场无需另行付款，可免去等待，直接开始课程。",
  form: {
    namePlaceholder: "姓名",
    phonePlaceholder: "联系电话",
    notePlaceholder: "其他要求（选填）· 家庭预约请写明成员构成",
    ageGroupLabel: "学员年龄段",
  },
  priceSummary: {
    lessonFee: "课程费用",
    priceOnRequest: "另行咨询",
    liftPassSeparateSuffix: "（另计）",
    payTogether: "合计",
    payOnsite: "现在应付金额",
  },
  buttons: {
    back: "上一步",
    next: "下一步",
    submit: "生成预约内容",
  },
  summary: {
    heading: "请复制下方内容并通过 KakaoTalk 发送",
    description:
      "点击\"复制\"后，粘贴到 JinoSki KakaoTalk 频道聊天窗口即可完成预约申请。",
    copyButton: "复制",
    smsButton: "通过短信发送预约",
    copiedLabel: "已复制！",
    kakaoButton: "复制并通过 KakaoTalk 发送",
    backHome: "返回首页",
    messageLabels: {
      greeting: (name: string) => `您好！我是${name}，想申请以下预约。`,
      phone: "联系方式",
      date: "日期",
      program: "课程",
      timeSlot: "时间段",
      groupSize: "人数",
      equipment: "装备",
      level: "水平",
      ageGroup: "学员年龄段",
      liftPass: "缆车通行证付款",
      liftPassAmount: "挂牌费用",
      price: "预估金额",
      priceOnRequest: "另行咨询",
      note: "备注",
      closing: "谢谢！",
      businessPhone: "联系电话",
      booker: "预约人",
      priceBreakdown: "[费用明细]",
      liftPassIncluded: "教学许可证（挂牌）：已包含在课程费中 · 无需另付",
      liftPassOnsite: "现场另付",
      perPerson: "每人",
      people: (count: number) => `${count}人`,
    },
  },
};

const ui: SiteContent["ui"] = {
  whyJinoSki: {
    eyebrow: "Why JinoSki",
    title: ["平凡课程与", "JinoSki 的差异"],
    description: "同样的雪道，不同的体验。细节成就完美。",
  },
  lessonProgram: {
    eyebrow: "Lesson Program",
    title: ["为您量身定制的", "专属课程"],
    description: "从入门到高级，单日课程到幼儿课程 — 选择符合您目标的课程。",
  },
  pricing: {
    eyebrow: "Pricing",
    title: ["透明公开的", "时间表与价格"],
    description: "从课程时间表到大明滑雪场教学许可证（挂牌）费用，预约前请提前确认。",
    twoHourScheduleTitle: "2小时时间表",
    threeHourScheduleTitle: "3小时时间表",
    fourHourScheduleTitle: "4小时时间表",
    perPersonPricingSubtitle: "按人数计算的课程费用",
    perPersonPriceLabel: "每人",
    liftPassCardTitle: "大明滑雪场教学许可证（挂牌）费用",
    liftPassCardSubtitle: "教学许可证（与课程费用分开）",
    footerNote:
      "时段制课程的挂牌费用与课程费用分开计算，One Day / Night Full Care 已包含挂牌费用。",
    viewScheduleButton: "查看详细日程",
    recommendedForLabel: "推荐对象",
    fullCareTabLabel: "One Day Full Care",
    liftPassGroupTotal: (count, total) => `您选择的${count}人合计：${total}`,
  },
  instructor: {
    eyebrow: "Instructor",
    qualificationsLabel: "Qualifications",
    experienceBadge: (years: number) => `${years}年以上经验 · PADI OWSI · 滑雪 Level 2`,
  },
  gallery: {
    eyebrow: "Gallery",
    title: ["镜头记录的瞬间,", "JINO VISUALS"],
    description: "从滑雪、单板滑雪到海底世界 — 镜头下的 JinoSki 场景。",
  },
  reviews: {
    eyebrow: "Review",
    title: ["学员们留下的", "真实评价"],
    prevAriaLabel: "上一条评价",
    nextAriaLabel: "下一条评价",
    sourceBadge: "Naver Smart Store 真实购买评价",
    eventNote: "以下是在 Smart Store 实际购买的学员留下的评价，其中部分来自评价活动（赠送咖啡或照片冲印）或晒图评价的 Naver 积分奖励。",
    eventChip: "参加评价活动",
    readMore: "展开",
    readLess: "收起",
    tapHint: "点击照片查看评价",
    loadMore: "查看更多评价",
    summary: (count: number) => `Naver Smart Store 真实购买评价 ${count}条 · 平均 ★5.0`,
    filters: { all: "全部", full: "One Day Full Care", basic: "基础", kids: "幼儿·青少年", season: "雪季课程" },
  },
  faq: {
    eyebrow: "FAQ",
    title: ["常见", "问题"],
    description: "预约前请先确认常见问题解答。",
  },
  reservation: {
    eyebrow: "Reservation",
    title: "现在就开始预约",
    description: "从咨询到课程进行，只需4个步骤。",
    bookOnlineButton: "在线预约",
    orContactText: "也可以通过电话或 KakaoTalk 轻松咨询。",
    kakaoButton: "KakaoTalk 咨询",
    smartStoreLinkText: "也可在 Naver Smart Store 购买",
  },
  directions: {
    eyebrow: "Directions",
    title: "交通指南",
    description: "集合地点为维瓦尔第公园 A售票处内 Good & Goods 店前。左右滑动照片，即可按顺序查看进入路线。",
    naverMapLabel: "Naver地图",
    kakaoMapLabel: "Kakao地图",
    googleMapLabel: "谷歌地图",
  },
  header: {
    menuOpenAriaLabel: "打开菜单",
    menuCloseAriaLabel: "关闭菜单",
    bookNowButton: "立即预约",
    smartStoreButton: "Smart Store",
  },
  footer: {
    tagline: "大明滑雪场高端滑雪·单板滑雪课程。JinoSki，让冬天成为最特别回忆的品牌。",
    menuHeading: "Menu",
    contactHeading: "Contact",
    copyrightSuffix: "JinoSki. All rights reserved.",
    photoCredits: "Photography & Film by JINO VISUALS",
    instagramAriaLabel: "Instagram",
    youtubeAriaLabel: "YouTube",
    kakaoAriaLabel: "KakaoTalk 频道",
    smartStoreAriaLabel: "Naver Smart Store",
    representativeLabel: "代表",
    businessNumberLabel: "营业执照号",
    mailOrderLabel: "邮购销售申报号",
  },
};

const datePicker = {
  weekdays: ["日", "一", "二", "三", "四", "五", "六"],
  prevMonthAriaLabel: "上个月",
  nextMonthAriaLabel: "下个月",
  monthLabel: (year: number, month: number) => `${year}年 ${month}月`,
};

const reservePage = {
  title: "预约课程",
  description:
    "预约 JinoSki 大明维瓦尔第滑雪场双板·单板课程 —— 选好日期、时间和人数，确认教练档期后联系您。外国游客确认后通过 PayPal 支付全款。",
};

// 每页的搜索·AI摘要文字 — 品牌名一次 + 该页独有的信息 (2026-11-08)
const pageMeta = {
  lessons: {
    title: "大明滑雪场双板·单板课程项目",
    description:
      "JinoSki 课程种类 —— 入门·初级·中级·高级2小时课程，一日·夜间全程课程，以及4岁起的儿童双板·单板课程，均在韩国大明维瓦尔第滑雪场进行。",
  },
  pricing: {
    title: "滑雪课程价格",
    description:
      "JinoSki 价格 —— 2小时课程 1人₩140,000、2人₩200,000、3人₩240,000；3小时、4小时及全程课程价格；教学许可（挂牌）2小时₩25,000；缆车票·装备租赁7折。",
  },
  instructor: {
    title: "JinoSki 教练团队介绍",
    description:
      "JinoSki 12位教练全部持有韩国滑雪指导者联盟（KSIA）或日本 SAJ 官方资格，与首席教练朴镇浩（双板 Level 2·单板 Level 1）一起在大明维瓦尔第执教。",
  },
  gallery: {
    title: "课程现场照片",
    description: "JinoSki 雪场现场 —— 在大明维瓦尔第滑雪场拍摄的儿童·青少年·家庭·团体滑雪课程、刻滑转弯和夜间单板照片。",
  },
  reviews: {
    title: "学员评价",
    description: "JinoSki 学员评价 —— 累计学员670名以上，平均满意度4.8分。家庭、儿童和情侣分享大明滑雪场课程体验。",
    hero: "查看 JinoSki 学员留下的真实评价。",
  },
  faq: {
    title: "常见问题",
    description: "JinoSki 常见问题 —— 零基础能否上课、几岁开始、付款与取消规定、教学许可与缆车票、集合地点、准备物品和天气变化。",
  },
};

export const zh: SiteContent = {
  siteConfig,
  contact,
  mapLinks,
  navLinks,
  heroContent,
  statsEyebrow,
  stats,
  whyJinoSki,
  lessonPrograms,
  scheduleTimes,
  lessonPricing,
  fullCarePrograms,
  liftPassPricing,
  preLessonGuidance,
  faq,
  faqCta,
  pricingCta,
  reviewsCta,
  galleryCta,
  seasonProgram,
  instructor,
  teamCertificates,
  shootSamples,
  galleryItems,
  reviews,
  reservationSteps,
  programLabels,
  equipmentLabels,
  levelLabels,
  levelDescriptionsByEquipment,
  levelSelfCheckByEquipment,
  groupSizeFullCareLabels,
  liftPassPaymentLabels,
  ageGroupLabels,
  bookingWizard,
  datePicker,
  reservePage,
  pageMeta,
  ui,
};
