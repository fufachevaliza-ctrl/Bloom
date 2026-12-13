import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap outline-none select-none [-webkit-tap-highlight-color:transparent] transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 ease-[var(--ease-botanical)] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/35 active:translate-y-px active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:transform-none disabled:opacity-45 disabled:shadow-none aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "rounded-[var(--radius-control)] bg-primary text-primary-foreground shadow-[0_6px_18px_rgba(41,74,53,0.14)] hover:bg-[#203e2b] hover:shadow-[0_8px_22px_rgba(41,74,53,0.17)]",
        primary:
          "rounded-[var(--radius-control)] bg-primary text-primary-foreground shadow-[0_6px_18px_rgba(41,74,53,0.14)] hover:bg-[#203e2b] hover:shadow-[0_8px_22px_rgba(41,74,53,0.17)]",
        outline:
          "rounded-[var(--radius-control)] border-border bg-[var(--surface)] text-primary shadow-[0_1px_0_rgba(255,255,255,0.8)] hover:border-sage hover:bg-secondary aria-expanded:border-sage aria-expanded:bg-secondary",
        secondary:
          "rounded-[var(--radius-control)] border-border bg-[var(--surface)] text-primary shadow-[0_1px_0_rgba(255,255,255,0.8)] hover:border-sage hover:bg-secondary aria-expanded:border-sage aria-expanded:bg-secondary",
        icon:
          "rounded-full border-border/80 bg-[var(--surface-muted)] p-0 text-primary shadow-[0_2px_8px_rgba(41,74,53,0.08)] hover:border-sage hover:bg-accent hover:text-primary",
        glass:
          "rounded-[var(--radius-control)] border-[var(--glass-border)] bg-[var(--glass)] text-primary shadow-[var(--control-shadow)] backdrop-blur-xl hover:border-white/80 hover:bg-[rgba(252,251,247,0.88)]",
        floating:
          "rounded-[var(--radius-pill)] bg-primary text-primary-foreground shadow-[var(--floating-shadow)] hover:-translate-y-0.5 hover:bg-[#203e2b] hover:shadow-[0_16px_34px_rgba(41,74,53,0.22)]",
        ghost:
          "rounded-[var(--radius-control)] text-primary hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "rounded-[var(--radius-control)] bg-destructive/10 text-destructive hover:bg-destructive/18 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "rounded-md text-primary underline-offset-4 shadow-none hover:underline active:scale-100",
      },
      size: {
        default:
          "h-11 min-h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-11 min-h-11 gap-1.5 px-3 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-11 min-h-11 gap-1.5 px-4 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 min-h-12 gap-2 px-6 text-[0.9375rem]",
        icon: "size-11 min-h-11 min-w-11 p-0",
        "icon-xs":
          "size-11 min-h-11 min-w-11 p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-11 min-h-11 min-w-11 p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12 min-h-12 min-w-12 p-0 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}) {
  const resolvedSize = variant === "icon" && size === "default" ? "icon" : size

  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={resolvedSize}
      className={cn(buttonVariants({ variant, size: resolvedSize, className }))}
      {...props}
    />
  )
}

export { Button }
