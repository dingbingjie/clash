# 「悦语」困境青少年 AI 学习陪伴平台（v2 · 方向调整版）

> 围绕 [`../公益运营手册.md`](../公益运营手册.md) + [`../方案v2-困境青少年AI陪伴平台.md`](../方案v2-困境青少年AI陪伴平台.md) 的罗宾汉模型落地。
>
> **v1 → v2 方向调整（2026-04）**：受益群体从「听障儿童言语康复」切换为「孤儿院儿童 + 留守儿童 + 事实无人抚养儿童 的 AI 学习陪伴 + 大学生 1v1 远程结对」。
>
> v1 代码复用率约 70%：公开官网、公益身份申请、透明月报、B 端 CRM、运营后台、审计 全部保留；假 AI 评测 Demo / 词库已删除，待后续新增真实 AI 拍照辅导 + 大学生志愿者工作台。

---

## 一句话定位

> **专门为「远离父母的孩子」做的 AI 学习陪伴 + 大学生远程结对平台**——困境儿童终身免费，普通家庭月付 ¥99，每多 1 个付费家庭就多帮 1 个孤儿院孩子。

---

## ✅ 已交付能力

| 模块 | 路径 | 说明 |
| --- | --- | --- |
| 罗宾汉模型首页 + 实时 KPI 看板 | `/` | 面向困境青少年方向重写，KPI 维度切换为「学习会话 / 大学生通话」 |
| 公益身份申请入口（三通道） | `/apply` | 文案与字段对齐新群体 |
| 通道① 机构推荐码（含配额校验 API） | `/apply/referral` | 发放方改为民政 / 福利院 / 学校 / 儿童主任 / 基金会 |
| 通道② 证件自助上传 | `/apply/document` | 证件类型：事实孤儿认定书 / 低保 / 特困供养 / 父母外出务工证明 / 福利院在册 …… |
| 通道③ 困境承诺签署 | `/apply/pledge` | 文案对齐留守 / 困境家庭场景 |
| 公益账户透明（月报列表 + 第三方审计） | `/transparency` | 月报字段：AI 学习会话 + 大学生通话次数 |
| 单月月报详情 | `/transparency/[month]` | 同上 |
| 机构合作（7 类付费方） | `/business` | 福利院 / 寄宿学校 / 特教 / 民政 / 基金会 / 企业 CSR / 高校志愿者 |
| 产品伦理白皮书（8 条新铁律） | `/ethics` | 面向未成年人 + 困境儿童双重敏感群体 |
| 关于我们 + 三年里程碑 | `/about` | |

后端：

- `POST /api/apply` —— 三通道公益申请提交（Zod 校验，按通道决定 status）
- `POST /api/apply/referral-check` —— 推荐码即时校验
- `POST /api/upload` —— 证件文件上传（Supabase Storage / mock data URL 双模式）
- `POST /api/business` —— 机构合作意向提交

数据层：

- 默认 **Mock 模式**：无需 Supabase 即可本地跑通全部页面与表单（数据来自 `src/lib/data/mock.ts` + `store.ts`）
- 真实模式：自动切换到 Supabase（迁移脚本 `supabase/migrations/0001_init.sql` 需要按 v2 新字段更新，见下节）

---

## 🛠 技术栈

- **Next.js 15.x（App Router）** + React 19 + TypeScript 严格模式
- **Tailwind CSS v4**（全部样式纯 utility，零自定义 CSS-in-JS）
- **Supabase**（@supabase/ssr 鉴权 + service-role 后台）
- **Zod** 全链路输入校验
- 全部页面服务端渲染；KPI / 月报 ISR `revalidate=60s` / `3600s`
- 移动端优先响应式
- 鉴权：HMAC-SHA256 签名 Cookie（Web Crypto API，兼容 Edge Middleware）

---

## 🚀 本地开发

```bash
pnpm install
pnpm dev
# 访问 http://localhost:3000
```

无需配置任何环境变量即可跑通（自动 mock）。
评委演示推荐码：`DEMO-CODE`。

类型检查与代码规范：

```bash
pnpm typecheck
pnpm lint
```

---

## 🔌 接入真实 Supabase（v2 字段已变更，需重做迁移）

> ⚠️ v2 调整了 `kpi_snapshots` 表的 B 端合作字段与 KPI 指标命名。旧迁移脚本 `supabase/migrations/0001_init.sql` **仍是 v1 结构**，需要在下一轮一起更新。本轮先走 Mock 模式即可完整演示。

1. 在 Supabase 控制台新建项目，记下 `URL` / `anon key` / `service_role key`
2. 复制 `.env.example` 为 `.env.local` 并填入：
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   NEXT_PUBLIC_SITE_URL=https://yueyu.org
   ```
3. 在 SQL Editor 执行 `supabase/migrations/0001_init.sql`（v2 迁移脚本待补齐）
4. 在 Storage 控制台新建 **私有桶 `aid-documents`**（不要勾选 Public）
5. 重启 `pnpm dev`，所有写入 / 读取自动切换到 Supabase

> ⚠️ **service_role key 仅服务端使用**，绝不要写在 `NEXT_PUBLIC_` 前缀的变量。

---

## 🔐 运营后台（Phase 2）

访问入口：<http://localhost:3000/admin>

### 5 个模块（v2 文案已切）

| 路径 | 能力 | 需要角色 |
| --- | --- | --- |
| `/admin` | 仪表盘：待审申请数、新增机构线索、KPI 快照、机构合作漏斗 | 全部 |
| `/admin/applications` + `/admin/applications/[id]` | 三通道申请审批工作台：过滤、详情（展示监护状况 / 学段 / 照料人）、批准 / 驳回 / 撤销 | admin / reviewer / auditor(只读) |
| `/admin/referral-codes` | 推荐码 CRUD + 月度配额一键重置；新机构类型：民政 / 福利院 / 学校 / 儿童主任 / 基金会 | admin / reviewer / auditor(只读) |
| `/admin/business` | 机构 CRM 漏斗；类型：福利院 / 寄宿学校 / 特教 / 民政 / 基金会 / CSR / 高校志愿者 | admin / business / auditor(只读) |
| `/admin/finance` + `/admin/finance/new` + `/admin/finance/[month]` | 月报录入编辑器：流入/流出动态增删、实时净结余、资金健康度预览 | admin / finance / auditor(只读) |
| `/admin/audit` | 审计日志查询 + 导出 CSV；所有写操作自动写入，不可删除 | admin / auditor |

### 演示账号（Mock 模式）

| 用户名 | 角色 | 密码 |
| --- | --- | --- |
| `admin` | 超管 | `yueyu2026` |
| `reviewer` | 审批员 | `yueyu2026` |
| `business` | 商务 | `yueyu2026` |
| `finance` | 财务 | `yueyu2026` |
| `auditor` | 审计（只读） | `yueyu2026` |

---

## 📅 下一轮交付计划

1. **monorepo 重构**：pnpm workspace + Turborepo，`yueyu-web` → `apps/web`
2. **新增 `apps/student`** 学生端（拍照辅导 + 打卡 + 大学生通话入口）
3. **新增 `apps/parent`** 父母端（订阅 + 学习日报 + 留言）
4. **新增 `apps/volunteer`** 大学生志愿者端（实名认证 + 排班 + 通话）
5. **新增 `packages/ai`（LLM 适配器）**、`packages/ocr`、`packages/safety`（内容安全）
6. **Supabase 迁移脚本升级到 v2 字段**
7. **微信支付订阅 + 未成年人模式合规**

详见 [`../方案v2-困境青少年AI陪伴平台.md`](../方案v2-困境青少年AI陪伴平台.md)。

---

## 🧭 设计准则

- **只为困境孩子说话**：所有文案与 UI 决策都问一句"如果是真留守儿童 / 孤儿院孩子，看到会不会有压力？"
- **无任何身份区分**：付费按钮、续费弹窗、广告永远不出现在公益儿童视野
- **数据真实性高于一切**：KPI / 月报数字 100% 来自数据库快照，不做事后修饰
- **公益账户结构性独立**：写进协议、写进代码注释，作为终身承诺
- **AI 不替代人**：启发式讲解、不给答案；陪伴不替代亲人；人工 1 小时兜底
