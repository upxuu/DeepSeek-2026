import type { RawFileEntry, RawFragment, RawMessage, RawSession, RawUser } from './types';

/**
 * Deterministic synthetic dataset used for the "看看示例报告" demo.
 * Every title / prompt / query below is fictional and generated locally.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Theme {
  cat: 'tech' | 'study' | 'writing' | 'life' | 'humanities' | 'work';
  title: string;
  words: string[];
}

const THEMES: Theme[] = [
  // ---------- tech ----------
  { cat: 'tech', title: 'React 状态管理方案对比', words: ['react', '状态管理', '组件'] },
  { cat: 'tech', title: 'Docker 镜像构建太慢的排查思路', words: ['docker', '镜像', '构建'] },
  { cat: 'tech', title: 'Nginx 反向代理 WebSocket 配置', words: ['nginx', '反向代理', 'websocket'] },
  { cat: 'tech', title: 'Cloudflare Worker 缓存策略', words: ['cloudflare', 'worker', '缓存'] },
  { cat: 'tech', title: 'Python 异步爬虫限流方案', words: ['python', '异步', '爬虫'] },
  { cat: 'tech', title: 'Git 合并冲突处理记录', words: ['git', '合并', '分支'] },
  { cat: 'tech', title: 'Vite 构建体积优化清单', words: ['vite', '构建', '性能'] },
  { cat: 'tech', title: 'PostgreSQL 索引失效分析', words: ['postgresql', '索引', '查询'] },
  { cat: 'tech', title: 'Linux 磁盘空间排查笔记', words: ['linux', '磁盘', '命令'] },
  { cat: 'tech', title: 'TypeScript 泛型约束怎么用', words: ['typescript', '泛型', '类型'] },
  { cat: 'tech', title: 'Astro 博客迁移计划', words: ['astro', '博客', '迁移'] },
  { cat: 'tech', title: 'SSH 免密登录配置', words: ['ssh', '密钥', '服务器'] },
  { cat: 'tech', title: 'Rust 所有权与借用检查', words: ['rust', '所有权', '借用'] },
  { cat: 'tech', title: 'Tailwind 响应式布局技巧', words: ['tailwind', '响应式', '布局'] },
  { cat: 'tech', title: 'Node.js 内存泄漏排查', words: ['nodejs', '内存', '排查'] },
  { cat: 'tech', title: 'GitHub Actions 自动部署流程', words: ['github', 'actions', '部署'] },
  { cat: 'tech', title: '域名 DNS 解析记录整理', words: ['域名', 'dns', '解析'] },
  { cat: 'tech', title: 'Redis 缓存穿透与雪崩', words: ['redis', '缓存', '数据库'] },
  { cat: 'tech', title: 'Go 并发模式练习', words: ['go', '并发', '协程'] },
  { cat: 'tech', title: '小程序登录流程设计', words: ['小程序', '登录', '接口'] },
  { cat: 'tech', title: 'MySQL 慢查询优化', words: ['mysql', '慢查询', '索引'] },
  { cat: 'tech', title: 'WebSocket 心跳机制实现', words: ['websocket', '心跳', '连接'] },
  { cat: 'tech', title: 'JWT 鉴权方案对比', words: ['jwt', '鉴权', 'token'] },
  { cat: 'tech', title: '前端性能指标 LCP 优化', words: ['前端', '性能', '加载'] },
  { cat: 'tech', title: 'Docker Compose 本地开发环境', words: ['docker', 'compose', '环境'] },
  { cat: 'tech', title: '正则表达式匹配邮箱', words: ['正则', '邮箱', '匹配'] },
  { cat: 'tech', title: 'Cloudflare 域名解析异常排查', words: ['cloudflare', '域名', '解析'] },
  { cat: 'tech', title: 'Vercel 环境变量配置说明', words: ['vercel', '环境变量', '部署'] },
  { cat: 'tech', title: 'WordPress 主题加载速度优化', words: ['wordpress', '主题', '速度'] },
  { cat: 'tech', title: 'Ubuntu 服务器初始化清单', words: ['ubuntu', '服务器', '配置'] },
  // ---------- study ----------
  { cat: 'study', title: '二次函数最值问题整理', words: ['二次函数', '最值', '数学'] },
  { cat: 'study', title: '文言文《岳阳楼记》重点字词', words: ['文言文', '字词', '语文'] },
  { cat: 'study', title: '牛顿第二定律应用题', words: ['物理', '牛顿', '力学'] },
  { cat: 'study', title: '化学方程式配平练习', words: ['化学', '方程式', '配平'] },
  { cat: 'study', title: '英语定语从句专项', words: ['英语', '定语从句', '语法'] },
  { cat: 'study', title: '光的折射作图题', words: ['物理', '折射', '光'] },
  { cat: 'study', title: '勾股定理证明方法汇总', words: ['数学', '勾股定理', '证明'] },
  { cat: 'study', title: '概率题解题步骤', words: ['数学', '概率', '计算'] },
  { cat: 'study', title: '生物细胞结构对比', words: ['生物', '细胞', '结构'] },
  { cat: 'study', title: '历史朝代更替时间线', words: ['历史', '朝代', '时间线'] },
  { cat: 'study', title: '地理气候类型判断', words: ['地理', '气候', '判断'] },
  { cat: 'study', title: '一元二次方程根与系数关系', words: ['数学', '方程', '根'] },
  { cat: 'study', title: '英语完形填空错题分析', words: ['英语', '完形填空', '错题'] },
  { cat: 'study', title: '物理浮力计算题', words: ['物理', '浮力', '计算'] },
  { cat: 'study', title: '语文病句修改练习', words: ['语文', '病句', '修改'] },
  { cat: 'study', title: '电解水实验现象', words: ['化学', '电解水', '实验'] },
  { cat: 'study', title: '三角函数化简题', words: ['数学', '三角函数', '化简'] },
  { cat: 'study', title: '英语作文批改：我的假期', words: ['英语', '作文', '批改'] },
  { cat: 'study', title: '生物光合作用过程梳理', words: ['生物', '光合作用', '过程'] },
  { cat: 'study', title: '化学酸碱盐性质总结', words: ['化学', '酸碱盐', '性质'] },
  { cat: 'study', title: '数学压轴题：动点问题', words: ['数学', '压轴题', '动点'] },
  { cat: 'study', title: '古诗鉴赏答题模板', words: ['语文', '古诗', '鉴赏'] },
  { cat: 'study', title: '物理电路故障分析', words: ['物理', '电路', '故障'] },
  { cat: 'study', title: '中国近代史事件梳理', words: ['历史', '近代史', '事件'] },
  { cat: 'study', title: '英语被动语态练习答案', words: ['英语', '被动语态', '练习'] },
  // ---------- writing ----------
  { cat: 'writing', title: '给朋友的生日祝福文案', words: ['文案', '祝福', '朋友'] },
  { cat: 'writing', title: '产品发布会的开场白', words: ['开场白', '发布会', '演讲'] },
  { cat: 'writing', title: '公众号推文标题优化', words: ['标题', '公众号', '文案'] },
  { cat: 'writing', title: '英文自我介绍润色', words: ['英文', '自我介绍', '润色'] },
  { cat: 'writing', title: '短篇小说开头续写', words: ['小说', '续写', '故事'] },
  { cat: 'writing', title: '读书笔记：小王子', words: ['读书笔记', '小王子', '读后感'] },
  { cat: 'writing', title: '年终总结怎么写出亮点', words: ['年终总结', '写作', '亮点'] },
  { cat: 'writing', title: '一封给客户的致歉邮件', words: ['邮件', '致歉', '客户'] },
  { cat: 'writing', title: '小红书文案：春日野餐', words: ['文案', '小红书', '野餐'] },
  { cat: 'writing', title: '演讲稿：坚持的力量', words: ['演讲稿', '坚持', '写作'] },
  { cat: 'writing', title: '品牌 slogan 征集', words: ['slogan', '品牌', '标语'] },
  { cat: 'writing', title: '婚礼致辞稿修改', words: ['致辞', '婚礼', '修改'] },
  { cat: 'writing', title: '古诗改写现代散文', words: ['古诗', '改写', '散文'] },
  { cat: 'writing', title: '英文邮件礼貌表达', words: ['英文', '邮件', '表达'] },
  { cat: 'writing', title: '故事大纲：时间的旅人', words: ['故事', '大纲', '小说'] },
  { cat: 'writing', title: '毕业论文摘要润色', words: ['论文', '摘要', '润色'] },
  { cat: 'writing', title: '朋友圈文案：旅行结束', words: ['朋友圈', '文案', '旅行'] },
  { cat: 'writing', title: '辩论稿：人工智能的利与弊', words: ['辩论稿', '人工智能', '写作'] },
  { cat: 'writing', title: '儿童故事：会唱歌的鲸鱼', words: ['故事', '儿童', '童话'] },
  { cat: 'writing', title: '翻译练习：一句诗的十种译法', words: ['翻译', '诗歌', '英文'] },
  // ---------- life ----------
  { cat: 'life', title: '周末杭州两日游路线', words: ['旅行', '杭州', '路线'] },
  { cat: 'life', title: '猫粮成分表怎么看', words: ['猫', '猫粮', '成分'] },
  { cat: 'life', title: '咖啡因每天摄入多少合适', words: ['咖啡', '咖啡因', '健康'] },
  { cat: 'life', title: '租房合同注意事项', words: ['租房', '合同', '注意'] },
  { cat: 'life', title: '感冒和流感怎么区分', words: ['感冒', '流感', '健康'] },
  { cat: 'life', title: '空气炸锅低脂菜谱', words: ['菜谱', '空气炸锅', '美食'] },
  { cat: 'life', title: '家用路由器选购建议', words: ['路由器', '选购', 'wifi'] },
  { cat: 'life', title: '跑步膝盖疼怎么恢复', words: ['跑步', '膝盖', '运动'] },
  { cat: 'life', title: '春节送礼清单', words: ['送礼', '春节', '清单'] },
  { cat: 'life', title: '信用卡年费规则对比', words: ['信用卡', '年费', '银行'] },
  { cat: 'life', title: '手机电池保养误区', words: ['手机', '电池', '保养'] },
  { cat: 'life', title: '搬家省力技巧', words: ['搬家', '收纳', '技巧'] },
  { cat: 'life', title: '居家收纳：小户型衣柜', words: ['收纳', '衣柜', '家居'] },
  { cat: 'life', title: '体检报告指标解读', words: ['体检', '指标', '健康'] },
  { cat: 'life', title: '驾照科目二注意事项', words: ['驾照', '科目二', '驾驶'] },
  { cat: 'life', title: '阳台种菜入门计划', words: ['种菜', '阳台', '植物'] },
  { cat: 'life', title: '床垫软硬度选择', words: ['床垫', '睡眠', '选购'] },
  { cat: 'life', title: '新能源汽车充电桩安装', words: ['新能源', '充电桩', '汽车'] },
  { cat: 'life', title: '睡眠质量提升方法', words: ['睡眠', '失眠', '健康'] },
  { cat: 'life', title: '减脂期三餐怎么搭配', words: ['减脂', '饮食', '营养'] },
  // ---------- humanities ----------
  { cat: 'humanities', title: '《红楼梦》人物关系梳理', words: ['红楼梦', '人物', '文学'] },
  { cat: 'humanities', title: '唐朝为什么会出现藩镇割据', words: ['唐朝', '历史', '藩镇'] },
  { cat: 'humanities', title: '存在主义哲学入门', words: ['哲学', '存在主义', '思想'] },
  { cat: 'humanities', title: '中国神话体系脉络', words: ['神话', '文化', '传统'] },
  { cat: 'humanities', title: '印象派绘画特点', words: ['绘画', '印象派', '艺术'] },
  { cat: 'humanities', title: '西方音乐史阶段划分', words: ['音乐', '西方', '历史'] },
  { cat: 'humanities', title: '《乡土中国》核心观点', words: ['乡土中国', '社会学', '读书'] },
  { cat: 'humanities', title: '丝绸之路上的文化交流', words: ['丝绸之路', '文化', '历史'] },
  { cat: 'humanities', title: '宋词流派对比', words: ['宋词', '文学', '流派'] },
  { cat: 'humanities', title: '心理学：认知失调是什么', words: ['心理学', '认知', '情绪'] },
  { cat: 'humanities', title: '古希腊哲学三贤思想对比', words: ['哲学', '古希腊', '思想'] },
  { cat: 'humanities', title: '传统节日的由来', words: ['节日', '传统', '习俗'] },
  { cat: 'humanities', title: '《论语》精读笔记', words: ['论语', '国学', '笔记'] },
  { cat: 'humanities', title: '文艺复兴为什么会发生', words: ['文艺复兴', '历史', '欧洲'] },
  { cat: 'humanities', title: '电影镜头语言入门', words: ['电影', '镜头', '艺术'] },
  // ---------- work ----------
  { cat: 'work', title: 'Excel 多条件求和公式', words: ['excel', '公式', '表格'] },
  { cat: 'work', title: '季度汇报 PPT 结构', words: ['ppt', '汇报', '结构'] },
  { cat: 'work', title: '产品经理面试问题准备', words: ['面试', '产品经理', '求职'] },
  { cat: 'work', title: 'OKR 怎么写才不流于形式', words: ['okr', '目标', '管理'] },
  { cat: 'work', title: '周报模板优化', words: ['周报', '模板', '效率'] },
  { cat: 'work', title: '项目排期甘特图制作', words: ['项目', '排期', '甘特图'] },
  { cat: 'work', title: '数据分析：留存率下降原因', words: ['数据分析', '留存', '运营'] },
  { cat: 'work', title: '商业计划书框架', words: ['商业计划书', '创业', '框架'] },
  { cat: 'work', title: 'Notion 项目模板设计', words: ['notion', '模板', '协作'] },
  { cat: 'work', title: '会议纪要整理模板', words: ['会议', '纪要', '模板'] },
  { cat: 'work', title: '年终述职报告提纲', words: ['述职', '年终', '报告'] },
  { cat: 'work', title: '用户访谈提纲设计', words: ['用户访谈', '提纲', '调研'] },
  { cat: 'work', title: '营销活动复盘模板', words: ['营销', '复盘', '运营'] },
  { cat: 'work', title: '发票报销流程梳理', words: ['发票', '报销', '财务'] },
  { cat: 'work', title: '个人时间管理方法', words: ['时间管理', '效率', '计划'] },
];

const USER_PROMPTS: Record<Theme['cat'], string[]> = {
  tech: [
    '帮我看看 {w0} 的报错：{w1} 配置一直不生效，日志提示连接超时。',
    '我想用 {w0} 实现一个 {w1} 的小工具，应该从哪开始？',
    '{w0} 和 {w1} 怎么选？帮我对比一下优缺点。',
    '线上 {w0} 突然变慢，帮我设计一个 {w1} 的排查方案。',
    '这段 {w0} 代码为什么跑不起来？帮我逐行解释一下。',
    '{w0} 有哪些常见的坑？结合 {w1} 给我讲讲。',
  ],
  study: [
    '这道关于 {w0} 的题怎么做？能写下详细步骤吗？',
    '帮我讲讲 {w0} 和 {w1} 的联系，最好有例子。',
    '{w0} 我总是搞混，能用简单的话讲清楚吗？',
    '帮我出三道 {w0} 的练习题，并附上答案。',
    '这道 {w0} 题我算出来和答案不一样，帮我看看哪一步错了。',
    '考试前想快速复习 {w0}，重点是什么？',
  ],
  writing: [
    '帮我写一段关于 {w0} 的文字，语气自然一点，200 字左右。',
    '这段话帮我润色一下：{w0} 和 {w1}，怎么表达更通顺？',
    '想写一篇和 {w0} 有关的短文，先帮我列个结构。',
    '帮我想五个关于 {w0} 的标题，要有吸引力。',
    '把下面这句翻译成英文：{w0} 与 {w1}。',
    '这篇关于 {w0} 的稿子帮我改改，哪里可以更好？',
  ],
  life: [
    '{w0} 有什么要注意的？帮我整理一下。',
    '最近在纠结 {w0} 和 {w1}，能给我一些建议吗？',
    '帮我做一个关于 {w0} 的计划，越具体越好。',
    '{w0} 的说法太多了，哪些是靠谱的？',
    '预算有限的情况下，{w0} 和 {w1} 怎么选？',
    '第一次接触 {w0}，有什么经验可以分享吗？',
  ],
  humanities: [
    '能用通俗的话讲讲 {w0} 吗？',
    '{w0} 的背景是什么？为什么会出现 {w1}？',
    '帮我理清 {w0} 和 {w1} 的关系。',
    '关于 {w0}，有哪些值得记住的关键点？',
    '我想更深入地了解 {w0}，推荐一个阅读顺序。',
    '{w0} 对今天有什么影响？',
  ],
  work: [
    '帮我做一个 {w0} 的模板，可以直接套用。',
    '{w0} 怎么做才能更高效？给我一些建议。',
    '领导让我准备 {w0}，应该包含哪些内容？',
    '关于 {w0} 和 {w1}，有没有成熟的框架可以参考？',
    '帮我优化一下 {w0} 的思路。',
    '{w0} 的流程是什么？帮我理一遍。',
  ],
};

const SEARCH_QUERIES: Record<Theme['cat'], string[]> = {
  tech: ['{w0} 报错 解决', '{w0} 最佳实践 2026', '{w0} 配置 示例', '{w0} vs 替代方案'],
  study: ['{w0} 知识点 总结', '{w0} 例题 解析', '{w0} 公式 汇总', '{w0} 中考 真题'],
  writing: ['{w0} 范文', '{w0} 文案 参考', '{w0} 写作 技巧', '{w0} 英文 表达'],
  life: ['{w0} 攻略', '{w0} 推荐 2026', '{w0} 注意事项', '{w0} 价格 对比'],
  humanities: ['{w0} 历史 背景', '{w0} 解读', '{w0} 主要观点', '{w0} 纪录片 推荐'],
  work: ['{w0} 模板', '{w0} 方法 论', '{w0} 案例', '{w0} 怎么写'],
};

const DOMAINS = [
  'github.com',
  'developer.mozilla.org',
  'stackoverflow.com',
  'zhihu.com',
  'baike.baidu.com',
  'blog.csdn.net',
  'juejin.cn',
  'wikipedia.org',
  'bilibili.com',
  'xiaohongshu.com',
  'docs.python.org',
  'react.dev',
];

const RESPONSE_CHUNKS = [
  '这个问题可以从几个层面来看。先明确目标和约束条件，再逐步拆解，通常会更清晰。',
  '下面是一份可以直接照着做的思路：第一步先确认现状，第二步找出关键变量，第三步做小范围验证。',
  '需要注意的地方主要有三点：边界情况、常见误区和验证方式。',
  '简单来说，核心结论是：先抓住主要矛盾，再处理细节，不要一开始就陷入局部优化。',
  '如果方便的话，可以补充更多背景信息，我可以给出更具体的建议。',
  '举个例子：把复杂问题拆成三个小问题，分别处理后，再回到整体检查是否自洽。',
];

function fill(tpl: string, words: string[]): string {
  return tpl.replace(/\{w(\d)\}/g, (_, i) => words[Number(i) % words.length]);
}

const HOUR_WEIGHTS: [number, number][] = [
  [0, 2], [1, 1], [2, 0.5], [5, 1], [6, 3], [7, 4], [8, 7], [9, 8], [10, 9], [11, 7],
  [12, 8], [13, 7], [14, 8], [15, 7], [16, 8], [17, 8], [18, 10], [19, 10], [20, 14], [21, 17],
  [22, 11], [23, 6],
];
const HOUR_TOTAL = HOUR_WEIGHTS.reduce((a, [, w]) => a + w, 0);

const MONTH_WEIGHTS = [0.07, 0.09, 0.085, 0.06, 0.075, 0.09, 0.125, 0.115, 0.065, 0.08, 0.055, 0.09];
const CAT_WEIGHTS: [Theme['cat'], number][] = [
  ['tech', 0.28],
  ['study', 0.24],
  ['writing', 0.12],
  ['life', 0.14],
  ['humanities', 0.09],
  ['work', 0.13],
];

export function generateDemoSessions(): RawSession[] {
  const rnd = mulberry32(20261227);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];

  const weighted = <T,>(items: [T, number][]): T => {
    const total = items.reduce((a, [, w]) => a + w, 0);
    let r = rnd() * total;
    for (const [v, w] of items) {
      r -= w;
      if (r <= 0) return v;
    }
    return items[items.length - 1][0];
  };

  const pickTheme = (cat?: Theme['cat']): Theme => {
    const c = cat ?? weighted(CAT_WEIGHTS);
    const pool = THEMES.filter((t) => t.cat === c);
    return pick(pool);
  };

  const pickHour = (): number => {
    let r = rnd() * HOUR_TOTAL;
    for (const [h, w] of HOUR_WEIGHTS) {
      r -= w;
      if (r <= 0) return h;
    }
    return 21;
  };

  const monthOf = (): number => {
    let r = rnd();
    for (let i = 0; i < 12; i++) {
      r -= MONTH_WEIGHTS[i];
      if (r <= 0) return i;
    }
    return 11;
  };

  const messageCountFor = (): number => {
    const r = rnd();
    if (r < 0.58) return 2 + 2 * Math.floor(rnd() * 4); // 2-8
    if (r < 0.84) return 10 + 2 * Math.floor(rnd() * 6); // 10-20
    if (r < 0.955) return 22 + 2 * Math.floor(rnd() * 10); // 22-40
    if (r < 0.992) return 50 + 2 * Math.floor(rnd() * 22); // 50-92
    return 110 + 2 * Math.floor(rnd() * 50); // 110-208
  };

  interface Plan {
    month: number;
    day: number;
    hour: number;
    minute: number;
    count: number;
    theme: Theme;
  }

  const plans: Plan[] = [];
  const TOTAL = 640;
  for (let i = 0; i < TOTAL; i++) {
    const month = monthOf();
    const day = 1 + Math.floor(rnd() * 27);
    plans.push({
      month,
      day,
      hour: pickHour(),
      minute: Math.floor(rnd() * 60),
      count: messageCountFor(),
      theme: pickTheme(),
    });
  }

  // Two "burst days" so the highlight cards have something memorable.
  const addBurst = (month: number, day: number, n: number, baseCount: number) => {
    for (let i = 0; i < n; i++) {
      plans.push({
        month,
        day,
        hour: 9 + Math.floor(rnd() * 13),
        minute: Math.floor(rnd() * 60),
        count: baseCount + 2 * Math.floor(rnd() * 6),
        theme: pickTheme(i % 3 === 0 ? 'study' : i % 3 === 1 ? 'tech' : undefined),
      });
    }
  };
  addBurst(6, 11, 16, 12); // 2026-07-11
  addBurst(1, 12, 13, 10); // 2026-02-12

  // Long marathon sessions.
  plans.push({ month: 1, day: 11, hour: 20, minute: 12, count: 286, theme: THEMES[0] });
  plans.push({ month: 6, day: 9, hour: 15, minute: 40, count: 168, theme: THEMES[1] });
  plans.push({ month: 6, day: 11, hour: 10, minute: 5, count: 132, theme: THEMES[5] });
  // A deep-think marathon and a late-night message.
  plans.push({ month: 4, day: 20, hour: 21, minute: 30, count: 12, theme: THEMES[8] });
  plans.push({ month: 5, day: 5, hour: 23, minute: 58, count: 6, theme: THEMES[10] });
  // New year's first question.
  plans.push({ month: 0, day: 1, hour: 9, minute: 12, count: 8, theme: THEMES[26] });

  const sessions: RawSession[] = [];

  plans.forEach((plan, idx) => {
    const base = new Date(2026, plan.month, plan.day, plan.hour, plan.minute, Math.floor(rnd() * 60));
    // Keep everything inside 2026 even for late-December sessions.
    if (base.getFullYear() !== 2026) return;

    const messages: RawMessage[] = [];
    const theme = plan.theme;
    const words = theme.words;
    let cursor = base.getTime();
    let tokenAcc = 0;
    let msgId = 1;
    const thinking = rnd() < 0.24;
    const searching = rnd() < 0.27;
    const withFile = rnd() < 0.09;
    const marathonThink = plan.month === 3 && plan.day === 20; // 2026-04-20
    const lateNight = plan.month === 4 && plan.day === 5; // 2026-05-05

    const pairCount = Math.max(1, Math.floor(plan.count / 2));
    for (let p = 0; p < pairCount; p++) {
      // ----- user message -----
      const userTime = new Date(cursor);
      if (lateNight && p === pairCount - 1) {
        userTime.setHours(23, 59, 0, 0);
      }
      const userFrags: RawFragment[] = [];
      const promptTpl = pick(USER_PROMPTS[theme.cat]);
      const prompt = fill(promptTpl, words) + (p > 0 ? `（继续追问 ${p + 1}）` : '');
      userFrags.push({ type: 'REQUEST', content: prompt });
      if (p === 0 && withFile) {
        const files: RawFileEntry[] = [];
        const n = 1 + Math.floor(rnd() * 2);
        for (let k = 0; k < n; k++) {
          const ext = pick(['png', 'jpg', 'jpg', 'webp', 'png', 'pdf', 'txt']);
          files.push({
            file_name: `${theme.title.slice(0, 6)}-${k + 1}.${ext}`,
            file_size: ext === 'pdf' ? 600_000 + Math.floor(rnd() * 2_000_000) : 80_000 + Math.floor(rnd() * 900_000),
            is_image: ext !== 'pdf' && ext !== 'txt',
          });
        }
        userFrags.push({ type: 'FILE', files });
      }
      const uMsg: RawMessage = {
        id: msgId++,
        role: 'USER',
        status: 'FINISHED',
        thinking_enabled: thinking,
        search_enabled: searching,
        accumulated_token_usage: tokenAcc,
        inserted_at: userTime.toISOString(),
        fragments: userFrags,
      };
      messages.push(uMsg);

      // ----- assistant message -----
      const asstFrags: RawFragment[] = [];
      if (thinking) {
        const secs = marathonThink && p === 0 ? 318.4 : 3 + rnd() * 32 + (rnd() < 0.06 ? rnd() * 140 : 0);
        asstFrags.push({
          type: 'THINK',
          content: `先梳理「${theme.title}」的关键条件，再逐步推导，检查边界情况……`,
          elapsed_secs: Math.round(secs * 10) / 10,
        });
      }
      if (searching && p % 2 === 0) {
        const qs = SEARCH_QUERIES[theme.cat].slice(0, 2 + Math.floor(rnd() * 2)).map((q) => fill(q, words));
        asstFrags.push({
          type: 'TOOL_SEARCH',
          queries: qs,
          results: qs.map((q) => ({ url: `https://www.bing.com/search?q=${encodeURIComponent(q)}`, title: q })),
        });
        if (rnd() < 0.6) {
          const host = pick(DOMAINS);
          asstFrags.push({
            type: 'TOOL_OPEN',
            status: 'FINISHED',
            url: `https://${host}/article/${1000 + Math.floor(rnd() * 9000)}`,
            title: `${theme.title} - ${host}`,
          });
        }
      }
      const chunks = 2 + Math.floor(rnd() * 4);
      let response = '';
      for (let c = 0; c < chunks; c++) response += pick(RESPONSE_CHUNKS) + '\n\n';
      asstFrags.push({ type: 'RESPONSE', content: `关于「${theme.title}」：\n\n${response}` });

      const perTurn = 280 + Math.floor(rnd() * 1500) + prompt.length + response.length;
      tokenAcc += perTurn;
      const asstTime = new Date(userTime.getTime() + 2000 + Math.floor(rnd() * 15000));
      const aMsg: RawMessage = {
        id: msgId++,
        role: 'ASSISTANT',
        status: 'FINISHED',
        thinking_enabled: thinking,
        search_enabled: searching,
        accumulated_token_usage: tokenAcc,
        inserted_at: asstTime.toISOString(),
        fragments: asstFrags,
      };
      messages.push(aMsg);
      cursor = asstTime.getTime() + 20_000 + Math.floor(rnd() * 5 * 60_000);
    }

    sessions.push({
      id: `demo-${idx}`,
      title: theme.title,
      inserted_at: messages[0]?.inserted_at,
      updated_at: messages[messages.length - 1]?.inserted_at,
      messages,
    });
  });

  return sessions;
}

export const DEMO_USER: RawUser = { email: 'example_01@example.invalid' };
