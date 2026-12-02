import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

// ELYSIUM design system — portage de 3d-experience-studio
// (src/components/site/Button.tsx) : mêmes classes de base, mêmes variantes
// (gold, frame, outline, ghost, discord) et mêmes tailles. Les variantes
// propres au site (default, primary, secondary, destructive, danger, link et
// les tailles default / xs / icon) sont exprimées dans le même vocabulaire.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none font-display uppercase tracking-[0.2em] transition-all duration-200 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        gold: "clip-blade-sm bg-gold text-primary-foreground font-bold hover:-translate-y-0.5 hover:shadow-[0_0_26px_oklch(0.845_0.098_96/0.5)]",
        frame:
          "clip-blade-sm border border-primary/50 bg-background/40 text-foreground backdrop-blur-md hover:border-primary hover:bg-primary/10 hover:text-primary",
        outline:
          "clip-blade-sm border border-border text-muted-foreground hover:border-primary/60 hover:text-primary hover:bg-primary/5",
        ghost: "text-muted-foreground hover:text-primary hover:bg-primary/5",
        discord:
          "clip-blade-sm border border-discord/50 bg-discord/15 text-foreground hover:bg-discord/25 hover:border-discord",
        // Alias historiques du site : même rendu que la variante de référence.
        default:
          "clip-blade-sm bg-gold text-primary-foreground font-bold hover:-translate-y-0.5 hover:shadow-[0_0_26px_oklch(0.845_0.098_96/0.5)]",
        primary:
          "clip-blade-sm bg-gold text-primary-foreground font-bold hover:-translate-y-0.5 hover:shadow-[0_0_26px_oklch(0.845_0.098_96/0.5)]",
        secondary:
          "clip-blade-sm border border-border bg-primary/5 text-foreground hover:bg-primary/10 hover:border-primary/50",
        destructive:
          "clip-blade-sm border border-destructive/50 bg-destructive/15 font-bold text-destructive-foreground hover:bg-destructive/25 hover:border-destructive",
        danger:
          "clip-blade-sm border border-destructive/50 bg-destructive/15 font-bold text-destructive-foreground hover:bg-destructive/25 hover:border-destructive",
        link: "text-primary underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "px-4 py-2 text-[0.68rem]",
        md: "px-6 py-3 text-xs",
        lg: "px-8 py-4 text-xs font-bold",
        xl: "px-9 py-4 text-sm font-bold",
        default: "px-6 py-3 text-xs",
        xs: "px-2.5 py-1 text-xs",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "gold",
      size: "md",
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = "Button";

export { Button, buttonVariants };
