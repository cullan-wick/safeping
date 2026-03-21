import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export default function AlertNotification({ contact, bac, delay = 0 }) {
  return (
    <motion.div
      className="bg-sp-slate rounded-2xl p-4 border border-sp-red/20"
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{contact.emoji}</span>
          <span className="text-sp-white font-medium text-sm">{contact.name}</span>
        </div>
        <motion.div
          className="flex items-center gap-1 text-sp-green text-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.6, duration: 0.3 }}
        >
          <Check size={12} />
          <span>Sent</span>
        </motion.div>
      </div>
      <div className="bg-sp-navy/50 rounded-xl px-3 py-2">
        <p className="text-xs text-sp-gray leading-relaxed">
          <span className="text-sp-amber font-medium">SafePing Alert:</span>{' '}
          Your friend may need a safe ride. BAC: {bac.toFixed(2)}. Please check in.
        </p>
      </div>
    </motion.div>
  );
}
