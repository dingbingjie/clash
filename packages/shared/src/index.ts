/**
 * @yueyu/shared
 *
 * 共享给 apps/web · apps/student · 未来 apps/parent / apps/volunteer 的
 * 框架无关的类型、常量、工具函数。
 *
 * 原则：
 *  - 零运行时依赖（除 zod 外）
 *  - 不引入 React / Next / DOM / Supabase 等具体技术
 *  - schema 类型同步在 apps/web/src/lib/schema.ts，下一轮会逐步迁入此包
 */

export * from "./age";
export * from "./curriculum";
export * from "./constants";
