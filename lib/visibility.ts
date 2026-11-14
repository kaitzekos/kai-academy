import type { Prisma } from "@prisma/client"
import { getStaff } from "./authz"

/** What learners can see: published courses that have at least one published lesson… */
export const VISIBLE_COURSE = {
  published: true,
  lessons: { some: { published: true } },
} satisfies Prisma.CourseWhereInput

/** …and only the subjects that contain such a course, so there are no empty shelves. */
export const VISIBLE_SUBJECT = {
  courses: { some: VISIBLE_COURSE },
} satisfies Prisma.SubjectWhereInput

/** Drafts can be previewed by admins and by the teacher who wrote them. */
export async function canPreviewDraft(authorIds: (string | null)[]) {
  const staff = await getStaff()
  return !!staff && (staff.isAdmin || authorIds.includes(staff.id))
}
