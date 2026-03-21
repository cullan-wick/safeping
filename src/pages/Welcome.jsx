import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import Layout from '../components/Layout';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[100dvh] px-5 -my-6">
        {/* Logo */}
        <motion.div
          className="relative mb-8"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-sp-blue to-sp-cyan flex items-center justify-center">
            <Shield size={48} className="text-white" />
          </div>
          {/* Ping rings */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-3xl border-2 border-sp-cyan"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.5 + i * 0.3, opacity: 0 }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.5,
                ease: 'easeOut',
              }}
            />
          ))}
        </motion.div>

        {/* Title */}
        <motion.h1
          className="font-heading text-5xl font-bold text-sp-white mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          SafePing
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="text-sp-gray text-center text-lg mb-12 max-w-xs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          Your safety net, one breath away
        </motion.p>

        {/* Features */}
        <motion.div
          className="w-full space-y-3 mb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          {[
            { emoji: '🎯', text: 'Set your personal BAC limit' },
            { emoji: '👥', text: 'Add friends as your safety crew' },
            { emoji: '🛡️', text: 'Auto-alert when you cross the line' },
          ].map(({ emoji, text }, i) => (
            <div key={i} className="flex items-center gap-3 bg-sp-slate/50 rounded-xl px-4 py-3">
              <span className="text-xl">{emoji}</span>
              <span className="text-sm text-sp-white">{text}</span>
            </div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.button
          onClick={() => navigate('/setup/threshold')}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-sp-blue to-sp-cyan text-white font-heading font-semibold text-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          whileTap={{ scale: 0.98 }}
        >
          Get Started
        </motion.button>

        <motion.p
          className="text-sp-gray/50 text-xs mt-4 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
        >
          Drink responsibly. SafePing is a safety tool, not a license to drink.
        </motion.p>
      </div>
    </Layout>
  );
}
