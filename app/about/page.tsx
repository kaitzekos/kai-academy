import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { BRAND } from "@/lib/brand"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "About" }

/** Official UN icons, used unaltered and for information only. See docs/un-sdg-permission-request.md. */
const GOALS = [
  { n: 4, file: "E_WEB_04.png", name: "Quality Education", how: "Every lesson is free, for learners from Kindergarten to doctorate." },
  { n: 10, file: "E_WEB_10.png", name: "Reduced Inequalities", how: "No fees, no account needed, and built to work for learners with disabilities and on slow connections." },
  { n: 17, file: "E_WEB_17.png", name: "Partnerships for the Goals", how: "Volunteer teachers anywhere can share lessons, and the code is open for anyone to build on." },
]

const split = "grid gap-10 border-t-2 border-dashed border-chalk-line pt-12 lg:grid-cols-[1fr_1.1fr]"
const prose = "flex max-w-[60ch] flex-col gap-6 text-xl leading-relaxed text-chalk-dim"
const story = "flex max-w-[60ch] flex-col gap-6 text-xl leading-relaxed text-chalk"

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <h1 className="text-6xl sm:text-8xl">Why a board?</h1>
        <div className={prose}>
          <p>
            Every learner, from a Grade 1 pupil to a doctoral candidate, has sat in front of a board while a teacher
            explained something. {BRAND.name} keeps that board, and adds the part that was always missing: the chance
            to try the idea yourself, right then, beside the explanation.
          </p>
          <p>
            Each lesson is short. On one side the teacher explains. On the other side you play an activity about
            exactly that idea. Underneath are the transcript, notes you can print, every slide, and downloads.
          </p>
        </div>
      </div>

      <section aria-labelledby="kai-title" className={`mt-24 ${split}`}>
        <h2 id="kai-title" className="text-5xl text-chalk-pink">Learn with me</h2>
        <div className={story}>
          <p>I’m Kai. I’m Filipino, I hold a teaching licence, and I live in Vlaams-Brabant, Belgium.</p>
          <p>
            I started in Mechanical Engineering at MSU-IIT. During the pandemic my grades collapsed and I was kicked
            out of the programme. I went on to study civil engineering and then special education, and the degree I
            finished is a BSEd in Mathematics.
          </p>
          <p>
            I know what it feels like when school stops working for you. So I teach the topics I love in short
            lessons where you try the idea straight away, and I keep them free for everyone. Learn with me.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg"><Link href="/learn">Start learning</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/register">Teach with us</Link></Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="open-title" className={`mt-24 ${split}`}>
        <h2 id="open-title" className="text-5xl text-chalk-blue">Free and open</h2>
        <div className={prose}>
          <p>
            {BRAND.name} is run by volunteers and is not for profit. Learning here costs nothing and needs no account.
          </p>
          <p>
            Lessons are shared under the{" "}
            <a href={BRAND.lessonLicence.url}>{BRAND.lessonLicence.name} licence</a>: use them, adapt them and pass them
            on for free, with credit, but not for sale. The code that runs this site is open source under{" "}
            <a href={BRAND.codeLicence.url}>{BRAND.codeLicence.name}</a>, and you can <a href={BRAND.sourceUrl}>read it here</a>.
            Books in the library keep their own copyright.
          </p>
          <p>
            Teachers who want to share lessons can <Link href="/register">ask to teach</Link>. Kai reviews every lesson
            before it goes live, and it carries its teacher’s name.
          </p>
        </div>
      </section>

      <section id="goals" aria-labelledby="goals-title" className={`mt-24 ${split}`}>
        <h2 id="goals-title" className="text-5xl text-chalk-green">The goals we work toward</h2>
        <div className="max-w-[60ch]">
          <p className="text-xl leading-relaxed text-chalk-dim">
            Our work lines up with three of the United Nations Sustainable Development Goals.
          </p>
          <ul className="mt-8 flex flex-col gap-6">
            {GOALS.map((g) => (
              <li key={g.n} className="flex items-center gap-5">
                <Image
                  src={`/sdg/${g.file}`}
                  alt={`Sustainable Development Goal ${g.n}: ${g.name}`}
                  width={128}
                  height={128}
                  className="size-28 shrink-0 sm:size-32"
                />
                <p className="text-lg text-chalk-dim">
                  <strong className="block text-xl text-chalk">Goal {g.n}: {g.name}</strong>
                  {g.how}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-chalk-dim">
            The content of this publication has not been approved by the United Nations and does not reflect the views
            of the United Nations or its officials or Member States. Read about the goals at{" "}
            <a href="https://www.un.org/sustainabledevelopment/">un.org/sustainabledevelopment</a>.
          </p>
        </div>
      </section>
    </div>
  )
}
