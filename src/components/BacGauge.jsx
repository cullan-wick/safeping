import { motion } from 'framer-motion';
import { getBacColor } from '../utils/bac';

export default function BacGauge({ value, threshold, animated = true }) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const maxBac = 0.20;
  const fillPercent = Math.min(value / maxBac, 1);
  const thresholdPercent = Math.min(threshold / maxBac, 1);
  const color = getBacColor(value);

  return (
    <div className="relative w-52 h-52 mx-auto flex items-center justify-center">
      <svg className="w-full h-full" viewBox="0 0 200 200">
        {/* Background ring */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#1E293B"
          strokeWidth="12"
        />
        {/* Threshold marker */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="2"
          strokeDasharray={`2 ${circumference - 2}`}
          strokeDashoffset={circumference * (1 - thresholdPercent) + circumference * 0.25}
          transform="rotate(-90 100 100)"
          opacity="0.3"
        />
        {/* Value ring */}
        <motion.circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{
            strokeDashoffset: circumference * (1 - fillPercent),
          }}
          transition={animated ? { duration: 1.5, ease: 'easeOut' } : { duration: 0 }}
          transform="rotate(-90 100 100)"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          className="font-heading text-5xl font-bold tabular-nums"
          style={{ color }}
          initial={animated ? { opacity: 0 } : {}}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          {value.toFixed(2)}
        </motion.span>
        <span className="text-sp-gray text-xs mt-1">BAC</span>
      </div>
    </div>
  );
}
