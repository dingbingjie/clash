import { NextResponse } from "next/server";
import { useMock } from "@/lib/env";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { clientIp, limit } from "@/lib/security/ratelimit";
import { validateAndUseUploadSession } from "@/lib/security/uploadSession";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
/** 签名 URL 有效期（秒）；需与证件留存策略说明一致 */
const SIGNED_URL_TTL_SEC = 60 * 60; // 1 小时

/**
 * 证件文件上传接口
 * - 须先 GET /api/upload/session 领取 `uploadSessionId`，与本机 IP 绑定
 * - 真实模式：写入 Supabase Storage `aid-documents` 桶，返回短期签名 URL
 * - mock 模式：返回 data URL 占位（不持久化）
 *
 * 后续需要接入 OCR 时，可在写入后异步触发：
 *   await fetch(process.env.YUEYU_OCR_WEBHOOK!, { ... })
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const burst = limit(`upload:post:${ip}`, { windowMs: 60 * 60_000, max: 80 });
  if (!burst.ok) {
    return NextResponse.json(
      { ok: false, error: "上传过于频繁，请稍后再试" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(burst.retryAfterMs / 1000)) } }
    );
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ ok: false, error: "请使用 multipart/form-data 提交" }, { status: 400 });
  }

  const sessionField = form.get("uploadSessionId");
  const uploadSessionId = typeof sessionField === "string" ? sessionField : null;
  if (!validateAndUseUploadSession(uploadSessionId, ip)) {
    return NextResponse.json(
      { ok: false, error: "上传会话无效或已过期，请刷新页面后重试" },
      { status: 401 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "缺少 file 字段" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, error: "文件超过 8MB，请压缩后再上传" },
      { status: 413 }
    );
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { ok: false, error: "仅支持 JPG / PNG / WebP / PDF" },
      { status: 415 }
    );
  }

  if (useMock) {
    const buf = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buf.toString("base64")}`;
    return NextResponse.json({
      ok: true,
      url: dataUrl,
      mock: true,
      filename: file.name,
      ocr: { pending: true, hint: "mock 模式不接 OCR" },
    });
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "服务端未配置 Supabase 凭据" },
      { status: 500 }
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const path = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("aid-documents")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  const { data: signed, error: signErr } = await supabase.storage
    .from("aid-documents")
    .createSignedUrl(path, SIGNED_URL_TTL_SEC);
  if (signErr || !signed) {
    return NextResponse.json({ ok: false, error: signErr?.message ?? "签名失败" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    url: signed.signedUrl,
    storagePath: path,
    ocr: { pending: true, hint: "OCR 任务已排队" },
  });
}
