import type { Variants } from 'framer-motion';

// Shared entrance variants for the landing page's "appear" animations — one definition so
// every section's fade/slide timing stays consistent instead of being hand-tuned per file.

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

export const fadeInLeft: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

export const fadeInRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

/** A parent variant that staggers children declaring `variants={fadeUp}` (or similar). */
export function staggerContainer(staggerChildren = 0.08, delayChildren = 0): Variants {
  return {
    hidden: {},
    visible: { transition: { staggerChildren, delayChildren } },
  };
}

/** The default "scroll into view, once" viewport gate used across the landing sections. */
export const appearOnceViewport = { once: true, amount: 0.2 } as const;
