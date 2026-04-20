"use client";

import { useRef, useState } from "react";

type Stage =
  | { kind: "idle" }
  | { kind: "uploading"; previewUrl: string }
  | { kind: "thinking"; previewUrl: string; questionText: string; subject?: string }
  | { kind: "result"; previewUrl: string; data: ExplainResponse }
  | { kind: "blocked"; previewUrl: string; reason: string }
  | { kind: "error"; message: string };

interface ExplainResponse {
  ok: true;
  ocr: {
    fullText: string;
    subjectGuess?: string;
    provider: string;
    mock: boolean;
  };
  ai: {
    provider: string;
    topicHint: string;
    steps: { index: number; title: string; detail: string; promptStudent?: string }[];
    nextPractice: string[];
    caregiverNote: string;
    mock: boolean;
  };
}

export function CaptureStation() {
  const [stage, setStage] = useState<Stage>({ kind: "idle" });
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setStage({ kind: "uploading", previewUrl });

    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("gradeLevel", "grade5"); // TODO: 从档案读
      const res = await fetch("/api/explain", { method: "POST", body: fd });
      const json: unknown = await res.json();
      if (!res.ok) {
        if (typeof json === "object" && json && "blocked" in json) {
          const j = json as { blocked: true; reason: string };
          setStage({ kind: "blocked", previewUrl, reason: j.reason });
          return;
        }
        const j = json as { error?: string };
        setStage({ kind: "error", message: j.error ?? "出了一点小问题，再试一次" });
        return;
      }
      setStage({ kind: "result", previewUrl, data: json as ExplainResponse });
    } catch {
      setStage({ kind: "error", message: "网络不太好，再试一次" });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function reset() {
    setStage({ kind: "idle" });
  }

  if (stage.kind === "idle") {
    return (
      <div className="kid-card flex flex-col items-center gap-4 p-6">
        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-warm-100 text-5xl">
          📚
        </div>
        <p className="text-center text-sm text-ink-600">
          把作业本平放，对准光线，<br />
          拍清楚一道题就好
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={handleFile}
          className="hidden"
          id="photo-input"
        />
        <label
          htmlFor="photo-input"
          className="kid-btn w-full cursor-pointer bg-brand-600 text-center text-white shadow-lg active:bg-brand-700"
        >
          📷 拍 / 选一张题目
        </label>
        <p className="text-center text-[11px] text-ink-400">
          照片只用来识别题目，不会上传到任何外部网站
        </p>
      </div>
    );
  }

  if (stage.kind === "uploading") {
    return (
      <Card>
        <Preview src={stage.previewUrl} />
        <Loading text="AI 正在认真看题…" />
      </Card>
    );
  }

  if (stage.kind === "thinking") {
    return (
      <Card>
        <Preview src={stage.previewUrl} />
        <p className="rounded-xl bg-ink-50 p-3 text-sm text-ink-700">
          {stage.questionText}
        </p>
        <Loading text="想一想该怎么陪你解…" />
      </Card>
    );
  }

  if (stage.kind === "blocked") {
    return (
      <Card>
        <Preview src={stage.previewUrl} />
        <div className="rounded-xl bg-warm-50 p-4 text-sm leading-relaxed text-warm-600">
          {stage.reason}
        </div>
        <button onClick={reset} className="kid-btn bg-ink-100 text-ink-700">
          换一道题
        </button>
      </Card>
    );
  }

  if (stage.kind === "error") {
    return (
      <Card>
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-600">
          {stage.message}
        </p>
        <button onClick={reset} className="kid-btn bg-brand-600 text-white">
          再试一次
        </button>
      </Card>
    );
  }

  // result
  const { ocr, ai } = stage.data;
  return (
    <div className="flex flex-col gap-3">
      <Card>
        <Preview src={stage.previewUrl} />
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink-500">AI 看到的题目：</p>
          {ocr.mock && (
            <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] text-ink-500">
              Mock 模式
            </span>
          )}
        </div>
        <p className="rounded-xl bg-ink-50 p-3 text-sm text-ink-800">
          {ocr.fullText}
        </p>
      </Card>

      <Card>
        <p className="text-xs font-semibold text-brand-700">这题考什么</p>
        <p className="text-base text-ink-900">{ai.topicHint}</p>
      </Card>

      <ol className="flex flex-col gap-3">
        {ai.steps.map((s) => (
          <li key={s.index} className="kid-card p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                {s.index}
              </span>
              <p className="text-base font-semibold text-ink-900">{s.title}</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">{s.detail}</p>
            {s.promptStudent && (
              <p className="mt-3 rounded-xl bg-warm-50 p-3 text-sm text-warm-600">
                💭 {s.promptStudent}
              </p>
            )}
          </li>
        ))}
      </ol>

      <Card>
        <p className="text-xs font-semibold text-leaf-600">想再练一道？</p>
        <ul className="mt-1 space-y-1 text-sm text-ink-700">
          {ai.nextPractice.map((n, i) => (
            <li key={i}>· {n}</li>
          ))}
        </ul>
      </Card>

      <button onClick={reset} className="kid-btn bg-brand-600 text-white shadow-lg">
        📷 再拍一道
      </button>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="kid-card flex flex-col gap-3 p-4">{children}</div>;
}

function Preview({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- blob: URL 无法走 next/image 优化
    <img
      src={src}
      alt="题目"
      className="max-h-60 w-full rounded-xl object-contain bg-ink-50"
    />
  );
}

function Loading({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-700">
      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand-600" />
      {text}
    </div>
  );
}
