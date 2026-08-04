// Sanchari Global Motion System Variants (Apple / Porsche / Linear inspired)

export const textRevealVariant = {
  hidden: { opacity: 0, y: 20, scale: 0.98, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export const staggerContainerVariant = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

export const cardHoverVariant = {
  initial: { y: 0, scale: 1 },
  hover: {
    y: -6,
    scale: 1.015,
    transition: { duration: 0.3, ease: [0.25, 1, 0.5, 1] },
  },
};

export const buttonHoverVariant = {
  initial: { scale: 1 },
  hover: {
    scale: 1.03,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  tap: { scale: 0.97 },
};

export const iconHoverVariant = {
  initial: { scale: 1, rotate: 0 },
  hover: {
    scale: 1.08,
    rotate: 2,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

export const imageRevealVariant = {
  hidden: { opacity: 0, scale: 0.97, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};
