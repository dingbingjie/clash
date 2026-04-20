export const site = {
  name: "悦语 Yueyu",
  fullName: "「悦语」困境青少年 AI 学习陪伴平台",
  tagline: "让付得起的人付费，让付不起的人免费",
  description:
    "「悦语」是一家以公益为目的、用商业手段保证可持续的社会企业，为孤儿院儿童、留守儿童、事实无人抚养儿童提供 AI 学习陪伴与大学生 1v1 远程结对。困境儿童永久免费，普通家庭月付 ¥99。",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contactEmail: "hello@yueyu.org",
  beian: "粤 ICP 备 待办号",
  founderName: "悦语项目组",
  manualVersion: "v2.0",
  manualUpdatedAt: "2026-04-20",
};

export const navItems = [
  { href: "/", label: "首页" },
  { href: "/apply", label: "申请公益身份" },
  { href: "/transparency", label: "公益透明" },
  { href: "/business", label: "机构合作" },
  { href: "/ethics", label: "伦理白皮书" },
  { href: "/about", label: "关于我们" },
] as const;
