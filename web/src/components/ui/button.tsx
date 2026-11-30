import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-transparent bg-clip-padding px-4 text-sm font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:ring-offset-2 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-action text-brand hover:bg-[#00d952] active:bg-[#00c74d]",
        dark: "bg-brand text-white hover:bg-[#10452a]",
        outline: "border-border bg-white text-brand hover:bg-muted",
        secondary: "bg-muted text-brand hover:bg-accent",
        ghost: "text-brand hover:bg-muted",
        destructive: "bg-negative-surface text-negative hover:bg-[#ffe3dc]",
        link: "min-h-11 px-0 text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11",
        sm: "min-h-11 rounded-lg px-3 text-sm",
        lg: "min-h-12 rounded-full px-6 text-base",
        icon: "size-11 min-w-11 px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & { loading?: boolean }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
