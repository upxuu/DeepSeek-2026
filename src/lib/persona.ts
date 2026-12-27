import type { CategoryKey, Persona } from './types';

export interface PersonaInput {
  sessions: number;
  messages: number;
  assistantMessages: number;
  userMessages: number;
  userChars: number;
  thinkingCount: number;
  searchSessions: number;
  thinkingSessions: number;
  lateRatio: number; // 0:00–5:59
  nightRatio: number; // 22:00–5:59
  eveningRatio: number; // 18:00–23:59
  weekendRatio: number;
  activeDaysRatio: number;
  categoryShares: { key: CategoryKey; share: number }[];
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

function percentile(value: number): number {
  return clamp(Math.round(50 + (value - 45) * 1.35), 3, 99);
}

export function buildPersona(input: PersonaInput): Persona {
  const sessions = Math.max(1, input.sessions);
  const shares = new Map<CategoryKey, number>();
  for (const c of input.categoryShares) shares.set(c.key, c.share);
  const shareOf = (...keys: CategoryKey[]) => keys.reduce((a, k) => a + (shares.get(k) ?? 0), 0);

  // --- Six radar dimensions (0–100) ---------------------------------
  const breadth = input.categoryShares.filter((c) => c.key !== 'other' && c.share >= 0.02).length;
  const volume = clamp((Math.log10(sessions + 1) / Math.log10(2500)) * 100);
  const curiosity = Math.round(clamp(volume * 0.6 + (breadth / 6) * 100 * 0.4));
  const thinking = Math.round(clamp((input.thinkingCount / Math.max(1, input.assistantMessages)) * 230));
  const search = Math.round(clamp((input.searchSessions / sessions) * 220));
  const nightOwl = Math.round(clamp(input.nightRatio * 230));
  const avgUserChars = input.userChars / Math.max(1, input.userMessages);
  const expression = Math.round(clamp((((Math.log10(avgUserChars + 1) - 0.6) / 2.6) * 100)));
  const persistence = Math.round(clamp(input.activeDaysRatio * 100));

  const radar = [
    { label: '求知力', value: curiosity },
    { label: '思考力', value: thinking },
    { label: '搜索力', value: search },
    { label: '夜猫力', value: nightOwl },
    { label: '表达力', value: expression },
    { label: '坚持力', value: persistence },
  ];

  const studyShare = shareOf('study');
  const techShare = shareOf('tech');
  const writingShare = shareOf('writing');
  const lifeShare = shareOf('life');
  const humanitiesShare = shareOf('humanities');
  const workShare = shareOf('work');
  const maxShare = Math.max(studyShare, techShare, writingShare, lifeShare, humanitiesShare, workShare);
  const avgDim = (curiosity + thinking + search + nightOwl + expression + persistence) / 6;

  const archetypes: {
    key: string;
    name: string;
    en: string;
    accent: string;
    score: number;
    tagline: string;
    description: string;
  }[] = [
    {
      key: 'night',
      name: '深夜求索者',
      en: 'THE NIGHT SEEKER',
      accent: '#818cf8',
      score: nightOwl * 1.15 + ((thinking + search) / 2) * 0.35,
      tagline: '当世界安静下来，你的问题才刚刚开始。',
      description:
        '你把最锋利的念头留给了夜晚。白天的喧嚣退场之后，你更愿意和 DeepSeek 一起把一个问题掰开揉碎，直到看清它的骨架。',
    },
    {
      key: 'thinker',
      name: '深度思考家',
      en: 'THE DEEP THINKER',
      accent: '#60a5fa',
      score: thinking * 1.25 + curiosity * 0.25,
      tagline: '慢一点，是为了想得更远。',
      description:
        '你不满足于“差不多”的答案。遇到复杂问题，你习惯先让思考多飞一会儿，再落到结论上。深度，是你和 AI 之间最默契的暗号。',
    },
    {
      key: 'scout',
      name: '信息侦察兵',
      en: 'THE INFO SCOUT',
      accent: '#38bdf8',
      score: search * 1.3 + curiosity * 0.25,
      tagline: '答案在远方，你负责把它带回来。',
      description:
        '你是那种会把 AI 当成“外勤搭档”的人：遇到不确定的事，先让它出网查一查。链接、出处、最新动态，一个都不放过。',
    },
    {
      key: 'scholar',
      name: '学术解题派',
      en: 'THE SCHOLAR',
      accent: '#6b8bff',
      score: studyShare * 130 + thinking * 0.35 + persistence * 0.2,
      tagline: '每一道题，都是一次严谨的推演。',
      description:
        '从课本到考场，你把 DeepSeek 当成随叫随到的“专属老师”。你问得具体、追得彻底，直到每一步推导都说得通。',
    },
    {
      key: 'builder',
      name: '代码炼金师',
      en: 'THE CODE ALCHEMIST',
      accent: '#22d3ee',
      score: techShare * 130 + thinking * 0.3 + search * 0.2,
      tagline: '把报错变成作品，把想法部署上线。',
      description:
        '你的对话里藏着许多个“为什么跑不起来”。你擅长把一个模糊的需求拆成可以执行的问题，再和 DeepSeek 一起把它变成能跑的东西。',
    },
    {
      key: 'wordsmith',
      name: '文字造梦师',
      en: 'THE WORDSMITH',
      accent: '#c084fc',
      score: writingShare * 140 + expression * 0.4 + curiosity * 0.15,
      tagline: '每个字，都值得再打磨一遍。',
      description:
        '你在意措辞的温度和节奏。无论是作文、文案还是翻译，你总会多问一句“能不能更好”，让文字从“说得对”变成“说得动人”。',
    },
    {
      key: 'explorer',
      name: '世界观察家',
      en: 'THE WANDERER',
      accent: '#34d399',
      score: (lifeShare + humanitiesShare) * 140 + curiosity * 0.3 + expression * 0.15,
      tagline: '生活与世界的边角，你都想知道。',
      description:
        '从吃穿用度到人文历史，你的好奇心没有边界。你把 AI 当成万能百科和闲聊对象，什么都能问上两句，日子因此多了不少趣味。',
    },
    {
      key: 'operator',
      name: '效率操盘手',
      en: 'THE OPERATOR',
      accent: '#fb7185',
      score: workShare * 140 + persistence * 0.25 + search * 0.2,
      tagline: '把时间花在刀刃上。',
      description:
        '你习惯用问题直接换结果：表格公式、文档润色、计划排期、行业信息……你的每一次提问，背后都有一件具体的事要被解决。',
    },
    {
      key: 'allrounder',
      name: '全能探索者',
      en: 'THE EXPLORER',
      accent: '#4d6bfe',
      score: breadth * 10 + avgDim * 0.25 + (maxShare < 0.32 ? 26 : 0) + (breadth >= 4 ? 8 : 0),
      tagline: '什么都问一点，世界就大一点。',
      description:
        '你从不给自己设限：学习、技术、生活、写作轮番上场。你没有偏科，只有对世界平均分配的好奇心——这让你成为最难被定义的那一类求索者。',
    },
  ];

  // Style-driven archetypes shouldn't win on weak evidence: dampen them when
  // the underlying behaviour is below average.
  for (const a of archetypes) {
    if (a.key === 'night' && nightOwl < 30) a.score *= 0.6;
    if (a.key === 'thinker' && thinking < 35) a.score *= 0.6;
    if (a.key === 'scout' && search < 30) a.score *= 0.6;
  }

  archetypes.sort((a, b) => b.score - a.score);
  const top = archetypes[0];

  // --- Traits ---------------------------------------------------------
  const traits: string[] = [];
  if (nightOwl >= 50) traits.push('深夜灵感型');
  else if (input.eveningRatio >= 0.32) traits.push('晚间充电型');
  if (input.weekendRatio >= 0.33) traits.push('周末学者');
  if (thinking >= 55) traits.push('深度思考控');
  if (search >= 50) traits.push('信息侦察兵');
  if (expression >= 65) traits.push('长文输出机');
  else if (expression <= 22) traits.push('一针见血');
  if (persistence >= 70) traits.push('长期主义者');
  if (sessions >= 1000) traits.push('高频求索者');
  if (traits.length < 3 && input.thinkingSessions / sessions >= 0.2) traits.push('善用思考');
  if (traits.length < 3) traits.push('好奇驱动');

  return {
    key: top.key,
    name: top.name,
    en: top.en,
    tagline: top.tagline,
    description: top.description,
    rarity: percentile(avgDim),
    accent: top.accent,
    radar,
    traits: traits.slice(0, 4),
  };
}
