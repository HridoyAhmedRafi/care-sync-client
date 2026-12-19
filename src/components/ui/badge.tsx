import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-primary/15 bg-primary/10 text-primary-strong dark:bg-primary/15 dark:text-primary",
        secondary:
          "border-border/70 bg-secondary text-secondary-foreground",
        destructive:
          "border-destructive/20 bg-destructive/10 text-destructive dark:bg-destructive/20",
        outline:
          "border-border bg-transparent text-foreground [a]:hover:bg-muted",
        success:
          "border-success/25 bg-success/12 text-[color-mix(in_oklch,var(--success),black_20%)] dark:text-success",
        warning:
          "border-warning/35 bg-warning/15 text-[color-mix(in_oklch,var(--warning),black_35%)] dark:text-warning",
        info:
          "border-info/25 bg-info/12 text-[color-mix(in_oklch,var(--info),black_18%)] dark:text-info",
        brand:
          "border-transparent bg-gradient-to-r from-brand-teal to-primary-strong text-white shadow-xs dark:text-brand-deep",
        ghost:
          "border-transparent hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "border-transparent text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
