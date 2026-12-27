/**
 * Keyword extraction for the annual report.
 * Uses Intl.Segmenter (available in all modern browsers) for Chinese word
 * segmentation, scoring words by title presence + document frequency so a
 * single huge paste can't dominate the cloud.
 */

const STOPWORDS = new Set(
  `
什么 怎么 怎样 为什么 为何 如何 可以 一下 帮我 请问 是不是 有没有 以及 或者 但是 因为 所以 然后 现在 一个 我们 你们 他们
她们 它们 自己 这些 那些 这个 那个 这里 那里 问题 方法 使用 进行 需要 应该 知道 告诉 解释 分析 区别 意思 用法 总结 推荐
是什么 怎么办 多少 哪个 哪些 哪里 时候 可能 不会 不是 没有 就是 还是 只是 这样 那样 一点 一些 东西 事情 时间 地方 方面
情况 内容 部分 结果 原因 作用 特点 影响 关于 对于 通过 根据 按照 如果 那么 虽然 而且 并且 不过 还有 例如 比如 包括 主要
一般 通常 经常 已经 正在 准备 开始 继续 直接 具体 详细 简单 容易 比较 非常 特别 完全 其实 确实 当然 也许 大概 差不多
左右 上下 前后 里面 外面 上面 下面 中间 旁边 附近 以后 以前 之后 之前 同时 当时 目前 未来 今天 明天 昨天 今年 去年 明年
每天 每次 有时候 一样 一起 一直 一定 有点 很多 许多 所有 全部 各种 每个 其他 别的 另外 其中 之一 等等 好像 似乎 必须
能够 想要 希望 觉得 认为 表示 说明 显示 出现 发生 成为 作为 属于 具有 包含 提供 支持 实现 完成 解决 处理 学习 理解 了解
掌握 记住 看看 说说 想想 试试 问问 给我 请你 谢谢 你好 您好 老师 同学 大家 咱们 本人 别人 是否 能否 哪一 哪种 几个 几种
什么样 能不能 可不可以 要不要 是多少 有哪些 干什么 咋办 为啥 吗 呢 吧 啊 呀 哦 嗯 我 你 他 她 它 的 了 是 在 和 与 及 或
也 都 就 还 很 太 更 最 不 没 有 个 些 这 那 其 之 于 为 以 而 且 但 却 则 即 若 因 故 所 者 被 把 让 给 对 从 到 向 往 用
做 说 看 想 要 会 能 去 来 上 下 里 中 内 外 前 后 左 右 大 小 多 少 好 坏 新 旧 高 低 长 短 快 慢 错 真 假 正 反 一 二 三 四
五 六 七 八 九 十 百 千 万 亿 我的 是啥 啥 咋 解析 含义 指南 建议 介绍 信息 安装 方案 网站 对比 设置 文件 项目 失败 系统 选择
限制 注册 数据 验证 连接 命令 功能 查询 访问 不知道 错误 配置 服务 模型 版本 原因 情况 问题 操作 步骤 方式 过程 效果 工具
软件 应用 平台 内容 页面 窗口 界面 方法 教程 详解 汇总 整理 清单 大全 攻略 技巧 注意事项 常见问题 是什么意思 什么意思
怎么解决 解决方法 怎么回事 什么是 有哪些 怎么样 可不可以 能不能 解答 评价 关系 无法 查看 身份 判断 计算 浏览 咨询 学生
规则 图片 表达 搜索 启动 状态 运行 安全 性能 协议 开发 日志 评论 定向 修复 注册 限制 方案 文本 文字 视频 音频 文件 图片
今日 最近 最新 目前 大概 可能 应该 需要 想要 希望 看看 帮我看看 请问一下 麻烦 麻烦你 你能 你可以 请帮 请帮我 我想 我要
我想问 想问 问一下 问下 请问下 有没有人 有人 一下下 怎么办呀 怎么弄 怎么用 咋弄 如何用 什么意思啊
梳理 练习 模板 设计 思路 提纲 常见 答案 流程 计划 核心 例子 入门 线上 环境 笔记 建议 技巧 步骤 要点 关键 重点 难点
资料 题目 试题 试卷 讲解 对比 比较 分享 相关 有关 另外 此外 比如 例如 包括 通过 根据 按照 关于 对于 由于 因为
所以 但是 不过 而且 并且 然后 接着 最后 首先 其次 再次 总之 综上 初步 深入 简单 复杂 详细 具体 主要 基本 基础
常用 直接 间接 尽量 最好 更好 更多 更少 更高 更低 更快 更慢 最大 最小 最高 最低 最长 最短 正确 有效 无效 完整
任何 每天 每次 一些 一点 一下 一个 一种 一样 一起 一直 一定 一切 这些 那些 这个 那个 这里 那里 这样 那样 这种
那种 自己 我们 你们 他们 她们 它们 大家 别人 人家 top 的话 总是 清楚 写下 结合 缺点 提示 记住 意思 一起 一样 之后
之前 开始 结束 完成 出现 需要 可能 应该 觉得 认为 希望 想要 知道 看到 听到 遇到 发现 找到 得到 变成 成为 作为 包括 包含
属于 具有 通过 根据 按照 关于 对于 由于 因为 所以 但是 不过 而且 并且 然后 接着 最后 首先 其次 再次 总之 综上 比如 例如
the and for you with from this that not are was were has have had can will would should could how what why when where which who
whom whose is to of in on at by or an as be been being do does did if it its it's my me we our your yours their them they he she
his her him no yes up out about into over after before under again further then once here there all any both each few more most
other some such only own same so than too very just don't doesn't didn't won't can't isn't aren't wasn't weren't i'm you're we're
they're i've you've we've they've i'll you'll we'll they'll i'd you'd we'd they'd error errors failed fail bug bugs code file files
name status root run running url http https www com html json xml api apis get post put delete request response index main true
false null none undefined function return const var let async await import export class default type interface string number boolean
array object data value key keys id ids set list map test demo example sample new old using use used user users
  `
    .split(/\s+/)
    .filter(Boolean),
);

const PHRASE_PROBES = [
  '为什么',
  '怎么',
  '如何',
  '帮我',
  '是什么',
  '区别',
  '翻译',
  '总结',
  '推荐',
  '解释',
  '分析',
  '有没有',
  '是不是',
  '怎么办',
  '哪个',
  '多少',
];

const HAS_SEGMENTER =
  typeof Intl !== 'undefined' && typeof (Intl as unknown as { Segmenter?: unknown }).Segmenter === 'function';

let segmenter: Intl.Segmenter | null = null;
if (HAS_SEGMENTER) {
  try {
    segmenter = new Intl.Segmenter('zh', { granularity: 'word' });
  } catch {
    segmenter = null;
  }
}

const FALLBACK_RE = /[\u4e00-\u9fff]{2,}|[a-zA-Z][a-zA-Z0-9.+-]{1,}/g;

export function tokenizeWords(text: string): string[] {
  if (!text) return [];
  const out: string[] = [];
  if (segmenter) {
    for (const seg of segmenter.segment(text)) {
      if (!seg.isWordLike) continue;
      const w = normalize(seg.segment);
      if (w) out.push(w);
    }
  } else {
    for (const m of text.matchAll(FALLBACK_RE)) {
      const raw = m[0];
      // Fallback: split long CJK runs into 2-char chunks.
      if (/^[\u4e00-\u9fff]/.test(raw) && raw.length > 4) {
        for (let i = 0; i + 2 <= raw.length; i += 2) {
          const w = normalize(raw.slice(i, i + 2));
          if (w) out.push(w);
        }
      } else {
        const w = normalize(raw);
        if (w) out.push(w);
      }
    }
  }
  return out;
}

function normalize(raw: string): string | null {
  const w = raw.trim().toLowerCase();
  if (!w) return null;
  if (w.length < 2) return null;
  if (/^[\d.%+\-_/:,]+$/.test(w)) return null;
  if (/^[a-z]+$/.test(w) && w.length < 3) return null;
  if (STOPWORDS.has(w)) return null;
  return w;
}

export interface KeywordExtractor {
  addSession(title: string, opening: string): void;
  addPhrases(userText: string): void;
  finish(): {
    keywords: { word: string; score: number }[];
    phrases: { phrase: string; count: number }[];
  };
}

export function createKeywordExtractor(): KeywordExtractor {
  const titleCounts = new Map<string, number>();
  const docCounts = new Map<string, number>();
  const phraseCounts = new Map<string, number>();
  let docs = 0;

  return {
    addSession(title: string, opening: string) {
      docs++;
      const seen = new Set<string>();
      for (const w of tokenizeWords(title)) {
        titleCounts.set(w, (titleCounts.get(w) ?? 0) + 1);
        seen.add(w);
      }
      // Only look at the opening of the conversation — enough to establish the
      // topic without dragging in pasted code or huge documents.
      for (const w of tokenizeWords((opening || '').slice(0, 600))) seen.add(w);
      for (const w of seen) docCounts.set(w, (docCounts.get(w) ?? 0) + 1);
    },
    addPhrases(userText: string) {
      const t = userText.slice(0, 1200);
      for (const p of PHRASE_PROBES) {
        if (t.includes(p)) phraseCounts.set(p, (phraseCounts.get(p) ?? 0) + 1);
      }
    },
    finish() {
      const minScore = docs > 200 ? 6 : docs > 50 ? 3.5 : 2;
      const maxDocs = Math.max(3, Math.floor(docs * 0.5));
      const merged: { word: string; score: number }[] = [];
      for (const [word, doc] of docCounts) {
        if (doc < 2 || doc > maxDocs) continue;
        const score = (titleCounts.get(word) ?? 0) * 3 + doc * 1.5;
        if (score >= minScore) merged.push({ word, score: Math.round(score * 10) / 10 });
      }
      // Include words that only appear in titles for small/new accounts.
      if (merged.length < 12) {
        for (const [word, tc] of titleCounts) {
          if (merged.some((m) => m.word === word)) continue;
          if ((docCounts.get(word) ?? 0) < 1) continue;
          if (docCounts.get(word)! > maxDocs) continue;
          const score = tc * 3 + (docCounts.get(word) ?? 0) * 1.5;
          if (score >= 2) merged.push({ word, score: Math.round(score * 10) / 10 });
        }
      }
      merged.sort((a, b) => b.score - a.score);
      const keywords = merged.slice(0, 42);
      const phrases = [...phraseCounts.entries()]
        .map(([phrase, count]) => ({ phrase, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      return { keywords, phrases };
    },
  };
}
