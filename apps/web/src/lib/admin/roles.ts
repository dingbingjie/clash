/**
 * 后台角色模型
 * - admin：超管，可进入所有模块
 * - reviewer：公益申请审批员（可读写 /admin/applications）
 * - business：商务（可读写 /admin/business）
 * - finance：财务（可读写 /admin/finance，月报录入）
 * - auditor：只读审计（可访问所有页面但不可写）
 */
export const ROLES = [
  "admin",
  "reviewer",
  "business",
  "finance",
  "auditor",
] as const;

export type Role = (typeof ROLES)[number];

export const roleLabel: Record<Role, string> = {
  admin: "超级管理员",
  reviewer: "审批员",
  business: "商务",
  finance: "财务",
  auditor: "审计",
};

export function canAccess(role: Role, section: AdminSection): boolean {
  if (role === "admin") return true;
  if (role === "auditor") return true; // 只读，可访问全部页面
  const matrix: Record<Role, AdminSection[]> = {
    admin: ["dashboard", "applications", "referral", "business", "finance", "audit"],
    auditor: ["dashboard", "applications", "referral", "business", "finance", "audit"],
    reviewer: ["dashboard", "applications", "referral"],
    business: ["dashboard", "business"],
    finance: ["dashboard", "finance"],
  };
  return matrix[role].includes(section);
}

export function canWrite(role: Role, section: AdminSection): boolean {
  if (role === "auditor") return false;
  if (role === "admin") return true;
  const writeMatrix: Record<Exclude<Role, "admin" | "auditor">, AdminSection[]> = {
    reviewer: ["applications", "referral"],
    business: ["business"],
    finance: ["finance"],
  };
  return writeMatrix[role as "reviewer" | "business" | "finance"].includes(section);
}

export const adminSections = [
  "dashboard",
  "applications",
  "referral",
  "business",
  "finance",
  "audit",
] as const;

export type AdminSection = (typeof adminSections)[number];
