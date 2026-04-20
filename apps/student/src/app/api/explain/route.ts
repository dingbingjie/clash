import { NextResponse } from "next/server";
import { recognize } from "@yueyu/ocr";
import { explainHomework } from "@yueyu/ai";
import { checkDoubleLayer } from "@yueyu/safety";

export const runtime = "nodejs";
export const maxDuration = 30;

const VALID_GRADES = new Set([
  "preschool",
  "grade1",
  "grade2",
  "grade3",
  "grade4",
  "grade5",
  "grade6",
  "junior1",
  "junior2",
  "junior3",
  "other",
]);

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "请求体无效" }, { status: 400 });
  }
  const file = form.get("image");
  const gradeRaw = String(form.get("gradeLevel") ?? "other");
  const ageRaw = form.get("ageMonths");
  const gradeLevel = VALID_GRADES.has(gradeRaw) ? gradeRaw : "other";
  const ageMonths = ageRaw ? Number(ageRaw) : undefined;

  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "请选择一张照片" }, { status: 422 });
  }
  if (file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "照片太大了，换一张小一点的" }, { status: 413 });
  }

  // ① OCR
  const ab = await file.arrayBuffer();
  const ocr = await recognize({ image: ab });
  if (!ocr.fullText.trim()) {
    return NextResponse.json(
      { error: "好像没看清题目，再拍一张更清楚的照片好吗？" },
      { status: 422 }
    );
  }

  // ② 内容安全（孩子上传题目过滤）
  const childCheck = await checkDoubleLayer({
    text: ocr.fullText,
    scene: "child_input",
  });
  if (childCheck.level === "block") {
    return NextResponse.json(
      {
        blocked: true,
        reason:
          childCheck.message ??
          "这道题不太适合让 AI 讲解。换一道学校作业题问问看？",
        categories: childCheck.categories,
      },
      { status: 200 }
    );
  }

  // ③ AI 启发式辅导
  const ai = await explainHomework({
    questionText: ocr.fullText,
    gradeLevel,
    subject: ocr.subjectGuess as
      | "math"
      | "chinese"
      | "english"
      | "science"
      | "other"
      | undefined,
    studentHints: ageMonths ? { ageMonths } : undefined,
  });

  // ④ 内容安全（AI 输出过滤）
  const aiText = [ai.topicHint, ai.caregiverNote, ...ai.steps.map((s) => s.detail)]
    .filter(Boolean)
    .join("\n");
  const aiCheck = await checkDoubleLayer({ text: aiText, scene: "ai_output" });
  if (aiCheck.level === "block") {
    return NextResponse.json(
      {
        blocked: true,
        reason: "AI 这次说得不太合适，已经被过滤掉了。换一道题再试一次吧。",
        categories: aiCheck.categories,
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    ok: true,
    ocr: {
      fullText: ocr.fullText,
      subjectGuess: ocr.subjectGuess,
      provider: ocr.provider,
      mock: ocr.mock,
    },
    ai: {
      provider: ai.provider,
      topicHint: ai.topicHint,
      steps: ai.steps,
      nextPractice: ai.nextPractice,
      caregiverNote: ai.caregiverNote,
      mock: ai.mock,
    },
  });
}
