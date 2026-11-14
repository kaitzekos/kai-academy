export const LEVELS = [
  { id: "Early", short: "K–3", long: "Kindergarten to Grade 3" },
  { id: "Upper", short: "4–6", long: "Grades 4 to 6" },
  { id: "Junior", short: "7–10", long: "Grades 7 to 10" },
  { id: "Senior", short: "11–12", long: "Grades 11 to 12" },
  { id: "College", short: "College", long: "College and university" },
  { id: "Graduate", short: "Graduate", long: "Master’s and doctoral" },
] as const

export type LevelId = (typeof LEVELS)[number]["id"]

export function isLevel(value: unknown): value is LevelId {
  return LEVELS.some((l) => l.id === value)
}

export function levelInfo(id: string) {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]
}

/** Chalk colours a subject can be coded with. Yellow is reserved for "the active thing". */
export const SUBJECT_COLORS = ["pink", "blue", "green", "orange"] as const
export type SubjectColor = (typeof SUBJECT_COLORS)[number]

export function chalkVar(color: string) {
  return SUBJECT_COLORS.includes(color as SubjectColor)
    ? `var(--chalk-${color})`
    : "var(--chalk-blue)"
}
