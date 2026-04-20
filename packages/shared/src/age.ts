/** 月龄到等效年龄（向下取整） */
export function ageYears(months: number): number {
  return Math.max(0, Math.floor(months / 12));
}

/** 月龄到学段（粗映射，仅用于默认值/展示，非教务权威） */
export function suggestGrade(months: number):
  | "preschool"
  | "grade1"
  | "grade2"
  | "grade3"
  | "grade4"
  | "grade5"
  | "grade6"
  | "junior1"
  | "junior2"
  | "junior3"
  | "other" {
  const y = ageYears(months);
  if (y <= 5) return "preschool";
  if (y === 6) return "grade1";
  if (y === 7) return "grade2";
  if (y === 8) return "grade3";
  if (y === 9) return "grade4";
  if (y === 10) return "grade5";
  if (y === 11) return "grade6";
  if (y === 12) return "junior1";
  if (y === 13) return "junior2";
  if (y === 14) return "junior3";
  return "other";
}
