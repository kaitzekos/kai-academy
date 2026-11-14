import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChalkCross } from "@/components/chalk/marks"

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[90rem] flex-col items-start gap-6 px-4 pt-12 sm:px-8 lg:px-16">
      <ChalkCross draw className="size-20" />
      <h1 className="text-6xl sm:text-8xl">This page was erased.</h1>
      <p className="max-w-[44ch] text-xl text-chalk-dim">
        The address may be mistyped, or the lesson may have moved. Try the subjects list instead.
      </p>
      <div className="flex flex-wrap gap-4">
        <Button asChild size="lg"><Link href="/learn">See every subject</Link></Button>
        <Button asChild size="lg" variant="outline"><Link href="/">Go home</Link></Button>
      </div>
    </div>
  )
}
