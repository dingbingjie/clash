/**
 * 环境探测与启动护栏
 *
 * mock 数据通路仅供本地开发与评委演示使用；生产环境若 Supabase 凭据缺失
 * 必须以 5xx 响应（或启动失败）告知运营，**绝不允许把真实 PII 写入进程内存**。
 */

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  forceMock: process.env.YUEYU_USE_MOCK === "true",
  isProd: process.env.NODE_ENV === "production",
};

const credsMissing = !env.supabaseUrl || !env.supabaseAnonKey;

/**
 * 是否进入 mock 数据通路。
 * - 生产环境强制 false；若凭据缺失，由 repository 层抛 503。
 * - 非生产环境下凭据缺失或 forceMock=true 时启用。
 */
export const useMock = env.isProd ? env.forceMock : env.forceMock || credsMissing;

/**
 * 调用方在 mock 不可用时应抛此异常（→ 路由层映射成 503）。
 */
export class MockUnavailableError extends Error {
  constructor(scope: string) {
    super(
      `[security] 生产环境拒绝从 mock 数据返回 ${scope}；请配置 Supabase 凭据。`
    );
    this.name = "MockUnavailableError";
  }
}

/**
 * 启动期一次性自检（在任意服务端入口被首次加载时触发）。
 * 仅在生产环境检查；本地 dev 不卡。
 */
export function assertProductionEnv(): void {
  if (!env.isProd) return;
  if (env.forceMock) {
    throw new Error(
      "[security] 生产环境检测到 YUEYU_USE_MOCK=true，拒绝启动。"
    );
  }
  if (credsMissing) {
    throw new Error(
      "[security] 生产环境缺少 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY，拒绝启动。"
    );
  }
  if (!env.supabaseServiceKey) {
    throw new Error(
      "[security] 生产环境缺少 SUPABASE_SERVICE_ROLE_KEY，后台写接口将不可用，拒绝启动。"
    );
  }
}
