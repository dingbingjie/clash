import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "打卡 · 悦语",
};

const today = new Date();
const cells = Array.from({ length: 28 }, (_, i) => {
  const d = new Date(today);
  d.setDate(today.getDate() - (27 - i));
  return {
    label: d.getDate(),
    done: i < 18 && i !== 6 && i !== 13,
    isToday: i === 27,
  };
});

const stats = [
  { label: "已坚持", value: "17 天", emoji: "🔥" },
  { label: "本月最长", value: "9 天", emoji: "✨" },
  { label: "已解锁", value: "3 节", emoji: "🎁" },
];

export default function StreakPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="px-1 pt-2">
        <h1 className="text-xl font-bold text-ink-900">✨ 我的打卡</h1>
        <p className="mt-1 text-xs text-ink-500">
          完成「拍题 / 听故事 / 大学生通话」任意一项就算今天打卡。
        </p>
      </header>

      <div className="kid-card grid grid-cols-3 gap-3 p-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-xl">{s.emoji}</div>
            <div className="mt-0.5 text-base font-bold text-ink-900">{s.value}</div>
            <div className="text-[11px] text-ink-500">{s.label}</div>
          </div>
        ))}
      </div>

      <section className="kid-card p-4">
        <h2 className="text-sm font-semibold text-ink-700">最近 28 天</h2>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {cells.map((c, i) => (
            <div
              key={i}
              className={
                "flex aspect-square flex-col items-center justify-center rounded-xl text-[11px] font-medium " +
                (c.done
                  ? "bg-leaf-100 text-leaf-600"
                  : c.isToday
                  ? "border-2 border-brand-500 bg-white text-brand-700"
                  : "bg-ink-50 text-ink-300")
              }
            >
              {c.done ? "✓" : c.label}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-400">
          已完成的天数显示绿色对勾；今天用蓝色框标出。
        </p>
      </section>

      <section className="kid-card p-4">
        <h2 className="text-sm font-semibold text-ink-700">打卡奖励</h2>
        <ul className="mt-3 space-y-2.5 text-sm">
          <Reward done emoji="🌱" label="坚持 7 天 → 解锁睡前故事《一千零一夜》" />
          <Reward done emoji="🌳" label="坚持 14 天 → 解锁哥哥姐姐云游大学校园" />
          <Reward emoji="🎁" label="坚持 30 天 → 收到一张你专属的鼓励明信片" />
        </ul>
      </section>
    </div>
  );
}

function Reward({
  emoji,
  label,
  done,
}: {
  emoji: string;
  label: string;
  done?: boolean;
}) {
  return (
    <li
      className={
        "flex items-center gap-3 rounded-xl border p-3 " +
        (done ? "border-leaf-100 bg-leaf-50/60" : "border-ink-100 bg-ink-50/40")
      }
    >
      <span className="text-xl">{emoji}</span>
      <span className={"flex-1 text-sm " + (done ? "text-leaf-600" : "text-ink-600")}>
        {label}
      </span>
      {done && <span className="text-xs font-semibold text-leaf-600">✓ 已得到</span>}
    </li>
  );
}
