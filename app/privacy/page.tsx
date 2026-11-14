import type { Metadata } from "next"
import { BRAND } from "@/lib/brand"

export const metadata: Metadata = { title: "Privacy" }

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-8 lg:px-16">
      <h1 className="text-6xl sm:text-7xl">Privacy</h1>
      <div className="paper mt-10 max-w-4xl px-6 py-8 text-lg leading-relaxed sm:px-12 sm:py-12">
        <div className="max-w-[68ch] space-y-6">
          <p className="text-xl">
            The short version: you can learn here without telling us anything. We show no adverts, we do not track
            you, and we never sell or share your information.
          </p>

          <h2 className="pt-4 text-3xl">If you learn without an account</h2>
          <p>
            We keep nothing about you. Like any website, the computer that sends you these pages sees your
            device’s internet address while it answers; we do not use it to identify you. Your stars and your Comfort settings are saved only inside your own browser,
            on your own device. They never reach us, and clearing your browser’s site data removes them.
          </p>

          <h2 className="pt-4 text-3xl">If you make an account</h2>
          <p>Accounts are for people aged 13 or older. We keep only:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>your email address, so you can sign in;</li>
            <li>your password, stored scrambled (hashed) so that nobody, including us, can read it;</li>
            <li>your name, if you choose to give one;</li>
            <li>which lessons you finished, your best score and the time you spent, so we can show your progress.</li>
          </ul>
          <p>
            Signing in sets a few small cookies that keep you signed in and protect the sign-in form. They are
            needed for the site to work and are not used for tracking.
          </p>

          <h2 className="pt-4 text-3xl">If you ask to teach</h2>
          <p>
            We also keep your name, what you would like to teach, the note you wrote, and the date you agreed to share
            your lessons under the {BRAND.lessonLicence.name} licence. Your name is shown on the lessons you publish.
          </p>

          <h2 className="pt-4 text-3xl">Children</h2>
          <p>
            Children can use every lesson without an account, so we hold no information about them. If you believe a
            child under 13 has made an account, tell us and we will delete it.
          </p>

          <h2 className="pt-4 text-3xl">Videos from other services</h2>
          <p>
            Some lessons may show a video hosted by YouTube. We use YouTube’s privacy-enhanced player, which sets no
            cookies until you press play. Lessons without a video load nothing from other companies.
          </p>

          <h2 className="pt-4 text-3xl">Your rights</h2>
          <p>
            You can ask to see the information we hold about you, to correct it, or to delete your account and
            everything in it. If you live in the European Union you can also complain to your data protection
            authority; in Belgium that is the Gegevensbeschermingsautoriteit.
          </p>

          <h2 className="pt-4 text-3xl">Who is responsible</h2>
          <p>
            {BRAND.name} is run by {BRAND.creator}, in Belgium.{" "}
            {BRAND.contactEmail ? (
              <>Write to <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a> about anything on this page.</>
            ) : (
              <>A contact address for privacy requests will be published here before {BRAND.name} opens to the public.</>
            )}
          </p>

          <p className="border-t-2 border-[#dfe3dc] pt-6 text-ink-dim">
            Last updated <time dateTime="2026-11-14">14 November 2026</time>. If this page changes, the date changes too.
          </p>
        </div>
      </div>
    </div>
  )
}
