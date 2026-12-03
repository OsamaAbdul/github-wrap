"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";

import { EASE } from "@/components/shared/motion";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE }}>
      <TooltipProvider delayDuration={250} skipDelayDuration={150}>
        {children}
      </TooltipProvider>
    </MotionConfig>
  );
}
