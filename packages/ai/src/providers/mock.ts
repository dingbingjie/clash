import type {
  AIAdapter,
  ExplainHomeworkInput,
  ExplainHomeworkResult,
} from "../index";

/**
 * Mock provider —— 不调用任何真实 LLM。
 * 用途：本地开发、未配置 provider 时的 fallback、单测固定返回。
 *
 * 行为：
 *  - 根据题目文本中的算式 / 关键词，生成"启发式"3 步骤
 *  - 永远不直接给数值答案（即使能算出来），保持与生产模式一致
 */

function detectArithmetic(text: string): { a: number; op: string; b: number } | null {
  const m = text.match(/(-?\d+(?:\.\d+)?)\s*([+\-×x*÷/])\s*(-?\d+(?:\.\d+)?)/);
  if (!m) return null;
  return { a: Number(m[1]), op: m[2]!, b: Number(m[3]) };
}

function opLabel(op: string): string {
  if (op === "+") return "加法";
  if (op === "-") return "减法";
  if (op === "×" || op === "x" || op === "*") return "乘法";
  if (op === "÷" || op === "/") return "除法";
  return "运算";
}

export const mockAdapter: AIAdapter = {
  name: "mock",
  async explainHomework(input: ExplainHomeworkInput): Promise<ExplainHomeworkResult> {
    const start = Date.now();
    const arith = detectArithmetic(input.questionText);

    if (arith) {
      const label = opLabel(arith.op);
      return {
        provider: "mock",
        topicHint: `这是一道${label}题目，重点是搞清楚两个数字之间的关系。`,
        steps: [
          {
            index: 1,
            title: "先读题",
            detail: `把题目大声读一遍：${arith.a} ${arith.op} ${arith.b} = ?`,
            promptStudent: "你看到这两个数字，第一反应是哪种运算？",
          },
          {
            index: 2,
            title: "想一想策略",
            detail: `${label}可以用「数手指 / 摆小棒 / 凑十」的办法。试着挑一个最顺手的。`,
            promptStudent: "你想用哪种办法？",
          },
          {
            index: 3,
            title: "动手算一下",
            detail: "请你在草稿纸上写下计算过程，做完告诉我答案是多少。",
            promptStudent: "算完之后，你能再用另一种方法验证一遍吗？",
          },
        ],
        nextPractice: [
          `同类型练习：${arith.a + 1} ${arith.op} ${arith.b}`,
          `进阶版：把数字换成两位数`,
          `生活题：用买东西 / 分糖果的场景再编一道`,
        ],
        caregiverNote: `孩子在练习${label}，建议陪伴时让孩子先讲思路再写答案。`,
        latencyMs: Date.now() - start,
        mock: true,
      };
    }

    // 非算术：通用阅读 / 理解题模板
    return {
      provider: "mock",
      topicHint: "这是一道需要先读懂题目的题，慢慢来。",
      steps: [
        {
          index: 1,
          title: "圈出关键词",
          detail: "把题目里你看到的「重要的字」用笔圈出来。",
          promptStudent: "你觉得哪几个字最重要？",
        },
        {
          index: 2,
          title: "用自己的话复述",
          detail: "试着把题目用更短的话说一遍。",
          promptStudent: "你能用一句话告诉我题目在问什么吗？",
        },
        {
          index: 3,
          title: "动手做",
          detail: "现在你应该已经知道怎么做了。试一试，做完再告诉我。",
        },
      ],
      nextPractice: ["同类阅读理解", "把答案再讲一遍给爷爷奶奶 / 哥哥姐姐听"],
      caregiverNote:
        "孩子在练习独立读题；陪伴时不要替孩子复述题目，给他/她时间思考。",
      latencyMs: Date.now() - start,
      mock: true,
    };
  },
};
