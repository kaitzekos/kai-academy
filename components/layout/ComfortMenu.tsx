"use client"

import { useSyncExternalStore } from "react"
import { SlidersHorizontal } from "lucide-react"
import { COMFORT_KEY as KEY } from "@/lib/comfort"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Comfort settings: how the board looks and reads. Saved on this device only
 * (no account needed) and applied before the page paints by the script in layout.tsx.
 */
type Comfort = { board: "chalk" | "white"; size: "1" | "2" | "3"; spacing: boolean; calm: boolean }

const DEFAULTS: Comfort = { board: "chalk", size: "1", spacing: false, calm: false }
const listeners = new Set<() => void>()
let cache: Comfort | null = null

function read(): Comfort {
  if (cache) return cache
  try {
    cache = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }
  } catch {
    cache = DEFAULTS
  }
  return cache!
}

function write(next: Comfort) {
  cache = next
  const d = document.documentElement.dataset
  d.board = next.board
  d.size = next.size
  d.spacing = next.spacing ? "wide" : "normal"
  d.motion = next.calm ? "less" : "full"
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private browsing: the setting still applies until the tab closes.
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function ComfortMenu() {
  const comfort = useSyncExternalStore(subscribe, read, () => DEFAULTS)
  const set = (patch: Partial<Comfort>) => write({ ...comfort, ...patch })
  const keepOpen = (e: Event) => e.preventDefault()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-md border-2 border-chalk/60 px-3 text-base font-bold text-chalk hover:bg-chalk/10"
        >
          <SlidersHorizontal aria-hidden className="size-5" />
          <span className="max-sm:sr-only">Comfort</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-2">
        <DropdownMenuLabel className="text-base">Board</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={comfort.board} onValueChange={(v) => set({ board: v as Comfort["board"] })}>
          <DropdownMenuRadioItem value="chalk" onSelect={keepOpen}>Chalkboard (dark)</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="white" onSelect={keepOpen}>Whiteboard (light)</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-base">Text size</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={comfort.size} onValueChange={(v) => set({ size: v as Comfort["size"] })}>
          <DropdownMenuRadioItem value="1" onSelect={keepOpen}>Regular</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="2" onSelect={keepOpen}>Large</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="3" onSelect={keepOpen}>Largest</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={comfort.spacing} onCheckedChange={(v) => set({ spacing: v })} onSelect={keepOpen}>
          More space between letters and lines
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={comfort.calm} onCheckedChange={(v) => set({ calm: v })} onSelect={keepOpen}>
          Less movement
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
