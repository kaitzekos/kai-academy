import type { Metadata } from "next"
import { BRAND } from "@/lib/brand"
import { ContactForm } from "./ContactForm"

export const metadata: Metadata = { title: "Contact" }

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-[90rem] gap-12 px-4 pt-8 sm:px-8 lg:grid-cols-2 lg:px-16">
      <div className="flex flex-col gap-6">
        <h1 className="text-6xl sm:text-8xl">Say hello</h1>
        <p className="max-w-[40ch] text-xl text-chalk-dim">
          Questions about a lesson, ideas for a subject, or something that didn’t work for you? Kai would like to hear it.
        </p>
        <p className="text-lg">
          {BRAND.name} is made by <strong>{BRAND.creator}</strong>, a {BRAND.creatorRole}.
        </p>
      </div>
      <div className="board-frame w-full max-w-xl p-6 sm:p-10">
        {BRAND.contactEmail ? (
          <ContactForm email={BRAND.contactEmail} />
        ) : (
          <p className="text-xl text-chalk-dim">The contact inbox isn’t set up yet. Please check back soon.</p>
        )}
      </div>
    </div>
  )
}
