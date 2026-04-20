import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { env, useMock } from "@/lib/env";

/**
 * 无 Cookie 的匿名客户端：用于公开 RLS 策略允许的只读查询（含 `generateStaticParams` 构建期）。
 */
export function createPublicAnonClient() {
  if (useMock || !env.supabaseUrl || !env.supabaseAnonKey) return null;
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * 服务端组件与 Route Handler 通用的 Supabase 客户端。
 * 当 mock 模式启用时返回 null，调用方需要自行降级到内存数据。
 */
export async function createServerSupabaseClient() {
  if (useMock) return null;
  const cookieStore = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component 中只读 cookies，忽略写入失败。
        }
      },
    },
  });
}

/**
 * 用 service-role key 创建的高权限客户端，仅在 Route Handler 内部使用。
 * 用于管理员审批、配额检查、写入等需要绕开 RLS 的操作。
 */
export function createServiceRoleClient() {
  if (useMock || !env.supabaseServiceKey) return null;
  return createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
