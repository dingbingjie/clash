import Link from "next/link";
import { CURRICULUM_TOPICS } from "@yueyu/shared";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 6) return "夜深了，早点睡哦";
  if (h < 11) return "早上好呀";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  return "晚上好";
};

export default function StudentHome() {
  const topics = CURRICULUM_TOPICS.slice(0, 4);
  return (
    <div className="flex flex-col gap-5">
      <header className="px-1 pt-2">
        <p className="text-sm text-ink-500">{greeting()}，</p>
        <h1 className="mt-0.5 text-2xl font-bold text-ink-900">小语同学 ✨</h1>
        <p className="mt-1 text-xs text-ink-400">
          今天还没打卡 · 完成一项就能解锁兴趣课
        </p>
      </header>

      <Link
        href="/capture"
        className="kid-card flex items-center gap-4 p-5 active:scale-[0.99]"
      >
        <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-2xl text-white shadow-lg">
          📷
        </span>
        <div className="flex-1">
          <p className="text-base font-semibold text-ink-900">拍一道题问问 AI</p>
          <p className="mt-0.5 text-xs text-ink-500">
            它不会直接告诉你答案，会一步一步陪你想
          </p>
        </div>
        <span className="text-ink-300">›</span>
      </Link>

      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-ink-700">今天的小任务</h2>
          <span className="text-[11px] text-ink-400">完成 0 / 3</span>
        </div>
        <ul className="grid gap-2.5">
          <TaskRow icon="✏️" title="完成 1 道作业 AI 讲解" hint="任意学科都行" />
          <TaskRow icon="📚" title="听今天的睡前小故事" hint="3 分钟" />
          <TaskRow icon="📞" title="和大学生哥哥/姐姐打个招呼" hint="发条语音" />
        </ul>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-ink-700">兴趣小课</h2>
          <Link href="/profile" className="text-[11px] text-brand-700">
            全部 ›
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {topics.map((t) => (
            <div key={t.slug} className="kid-card p-3.5">
              <span className="text-2xl">{t.emoji}</span>
              <p className="mt-2 text-sm font-semibold text-ink-900">{t.title}</p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-500">
                {t.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="kid-card flex items-center gap-3 bg-gradient-to-br from-warm-50 to-white p-4">
        <span className="text-2xl">🤝</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink-900">
            「小杨姐姐」周日 19:00 想和你聊聊
          </p>
          <p className="mt-0.5 text-[11px] text-ink-500">
            北京师范大学 · 已为你服务 3 周
          </p>
        </div>
        <button className="rounded-full bg-warm-500 px-3 py-1.5 text-xs font-semibold text-white">
          回复
        </button>
      </section>
    </div>
  );
}

function TaskRow({
  icon,
  title,
  hint,
}: {
  icon: string;
  title: string;
  hint: string;
}) {
  return (
    <li className="kid-card flex items-center gap-3 p-3.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-base">
        {icon}
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-ink-900">{title}</p>
        <p className="text-[11px] text-ink-400">{hint}</p>
      </div>
      <span className="h-5 w-5 rounded-full border-2 border-ink-200" aria-hidden />
    </li>
  );
}
