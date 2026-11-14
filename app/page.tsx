import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { prisma } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { LevelRuler } from "@/components/chalk/LevelRuler"
import { ChalkUnderline } from "@/components/chalk/marks"
import { ChoiceActivity } from "@/components/activities/ChoiceActivity"
import { LEVELS, chalkVar } from "@/lib/levels"
import { parseActivity } from "@/lib/lesson-types"
import { VISIBLE_COURSE, VISIBLE_SUBJECT } from "@/lib/visibility"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [sample, courses, subjects] = await Promise.all([
    prisma.lesson.findFirst({
      where: { slug: "adding-fractions", published: true },
      include: { course: { include: { subject: true } } },
    }),
    prisma.course.findMany({
      where: VISIBLE_COURSE,
      include: { subject: true },
      orderBy: [{ order: "asc" }],
    }),
    prisma.subject.findMany({ where: VISIBLE_SUBJECT, orderBy: { order: "asc" } }),
  ])

  const activity = sample ? parseActivity(sample.activity) : null
  const sampleHref = sample ? `/learn/${sample.course.subject.slug}/${sample.course.slug}/${sample.slug}` : "/learn"

  return (
    <>
      {/* The board fills the first screen: the promise on the left, a real activity on the
          right at full size, and the chalk ledge along the bottom holding the subjects. */}
      <section className="flex min-h-[calc(100dvh-4.75rem)] flex-col">
        <div className="mx-auto grid w-full max-w-[90rem] flex-1 gap-x-16 gap-y-7 px-4 pb-10 pt-4 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:px-16 lg:pt-8">
          {/* On small screens these children join the single column, so the sample can sit above the ruler. */}
          <div className="flex flex-col gap-7 max-lg:contents lg:justify-center">
            <h1 className="text-[clamp(2.75rem,6.6vw,5.5rem)] max-lg:order-1">
              Learn it at the board.{" "}
              <span className="relative inline-block whitespace-nowrap text-chalk-yellow">
                Do it
                <ChalkUnderline draw className="absolute -bottom-2 left-0 h-4 w-full" />
              </span>{" "}
              beside it.
            </h1>
            <p className="max-w-[36ch] text-xl leading-relaxed text-chalk-dim max-lg:order-2 sm:text-2xl">
              Free, short lessons in every subject, from Kindergarten to doctorate. The teacher explains on one side
              while you play with the idea on the other.
            </p>
            <div className="max-w-2xl max-lg:order-4">
              <LevelRuler hrefFor={(l) => `/learn?level=${l}`} label="Find lessons for your level" />
            </div>
            <div className="flex flex-wrap items-center gap-4 max-lg:order-5">
              <Button asChild size="lg">
                <Link href={sampleHref}>
                  Start a lesson <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Link href="/learn" className="min-h-11 content-center text-lg text-chalk">
                See every subject
              </Link>
            </div>
          </div>

          <div className="board-frame flex flex-col justify-center p-6 max-lg:order-3 sm:p-10 lg:[container-type:size]">
            {activity?.type === "choice" ? (
              <ChoiceActivity title="Try it now: fractions" questions={activity.questions.slice(0, 3)} />
            ) : (
              <p className="text-chalk-dim">Sample activity unavailable. Run the database seed to load sample lessons.</p>
            )}
          </div>
        </div>

        <nav aria-label="Subjects on the ledge" className="ledge">
          <ul className="mx-auto flex max-w-[90rem] flex-wrap gap-x-8 px-4 py-2 sm:px-8 lg:px-16">
            {subjects.map((s) => (
              <li key={s.id}>
                <Link href={`/learn/${s.slug}`} className="inline-flex min-h-12 items-center gap-3 text-lg font-bold text-wood-ink no-underline hover:underline">
                  <span aria-hidden className="chalk-stick" style={{ background: chalkVar(s.color) }} />
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* How a lesson is laid out, drawn as the lesson itself is drawn. */}
      <section aria-labelledby="how-title" className="mx-auto max-w-[90rem] px-4 pb-16 pt-24 sm:px-8 lg:px-16">
        <h2 id="how-title" className="max-w-[20ch] text-5xl sm:text-6xl">Every lesson has two halves, and a handout.</h2>
        <div className="mt-12 grid gap-0 border-2 border-chalk/55 sm:grid-cols-2">
          <div className="flex flex-col gap-3 p-6 sm:border-r-2 sm:border-dashed sm:border-chalk-line sm:p-10">
            <p className="font-display text-3xl text-chalk-pink">The teacher explains</p>
            <p className="max-w-[40ch] text-lg text-chalk-dim">
              A short chalk talk or video. Slide by slide, in plain words, with captions and a full transcript.
            </p>
          </div>
          <div className="flex flex-col gap-3 border-t-2 border-dashed border-chalk-line p-6 sm:border-t-0 sm:p-10">
            <p className="font-display text-3xl text-chalk-blue">You do it, right away</p>
            <p className="max-w-[40ch] text-lg text-chalk-dim">
              A game or activity about exactly that idea: tap an answer, type a sum, flip a card. Every finish earns a star.
            </p>
          </div>
          <div className="paper col-span-full m-4 flex flex-wrap items-baseline gap-x-8 gap-y-2 px-6 py-5 sm:m-6">
            <p className="font-display text-2xl font-bold">Underneath:</p>
            <p className="text-lg">Transcript · Notes you can print · Every slide · Downloads</p>
          </div>
        </div>
      </section>

      {/* The ruler, made long: what is on the board at each level today. */}
      <section aria-labelledby="levels-title" className="mx-auto max-w-[90rem] px-4 py-16 sm:px-8 lg:px-16">
        <h2 id="levels-title" className="max-w-[22ch] text-5xl sm:text-6xl">From counting to doctoral research.</h2>
        <p className="mt-4 max-w-[52ch] text-xl text-chalk-dim">
          The same board for a five-year-old and a PhD candidate. The level changes the lesson, not the respect.
        </p>
        <ol className="mt-12">
          {LEVELS.map((level) => {
            const here = courses.filter((c) => c.level === level.id)
            return (
              <li key={level.id} className="grid gap-3 border-t-2 border-dashed border-chalk-line py-6 sm:grid-cols-[12rem_1fr] sm:gap-10">
                <div>
                  <p className="font-display text-4xl font-bold">{level.short}</p>
                  <p className="text-chalk-dim">{level.long}</p>
                </div>
                {here.length ? (
                  <ul className="flex flex-wrap gap-x-10 gap-y-3 self-center">
                    {here.map((c) => (
                      <li key={c.id}>
                        <Link href={`/learn/${c.subject.slug}/${c.slug}`} className="text-2xl font-bold" style={{ color: chalkVar(c.subject.color) }}>
                          {c.title}
                        </Link>
                        <span className="ml-2 text-chalk-dim">{c.subject.name}{c.sample ? " · sample" : ""}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="self-center text-lg text-chalk-dim">Lessons coming soon.</p>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      {/* For teachers. */}
      <section aria-labelledby="teachers-title" className="mx-auto grid max-w-[90rem] gap-10 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:px-16">
        <h2 id="teachers-title" className="text-5xl sm:text-6xl">Bring it into your classroom.</h2>
        <div className="flex flex-col gap-5 text-xl leading-relaxed text-chalk-dim">
          <p>
            Put a lesson on the projector and let the class answer together. The large type and high-contrast board
            stay readable from the back row.
          </p>
          <p>
            The library holds Kai’s training modules, workbooks, books and laboratory manuals, ready to download and
            print.
          </p>
          <div>
            <Button asChild variant="outline" size="lg">
              <Link href="/library">Open the library</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Why it is free: one statement written across the board. */}
      <section aria-labelledby="free-title" className="mx-auto max-w-[90rem] px-4 py-16 sm:px-8 lg:px-16">
        <h2 id="free-title" className="max-w-[26ch] text-4xl leading-tight sm:text-6xl">
          Free for everyone, run by volunteers, and open to every teacher with a lesson to share.
        </h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-xl">
          <Link href="/about">Why Kai built this</Link>
          <Link href="/register">Teach with us</Link>
          <Link href="/support">Help keep it free</Link>
        </div>
      </section>

      {/* Close: the subjects, like chalk on the ledge. */}
      <section aria-labelledby="subjects-title" className="mx-auto max-w-[90rem] px-4 pt-16 sm:px-8 lg:px-16">
        <h2 id="subjects-title" className="text-5xl sm:text-6xl">Pick up a piece of chalk.</h2>
        <ul className="mt-10 flex flex-col">
          {subjects.map((s) => (
            <li key={s.id} className="border-t-2 border-dashed border-chalk-line last:border-b-2">
              <Link href={`/learn/${s.slug}`} className="group flex min-h-20 flex-wrap items-center gap-x-6 gap-y-1 py-4 no-underline">
                <span aria-hidden className="chalk-stick w-16" style={{ background: chalkVar(s.color) }} />
                <span className="font-display text-4xl font-bold group-hover:underline" style={{ color: chalkVar(s.color) }}>
                  {s.name}
                </span>
                <span className="text-lg text-chalk-dim">{s.description}</span>
                <ArrowRight aria-hidden className="ml-auto size-7 text-chalk-dim transition-transform duration-[var(--dur)] group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
