import type { Metadata } from "next"
import { prisma } from "@/lib/db"
import { requireAdminPage } from "@/lib/authz"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { setUserRole } from "../actions"

export const metadata: Metadata = { title: "People" }
export const dynamic = "force-dynamic"

const ROLE_LABEL = { Student: "Learner", Instructor: "Teacher", Admin: "Admin" } as const

export default async function AdminUsersPage() {
  const staff = await requireAdminPage()
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { progress: true, lessons: true } } },
  })
  const applicants = users.filter((u) => u.wantsToTeach)

  return (
    <div>
      <h1 className="text-5xl sm:text-6xl">People</h1>

      <section aria-labelledby="applications-title" className="mt-8">
        <h2 id="applications-title" className="text-3xl text-chalk-pink">Asking to teach</h2>
        {applicants.length === 0 ? (
          <p className="mt-2 text-lg text-chalk-dim">Nobody is waiting.</p>
        ) : (
          <ul className="mt-3">
            {applicants.map((u) => (
              <li key={u.id} className="grid gap-x-8 gap-y-3 border-t-2 border-dashed border-chalk-line py-4 last:border-b-2 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <p className="text-xl font-bold">{u.name} <span className="font-normal text-chalk-dim">{u.email}</span></p>
                  <p className="mt-1"><span className="text-chalk-dim">Wants to teach:</span> {u.teachTopics}</p>
                  {u.teachNote && <p className="mt-1 max-w-[70ch] text-chalk-dim">“{u.teachNote}”</p>}
                  <p className="mt-1 text-chalk-dim">
                    Agreed to the lesson licence on{" "}
                    {u.licenceAgreedAt?.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" }) ?? "no date recorded"}.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <form action={setUserRole}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="role" value="Instructor" />
                    <Button type="submit">Make {u.name || "them"} a teacher</Button>
                  </form>
                  <form action={setUserRole}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="role" value="Student" />
                    <Button type="submit" variant="outline">Not now<span className="sr-only"> for {u.name || u.email}</span></Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="everyone-title" className="mt-12">
        <h2 id="everyone-title" className="text-3xl text-chalk-blue">Everyone</h2>
        <div className="paper mt-4 overflow-x-auto px-4 py-2 sm:px-8">
          <table className="w-full min-w-[44rem] text-left text-lg">
            <caption className="sr-only">Everyone with an account</caption>
            <thead>
              <tr className="border-b-2 border-[#dfe3dc] text-ink-dim">
                <th scope="col" className="py-3 pr-4">Name</th>
                <th scope="col" className="py-3 pr-4">Email</th>
                <th scope="col" className="py-3 pr-4">Stars</th>
                <th scope="col" className="py-3 pr-4">Lessons written</th>
                <th scope="col" className="py-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const self = u.id === staff.id
                return (
                  <tr key={u.id} className="border-b border-[#eef0ec] last:border-0">
                    <td className="py-3 pr-4 font-bold">{u.name || "No name"}{self && " (you)"}</td>
                    <td className="py-3 pr-4">{u.email}</td>
                    <td className="tabular py-3 pr-4">{u._count.progress}</td>
                    <td className="tabular py-3 pr-4">{u._count.lessons}</td>
                    <td className="py-3">
                      {self ? (
                        ROLE_LABEL[u.role]
                      ) : (
                        <form action={setUserRole} className="flex items-center gap-2">
                          <input type="hidden" name="id" value={u.id} />
                          <label htmlFor={`role-${u.id}`} className="sr-only">Role for {u.name || u.email}</label>
                          <NativeSelect id={`role-${u.id}`} name="role" defaultValue={u.role} className="min-h-11 w-40 border-[#9aa69f] bg-white text-ink">
                            {Object.entries(ROLE_LABEL).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                          </NativeSelect>
                          <Button type="submit" variant="ink" size="sm">Save<span className="sr-only"> role for {u.name || u.email}</span></Button>
                        </form>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
