import type { Metadata } from "next";
import { CURRICULUM_TOPICS } from "@yueyu/shared";

export const metadata: Metadata = {
  title: "我的 · 悦语",
};

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="kid-card flex items-center gap-3 p-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-warm-500 text-2xl text-white">
          👶
        </span>
        <div className="flex-1">
          <p className="text-base font-bold text-ink-900">小语同学</p>
          <p className="text-xs text-ink-500">小学 5 年级 · 已用悦语 21 天</p>
        </div>
        <span className="rounded-full bg-leaf-100 px-2.5 py-1 text-[11px] font-semibold text-leaf-600">
          公益身份
        </span>
      </header>

      <section className="kid-card p-4">
        <h2 className="text-sm font-semibold text-ink-700">我的大学生哥哥/姐姐</h2>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-warm-50/60 p-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-warm-100 text-xl">
            🧑‍🎓
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink-900">小杨姐姐</p>
            <p className="text-[11px] text-ink-500">
              北京师范大学 · 已为你服务 3 周
            </p>
          </div>
          <button className="rounded-full bg-warm-500 px-3 py-1 text-xs font-semibold text-white">
            语音
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-2 px-1 text-sm font-semibold text-ink-700">兴趣小课全部</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {CURRICULUM_TOPICS.map((t) => (
            <div key={t.slug} className="kid-card p-3.5">
              <span className="text-2xl">{t.emoji}</span>
              <p className="mt-2 text-sm font-semibold text-ink-900">{t.title}</p>
              <p className="mt-1 text-[11px] leading-snug text-ink-500">
                {t.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="kid-card p-4">
        <h2 className="text-sm font-semibold text-ink-700">设置</h2>
        <ul className="mt-2 divide-y divide-ink-100 text-sm text-ink-700">
          <Setting label="今日学习时长上限" value="60 分钟" />
          <Setting label="夜间使用提醒" value="21:00 后提醒休息" />
          <Setting label="是否让爷爷奶奶看到日报" value="是" />
          <Setting label="申诉与反馈" value="发邮件给运营" />
        </ul>
      </section>

      <p className="px-2 pb-4 text-center text-[11px] text-ink-400">
        悦语承诺：永远不展示广告 · 永远不卖你的数据 · AI 永远不直接给答案
      </p>
    </div>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between py-3">
      <span>{label}</span>
      <span className="text-xs text-ink-400">{value}</span>
    </li>
  );
}
