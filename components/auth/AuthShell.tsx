import { ChalkUnderline } from "@/components/chalk/marks"

/** Two-column board for sign-in and sign-up: a chalk greeting on the left, the form on the right. */
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[90rem] gap-12 px-4 pt-10 sm:px-8 lg:grid-cols-2 lg:px-16 lg:pt-16">
      <div className="flex flex-col gap-5">
        <h1 className="relative self-start text-6xl sm:text-7xl">
          {title}
          <ChalkUnderline draw className="absolute -bottom-3 left-0 h-4 w-2/3" />
        </h1>
        <p className="max-w-[36ch] text-xl text-chalk-dim">{lead}</p>
      </div>
      <div className="board-frame w-full max-w-xl p-6 sm:p-10">{children}</div>
    </div>
  )
}

export function FormError({ id, message }: { id: string; message: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" tabIndex={-1} className="rounded-md border-2 border-chalk-error px-4 py-3 font-bold text-chalk-error">
      {message}
    </p>
  )
}
