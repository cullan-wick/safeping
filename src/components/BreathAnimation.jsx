import { motion } from 'framer-motion';

export default function BreathAnimation({ progress }) {
  const signalStrength = Math.sin(progress * Math.PI * 6) * 0.5 + 0.5;

  return (
    <div className="relative flex items-center justify-center w-64 h-64 mx-auto">
      {/* Concentric pulsing rings */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border-2 border-sp-cyan"
          style={{
            width: `${80 + i * 60}px`,
            height: `${80 + i * 60}px`,
          }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.6 - i * 0.15, 0.3 - i * 0.1, 0.6 - i * 0.15],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.3,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Center circle */}
      <motion.div
        className="absolute w-20 h-20 rounded-full bg-sp-cyan/20 flex items-center justify-center"
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <motion.div
          className="w-12 h-12 rounded-full bg-sp-cyan/40"
          animate={{
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </motion.div>

      {/* Signal bars */}
      <div className="absolute bottom-4 flex items-end gap-1.5">
        {[0, 1, 2, 3].map((i) => {
          const barHeight = 8 + i * 6;
          const isActive = signalStrength > i * 0.25;
          return (
            <motion.div
              key={i}
              className="w-2 rounded-full"
              style={{ height: barHeight }}
              animate={{
                backgroundColor: isActive ? '#06B6D4' : '#1E293B',
              }}
              transition={{ duration: 0.15 }}
            />
          );
        })}
      </div>

      {/* Progress ring */}
      <svg className="absolute w-full h-full" viewBox="0 0 256 256">
        <circle
          cx="128"
          cy="128"
          r="120"
          fill="none"
          stroke="#1E293B"
          strokeWidth="4"
        />
        <motion.circle
          cx="128"
          cy="128"
          r="120"
          fill="none"
          stroke="#06B6D4"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 120}
          strokeDashoffset={2 * Math.PI * 120 * (1 - progress)}
          transform="rotate(-90 128 128)"
        />
      </svg>
    </div>
  );
}
