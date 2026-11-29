'use client';
import { motion, useReducedMotion } from 'framer-motion';

export function Reveal({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return <motion.div initial={false} whileInView={reduced ? undefined : { y: [6, 0] }} viewport={{ once: true }} transition={{ duration: 0.5 }}>{children}</motion.div>;
}
