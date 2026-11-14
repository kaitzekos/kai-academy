import type { Metadata } from "next"
import Link from "next/link"
import { BRAND } from "@/lib/brand"

export const metadata: Metadata = { title: "Accessibility statement" }

const DONE = [
  "Text and controls meet WCAG contrast minimums; most text reaches the stricter AAA level.",
  "Everything works with a keyboard alone, with a clearly visible yellow focus outline, and a “Skip to main content” link.",
  "Answers, scores and slide changes are announced to screen readers.",
  "Clocks in activities never end an activity, and can always be paused or turned off.",
  "Every lecture has a full written transcript, and recorded videos are captioned.",
  "Buttons and main controls are at least 44 by 44 pixels, so they are easy to tap. Small links inside a sentence meet the 24-pixel minimum.",
  "Pages reflow to a 320-pixel-wide screen and stay usable at 200% zoom.",
  "Animation is reduced when your device asks for reduced motion.",
  "Body text uses Andika, a typeface designed for beginning readers.",
  "The Comfort menu offers a light whiteboard, larger text, more space between letters and lines, and less movement.",
  "Lessons fit one screen, with one clear thing to do at a time, and nothing is timed unless you start a clock yourself.",
]

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <h1 className="max-w-[16ch] text-6xl sm:text-7xl">Accessibility statement</h1>
      <div className="paper mt-10 max-w-4xl px-6 py-8 text-lg leading-relaxed sm:px-12 sm:py-12">
        <div className="max-w-[68ch] space-y-6">
          <p>
            {BRAND.name} is for every learner, including learners with disabilities. We aim to meet the{" "}
            <strong>Web Content Accessibility Guidelines (WCAG) 2.2 at level AA</strong>. That level covers the
            European standard EN 301 549 used by the European Accessibility Act, and the WCAG 2.1 AA level used
            under the Americans with Disabilities Act (ADA) in the United States.
          </p>

          <h2 className="pt-4 text-3xl">What we do</h2>
          <ul className="list-disc space-y-2 pl-6">
            {DONE.map((d) => <li key={d}>{d}</li>)}
          </ul>

          <h2 className="pt-4 text-3xl">Conformance status</h2>
          <p>
            <strong>Partially conformant.</strong> The site was designed and built to WCAG 2.2 AA and checked with
            automated tools and keyboard testing. It has not yet had an independent audit or testing with every
            assistive technology, so some issues may remain.
          </p>

          <h2 className="pt-4 text-3xl">Known limitations</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Some older library PDFs may not be tagged for screen readers. Ask us and we will provide an accessible version.</li>
            <li>Videos embedded from other services depend on that service’s player for some controls.</li>
          </ul>

          <h2 className="pt-4 text-3xl">Tell us about a problem</h2>
          <p>
            If something on {BRAND.name} is hard to use, please <Link href="/contact">contact us</Link>. Tell us the
            page and what happened, and we will reply and fix it as soon as we can. You may also contact your
            national enforcement body if you are not satisfied with our response.
          </p>

          <p className="border-t-2 border-[#dfe3dc] pt-6 text-ink-dim">
            This statement was prepared on <time dateTime="2026-11-14">14 November 2026</time> and will be reviewed at least once a year.
          </p>
        </div>
      </div>
    </div>
  )
}
