"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface HomeMotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function HomeMotionReveal({
  children,
  className,
  delay = 0,
  y = 18,
}: HomeMotionRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.44,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
