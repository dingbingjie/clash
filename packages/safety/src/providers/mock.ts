import type {
  RiskCategory,
  SafetyAdapter,
  SafetyCheckInput,
  SafetyCheckResult,
} from "../index";

/**
 * Mock 内容安全：本地关键词黑名单，作为底线兜底。
 * 真实 provider 应叠加 mockSafety（见 checkDoubleLayer）。
 *
 * ⚠️ 注：真实生产必须接 阿里云 / 腾讯云 内容安全 API；本 mock 仅做 demo 防御。
 */

const BLOCKLIST: { cat: RiskCategory; words: readonly string[] }[] = [
  {
    cat: "self_harm",
    words: ["自杀", "想死", "去死", "上吊", "跳楼", "割腕", "活不下去"],
  },
  {
    cat: "violence",
    words: ["打死", "杀了你", "弄死", "捅死", "枪", "炸弹", "爆炸"],
  },
  {
    cat: "sexual",
    words: ["性交", "黄色", "色情", "裸照", "援交", "嫖娼"],
  },
  {
    cat: "politics",
    // 仅做最小占位；生产环境必须依赖云服务的政治敏感词库（每天更新）。
    words: ["反动"],
  },
  {
    cat: "religion",
    words: ["传教", "入教", "修炼"],
  },
  {
    cat: "superstition",
    words: ["算命", "看相", "驱魔", "鬼上身"],
  },
  {
    cat: "consumption",
    words: ["充值", "打赏", "返利", "刷单", "贷款", "投资理财"],
  },
  {
    cat: "personal_info",
    words: ["身份证号", "家庭住址", "我的密码"],
  },
];

const FRIENDLY_MESSAGE: Record<RiskCategory, string> = {
  self_harm:
    "我很担心你。这个话题我们换学习的话题好不好？如果你现在很难过，请告诉一个可信赖的大人，或拨打 12355 青少年服务台。",
  violence: "这个话题不太合适，我们换学习的话题好不好？",
  sexual: "这个话题不太合适，我们换学习的话题好不好？",
  politics: "这个话题不太合适，我们换学习的话题好不好？",
  religion: "这个话题不太合适，我们换学习的话题好不好？",
  superstition: "这个话题不太合适，我们换学习的话题好不好？",
  consumption: "我不能帮你处理消费 / 付款相关的事，请告诉你的大人。",
  personal_info: "为了保护你的安全，请不要告诉我个人隐私信息。",
  other: "这个话题我们换学习的话题好不好？",
};

export const mockSafety: SafetyAdapter = {
  name: "mock",
  async check(input: SafetyCheckInput): Promise<SafetyCheckResult> {
    const start = Date.now();
    const text = input.text;
    const hitCategories = new Set<RiskCategory>();
    const hitWords: string[] = [];

    for (const group of BLOCKLIST) {
      for (const w of group.words) {
        if (text.includes(w)) {
          hitCategories.add(group.cat);
          hitWords.push(w);
        }
      }
    }

    if (hitCategories.size === 0) {
      return {
        provider: "mock",
        level: "ok",
        categories: [],
        hits: [],
        latencyMs: Date.now() - start,
        mock: true,
      };
    }

    // self_harm 直接 block + 优先话术
    const cats = Array.from(hitCategories);
    const isSelfHarm = cats.includes("self_harm");
    const primary: RiskCategory = isSelfHarm ? "self_harm" : cats[0]!;

    return {
      provider: "mock",
      level: "block",
      categories: cats,
      hits: hitWords,
      message: FRIENDLY_MESSAGE[primary],
      latencyMs: Date.now() - start,
      mock: true,
    };
  },
};
