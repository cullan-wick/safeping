import { motion, AnimatePresence } from 'framer-motion';

export default function CountdownTimer({ value }) {
  return (
    <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.span
          key={value}
          className="font-heading text-8xl font-bold text-sp-cyan"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
