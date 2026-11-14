// Re-export Prisma types for use in client components
// These are type-only imports to avoid bundling Prisma client in the browser

export type {
  User,
  Subject,
  Course,
  Lesson,
  LessonProgress,

  ContentItem,
} from "@prisma/client"

export type UserRole = "Student" | "Instructor" | "Admin"
export type ContentType = "TrainingModule" | "Book" | "Workbook" | "LabManual"
export type PublicationType = "Local" | "National" | "International"

// Export enum values as const objects for runtime use
export const UserRole = {
  Student: "Student",
  Instructor: "Instructor",
  Admin: "Admin",
} as const

export const ContentType = {
  TrainingModule: "TrainingModule",
  Book: "Book",
  Workbook: "Workbook",
  LabManual: "LabManual",
} as const

export const PublicationType = {
  Local: "Local",
  National: "National",
  International: "International",
} as const

