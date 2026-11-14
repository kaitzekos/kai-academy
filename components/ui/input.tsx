import * as React from "react"

import { cn } from "@/lib/utils"

const fieldClass =
  "w-full min-h-12 rounded-md border-2 border-chalk-line bg-slate-deep px-4 py-2.5 text-base text-chalk placeholder:text-chalk-dim/80 transition-colors duration-[var(--dur-fast)] hover:border-chalk-dim focus-visible:border-chalk-yellow focus-visible:outline-offset-2 aria-[invalid=true]:border-chalk-error disabled:cursor-not-allowed disabled:opacity-55 file:mr-4 file:rounded file:border-0 file:bg-chalk/15 file:px-3 file:py-1.5 file:font-bold file:text-chalk"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldClass, className)} {...props} />
}

export { Input, fieldClass }
