import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const FadeInUp = ({ children, delay = 0, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  // Cap stagger delay so fast scrolling never leaves cards stuck invisible
  const safeDelay = Math.min(delay, 0.16);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: safeDelay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
