import { useSyncExternalStore } from "react"

/**
 * Stars for learners without an account. They live only in this browser's
 * localStorage: nothing is sent to the server, so no account or consent is needed.
 */
export type LocalStar = { score: number; total: number; title: string; href: string; at: string }
type Stars = Record<string, LocalStar>

const KEY = "stars"
const EMPTY: Stars = {}
const listeners = new Set<() => void>()
let cache: Stars | null = null

function read(): Stars {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "{}") as Stars
  } catch {
    cache = EMPTY
  }
  return cache
}

/** Keeps the best score for each lesson. */
export function saveLocalStar(lessonId: string, star: LocalStar) {
  const stars = read()
  const best = stars[lessonId]
  cache = { ...stars, [lessonId]: best && best.score > star.score ? { ...star, score: best.score } : star }
  try {
    localStorage.setItem(KEY, JSON.stringify(cache))
  } catch {
    // Storage blocked or full: the star still shows until the tab closes.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useLocalStars(): Stars {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}
