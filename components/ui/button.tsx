import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * chalk   – yellow chalk: the one primary action on a view
 * outline – a chalk-drawn outline, for secondary actions on the board
 * ghost   – text only, for quiet actions
 * ink     – a dark button for use on white paper handouts
 * danger  – destructive actions
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-bold no-underline select-none transition-[background-color,color,border-color,transform,filter] duration-[var(--dur-fast)] ease-[var(--ease-out)] active:translate-y-px disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5 shrink-0 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        chalk: "bg-chalk-yellow text-[var(--on-yellow)] hover:brightness-110 focus-visible:outline-chalk",
        outline: "border-2 border-chalk/70 text-chalk hover:border-chalk hover:bg-chalk/10",
        ghost: "text-chalk hover:bg-chalk/10",
        ink: "bg-ink text-paper hover:bg-[#2c3d35] focus-visible:outline-ink-link",
        danger: "border-2 border-chalk-error text-chalk-error hover:bg-chalk-error hover:text-slate-deep",
      },
      size: {
        default: "min-h-11 px-5 py-2 text-base",
        sm: "min-h-11 px-3 py-1.5 text-sm",
        lg: "min-h-14 px-8 py-3 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "chalk",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
