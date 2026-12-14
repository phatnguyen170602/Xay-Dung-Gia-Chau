"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export function HouseLoader() {
  const [visible, setVisible] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(
      () => {
        setVisible(false);
      },
      shouldReduceMotion ? 200 : 1150
    );
    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm pointer-events-none"
        >
          <div className="flex flex-col items-center gap-4">
            <svg
              width="76"
              height="68"
              viewBox="0 0 76 68"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-foreground"
            >
              {/* Continuous architectural house outline */}
              <motion.path
                d="M8 34L38 8L68 34M16 28V60H60V28M31 60V42H45V60"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={
                  shouldReduceMotion
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0.4 }
                }
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0.1 : 0.85,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
              {/* Accent roofline */}
              <motion.path
                d="M24 20V12H30V15"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={
                  shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                }
                animate={{ pathLength: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0.1 : 0.4,
                  delay: shouldReduceMotion ? 0 : 0.45,
                  ease: "easeOut",
                }}
              />
            </svg>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: shouldReduceMotion ? 0 : 0.25 }}
              className="font-serif text-xs tracking-[0.28em] uppercase text-muted-foreground"
            >
              GIA CHAU
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
