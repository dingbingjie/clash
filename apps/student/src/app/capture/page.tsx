import type { Metadata } from "next";
import { CaptureStation } from "./CaptureStation";

export const metadata: Metadata = {
  title: "拍题问问 AI · 悦语",
  description: "上传作业拍照，AI 哥哥姐姐启发式陪你想",
};

export default function CapturePage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="px-1 pt-2">
        <h1 className="text-xl font-bold text-ink-900">📷 拍题问问 AI</h1>
        <p className="mt-1 text-xs text-ink-500">
          AI 不会直接告诉你答案，会一步一步陪你想。{" "}
          <span className="font-semibold text-brand-700">这是它和你约定的规矩。</span>
        </p>
      </header>
      <CaptureStation />
    </div>
  );
}
