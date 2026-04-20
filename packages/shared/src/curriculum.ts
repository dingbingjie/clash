/**
 * 课程主题分类（用于学生端兴趣启蒙短课）
 * 设计原则：避免重复学校学科课程内容，重点是"看到外面世界"。
 */
export interface CurriculumTopic {
  slug: string;
  title: string;
  emoji: string;
  description: string;
  /** 适合的最小学段（粗略） */
  minGrade: "preschool" | "grade1" | "grade3" | "grade5" | "junior1";
}

export const CURRICULUM_TOPICS: CurriculumTopic[] = [
  {
    slug: "reading",
    title: "睡前故事 · 一千零一夜",
    emoji: "📖",
    description: "每晚 5 分钟，听一个温暖的故事",
    minGrade: "preschool",
  },
  {
    slug: "english",
    title: "英语启蒙 · 跟读 30 秒",
    emoji: "🌎",
    description: "全国大学生哥哥姐姐录制的英语短句",
    minGrade: "grade1",
  },
  {
    slug: "science",
    title: "为什么 · 自然科普",
    emoji: "🔬",
    description: "每天 1 个为什么：彩虹怎么形成、月亮为什么圆…",
    minGrade: "grade1",
  },
  {
    slug: "art",
    title: "动手做 · 手工美育",
    emoji: "🎨",
    description: "用身边材料做一件小作品，记录给爸爸妈妈看",
    minGrade: "grade1",
  },
  {
    slug: "coding",
    title: "图形编程 · Scratch 小课",
    emoji: "💡",
    description: "拖拖积木做小游戏，了解城里孩子在学什么",
    minGrade: "grade3",
  },
  {
    slug: "safety",
    title: "安全课 · 保护自己",
    emoji: "🛡️",
    description: "防溺水 / 防欺凌 / 防性侵 / 网络安全",
    minGrade: "grade1",
  },
  {
    slug: "future",
    title: "看世界 · 哥哥姐姐的大学",
    emoji: "🎓",
    description: "大学生志愿者带你云游 ta 的校园",
    minGrade: "grade3",
  },
];
