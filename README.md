# 悦语 Yueyu · 困境青少年 AI 学习陪伴平台

> **为远离父母的孩子做的 AI 学习陪伴 + 大学生 1v1 远程结对平台** ——
> 困境儿童终身免费，留守儿童父母月付 ¥99，每多 1 个付费家庭就多帮 1 个孤儿院孩子。

社会企业 · 罗宾汉模型 · 公益账户结构性独立 · 第三方审计。

## 配套文档（工作区根目录）

- [`方案v2-困境青少年AI陪伴平台.md`](./方案v2-困境青少年AI陪伴平台.md) —— **总架构方案**（15 页，给基金会 / 投资人 / 律师 / 合作高校）
- [`公益运营手册.md`](./公益运营手册.md) —— 罗宾汉模型运营细则
- [`BP-路演大纲.md`](./BP-路演大纲.md) —— 融资 / 路演物料
- [`PRD-智能教育通用平台.md`](./PRD-智能教育通用平台.md)
- [`MVP-产品说明书.md`](./MVP-产品说明书.md)
- [`互联网+大赛-作战方案.md`](./互联网+大赛-作战方案.md)

---

## 目录结构（pnpm workspace + Turborepo monorepo）

```
yueyu/
├── apps/
│   ├── web/          # @yueyu/web      公开官网 + 公益身份申请 + 透明月报 + 运营后台（:3000）
│   └── student/      # @yueyu/student  学生端（移动 Web 优先：拍题 / 打卡 / 兴趣课，:3001）
├── packages/
│   ├── shared/       # @yueyu/shared   共享类型 / 常量 / 课程分类
│   ├── ai/           # @yueyu/ai       LLM 启发式辅导适配器（Mock / DeepSeek / 通义千问）
│   ├── ocr/          # @yueyu/ocr      OCR 适配器（Mock / 腾讯 / 百度）
│   └── safety/       # @yueyu/safety   内容安全（Mock / 阿里 / 腾讯，双过滤）
├── package.json      # 根 workspace 声明 + Turbo 命令
├── pnpm-workspace.yaml
└── turbo.json
```

---

## 快速上手

### 前置

- Node.js ≥ 20.10.0
- pnpm ≥ 9.0.0（推荐安装 [corepack](https://github.com/nodejs/corepack)）

### 安装

```bash
pnpm install
```

### 启动开发服务器

```bash
# 全部端同时启动
pnpm dev

# 或按需单独启动
pnpm dev:web       # 公开站 + 运营后台 → http://localhost:3000
pnpm dev:student   # 学生端（手机浏览器访问） → http://localhost:3001
```

### 构建与质量检查

```bash
pnpm typecheck     # 全仓 TypeScript 严格模式
pnpm lint          # Next.js ESLint
pnpm build         # 全仓生产构建（turbo 缓存）
```

---

## 关键入口

### 公开官网（apps/web）

| 路径 | 说明 |
| --- | --- |
| `/` | 首页 + 实时 KPI + 罗宾汉资金流图 |
| `/apply` | 公益身份三通道申请 |
| `/transparency` | 透明月报列表 + 第三方审计 |
| `/business` | 7 类机构合作方案（福利院 / 寄宿学校 / 特教 / 民政 / 基金会 / CSR / 高校志愿者） |
| `/ethics` | 8 条新铁律 + Q&A |
| `/admin` | 运营后台（5 模块 + 5 角色 RBAC + 审计） |

默认演示账号：`admin / yueyu2026`（Mock 模式下）
评委推荐码：`DEMO-CODE`

### 学生端（apps/student）

| 路径 | 说明 |
| --- | --- |
| `/` | 今日任务 / 兴趣课入口 / 大学生消息 |
| `/capture` | **核心：** 拍照问 AI（启发式讲解，不给答案） |
| `/streak` | 打卡日历 + 奖励解锁 |
| `/profile` | 个人档案 / 兴趣课全部 / 安全设置 |
| `/api/explain` | 后端：OCR → 内容安全 → AI → 内容安全（全链路） |

默认 Mock 模式（未配置 provider 时自动启用），提交任何题目都能看到启发式 3 步骤。

---

## 适配器环境变量

> 全部选填。未配置时自动 fallback 到 `mock`，保证开发体验。

```bash
# LLM · 辅导引擎
YUEYU_AI_PROVIDER=mock            # mock | deepseek | qianwen
DEEPSEEK_API_KEY=...              # provider=deepseek 时需要
DEEPSEEK_MODEL=deepseek-chat
DASHSCOPE_API_KEY=...             # provider=qianwen 时需要（阿里云百炼）
QIANWEN_MODEL=qwen-plus

# OCR · 题目识别
YUEYU_OCR_PROVIDER=mock           # mock | tencent | baidu
TENCENT_SECRET_ID=...
TENCENT_SECRET_KEY=...
BAIDU_OCR_API_KEY=...
BAIDU_OCR_SECRET_KEY=...

# 内容安全（国家强制要求，生产必须启用真实 provider）
YUEYU_SAFETY_PROVIDER=mock        # mock | aliyun | tencent
ALIYUN_GREEN_ACCESS_KEY_ID=...
ALIYUN_GREEN_ACCESS_KEY_SECRET=...
```

---

## 数据库（apps/web/supabase/migrations）

| 文件 | 内容 |
| --- | --- |
| `0001_init.sql` | v1 基础表（公益申请 / 推荐码 / KPI / 月报 / B 端 / 审计） |
| `0002_v2_education.sql` | **v2 新增**：儿童档案 / 学习会话 / 大学生结对 / 通话记录 / 风险预警 / 敏感信息访问审计 / 订阅 |

无 Supabase 凭据时自动走 Mock 模式（`apps/web/src/lib/data/store.ts`），本地开发零配置。

---

## 合规红线（请务必在上线前完成）

参见 [`方案v2-困境青少年AI陪伴平台.md`](./方案v2-困境青少年AI陪伴平台.md) §6：

- [ ] ICP 备案
- [ ] 算法备案（网信办）
- [ ] **生成式 AI 服务备案**（未成年人产品强制，约 60-90 天）
- [ ] 未成年人模式自评 + 公示
- [ ] 互联网教育合规律师专项咨询（起草 8 份协议）
- [ ] 与基金会签 MOU（推荐：中国儿基会 / 春蕾计划 / 爱佑）

---

## 下一轮（Round 3）开发计划

1. **apps/parent** 家长端（微信 H5 + 小程序）：订阅 + 每日日报 + 留言
2. **apps/volunteer** 大学生志愿者端：实名认证 + 排班 + 通话
3. 接真实 LLM（DeepSeek / 通义）+ 真实 OCR（腾讯）+ 真实内容安全（阿里）
4. 微信支付订阅（公益身份「幽灵订阅」实现）
5. 机构 / 儿童主任工作台（B 端 SaaS）
6. 等保 2.0 二级合规
