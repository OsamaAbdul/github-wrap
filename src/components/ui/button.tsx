"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { motion, useReducedMotion } from "framer-motion";

import { SPRING } from "@/components/shared/motion";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const MotionSlot = motion.create(Slot);

const variantClasses: Record<Variant, string> = {
  primary:
    "shine font-extrabold hover:brightness-110 active:brightness-95",
  secondary:
    "glass text-foreground font-bold hover:bg-surface-3/70 hover:border-white/25",
  outline:
    "border border-white/20 bg-transparent text-foreground font-bold hover:bg-white/5 hover:border-white/40",
  ghost: "bg-transparent text-muted font-bold hover:bg-white/5 hover:text-foreground",
  danger:
    "border border-white/30 bg-white/10 text-foreground font-bold hover:bg-white/20",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-9 px-4 text-xs rounded-full gap-1.5",
  md: "h-11 px-6 text-sm rounded-full gap-2",
  lg: "h-12 px-8 text-base rounded-full gap-2.5",
  icon: "h-10 w-10 rounded-full",
};

export interface ButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
  > {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const reduceMotion = useReducedMotion();
    const isDisabled = Boolean(disabled || loading);
    const interactive = !isDisabled && !reduceMotion;

    const motionProps = interactive
      ? {
          whileHover: { scale: 1.025, y: -1 },
          whileTap: { scale: 0.96, y: 0 },
          transition: SPRING,
        }
      : {};

    const classes = cn(
      "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-200 select-none",
      "disabled:pointer-events-none disabled:opacity-50",
      variantClasses[variant],
      sizeClasses[size],
      className,
    );

    if (asChild) {
      return (
        <MotionSlot ref={ref} className={classes} {...motionProps} {...props}>
          {children}
        </MotionSlot>
      );
    }

    return (
      <motion.button
        ref={ref}
        className={classes}
        disabled={isDisabled}
        {...motionProps}
        {...props}
      >
        {loading ? (
          <>
            <span
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
            <span>{children}</span>
          </>
        ) : (
          children
        )}
      </motion.button>
    );
  },
);
Button.displayName = "Button";
