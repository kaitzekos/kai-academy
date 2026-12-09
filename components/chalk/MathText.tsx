import { Fragment } from "react"

/**
 * Board text that draws fractions the way a teacher writes them: the top number
 * over a bar over the bottom number. "1/2 + 1/4" becomes two stacked fractions.
 * Screen readers hear "1 over 2". A full stop or comma right after a fraction stays
 * on its line, so "shows 1/2." never leaves the stop alone on the next line.
 */
export function MathText({ text }: { text: string }) {
  const parts = text.split(/(\d+\/\d+)/g)
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^(\d+)\/(\d+)$/)
        if (!m) {
          // Punctuation glued to the fraction before it was drawn with that fraction.
          const shown = i > 0 ? part.replace(/^[.,;:!?)]+/, "") : part
          return <Fragment key={i}>{shown}</Fragment>
        }
        const stop = parts[i + 1]?.match(/^[.,;:!?)]+/)?.[0]
        const fraction = (
          <span
            role="img"
            aria-label={`${m[1]} over ${m[2]}`}
            className="mx-[0.1em] inline-flex flex-col items-center align-middle text-[0.74em] leading-none"
          >
            <span aria-hidden>{m[1]}</span>
            <span aria-hidden className="my-[0.1em] h-[0.1em] w-full min-w-[0.9em] rounded-full bg-current" />
            <span aria-hidden>{m[2]}</span>
          </span>
        )
        return stop ? (
          <span key={i} className="whitespace-nowrap">
            {fraction}
            {stop}
          </span>
        ) : (
          <Fragment key={i}>{fraction}</Fragment>
        )
      })}
    </>
  )
}
