import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Check } from 'lucide-react';

export default function AlertNotification({ contact, bac, delay = 0 }) {
  return (
    <motion.div
      className="bg-sp-slate rounded-2xl p-5 border border-sp-red/20"
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">{contact.emoji}</span>
          <span className="text-sp-white font-medium text-base">{contact.name}</span>
        </div>
        <motion.div
          className="flex items-center gap-1.5 text-sp-green text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.6, duration: 0.3 }}
        >
          <Check size={14} />
          <span>Sent</span>
        </motion.div>
      </div>
      <div className="bg-sp-navy/50 rounded-xl px-4 py-3">
        <p className="text-sm text-sp-gray leading-relaxed">
          <span className="text-sp-amber font-medium">BreathEasy Alert:</span>{' '}
          Your friend may need a safe ride. BAC: {bac.toFixed(2)}. Please check in.
        </p>
      </div>
    </motion.div>
  );
}
