import type { Metadata } from "next"
import Link from "next/link"
import { BRAND } from "@/lib/brand"

export const metadata: Metadata = { title: "Support" }

/** Deliberately free of any United Nations branding: the UN does not allow it beside fundraising. */
export default function SupportPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <h1 className="text-6xl sm:text-8xl">Keep it free</h1>
        <div className="flex max-w-[60ch] flex-col gap-6 text-xl leading-relaxed text-chalk-dim">
          <p className="text-chalk">
            {BRAND.name} is free for everyone and run by volunteers. If you’d like to help keep it free, you’re
            welcome to contribute.
          </p>
          <p>
            Giving money is not open yet. When it is, this page will say how to give and show where every
            contribution goes. Nobody will ever need to pay to learn here.
          </p>
        </div>
      </div>

      <section aria-labelledby="help-title" className="mt-24 grid gap-10 border-t-2 border-dashed border-chalk-line pt-12 lg:grid-cols-[1fr_1.1fr]">
        <h2 id="help-title" className="text-5xl text-chalk-pink">Ways to help today</h2>
        <ul className="max-w-[60ch] text-xl leading-relaxed">
          <li className="border-b-2 border-dashed border-chalk-line py-5">
            <Link href="/register" className="font-bold">Teach a lesson</Link>
            <span className="block text-chalk-dim">Share what you know as a volunteer teacher.</span>
          </li>
          <li className="border-b-2 border-dashed border-chalk-line py-5">
            <Link href="/learn" className="font-bold">Show a lesson to someone</Link>
            <span className="block text-chalk-dim">A learner or a teacher who could use it.</span>
          </li>
          <li className="border-b-2 border-dashed border-chalk-line py-5">
            <Link href="/contact" className="font-bold">Tell us what didn’t work</Link>
            <span className="block text-chalk-dim">Every report makes the next lesson better.</span>
          </li>
          <li className="py-5">
            <a href={BRAND.sourceUrl} className="font-bold">Improve the code</a>
            <span className="block text-chalk-dim">The site is open source under {BRAND.codeLicence.name}.</span>
          </li>
        </ul>
      </section>
    </div>
  )
}
