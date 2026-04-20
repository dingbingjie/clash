import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession, type AdminSession } from "./session";
import { canAccess, canWrite, type AdminSection } from "./roles";

/**
 * Server Component / Server Action 专用：
 * 获取当前登录管理员；未登录/过期则重定向到 /admin/login。
 */
export async function requireAdminSession(): Promise<AdminSession> {
  const store = await cookies();
  const s = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!s) redirect("/admin/login");
  return s;
}

export async function requireAdminSection(
  section: AdminSection
): Promise<AdminSession> {
  const s = await requireAdminSession();
  if (!canAccess(s.role, section)) redirect("/admin");
  return s;
}

/**
 * Route Handler 专用：返回 { session, response? }，response 非空表示应直接返回 403/401。
 */
export async function requireApiRole(
  section: AdminSection,
  mustWrite = false
): Promise<
  | { session: AdminSession; response?: undefined }
  | { session?: undefined; response: NextResponse }
> {
  const store = await cookies();
  const s = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!s) {
    return {
      response: NextResponse.json(
        { ok: false, error: "未登录或会话已过期" },
        { status: 401 }
      ),
    };
  }
  if (!canAccess(s.role, section)) {
    return {
      response: NextResponse.json(
        { ok: false, error: `当前角色「${s.role}」无权访问 ${section}` },
        { status: 403 }
      ),
    };
  }
  if (mustWrite && !canWrite(s.role, section)) {
    return {
      response: NextResponse.json(
        { ok: false, error: "当前角色为只读，不能执行写操作" },
        { status: 403 }
      ),
    };
  }
  return { session: s };
}
