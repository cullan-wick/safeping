import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Shield, ArrowRight } from 'lucide-react';
import Layout from '../components/Layout';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.8 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const features = [
  { icon: '01', text: 'Set your personal BAC limit' },
  { icon: '02', text: 'Add friends as your safety crew' },
  { icon: '03', text: 'Auto-alert when you cross the line' },
];

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <Layout noPadding>
      <div className="relative flex flex-col min-h-dvh overflow-hidden">
        {/* Background gradient orbs */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full opacity-30 blur-[100px]"
          style={{ background: 'radial-gradient(circle, #4F8EFF 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full opacity-20 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #22D3EE 0%, transparent 70%)' }}
        />

        {/* Top section - logo + branding */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 pt-16 pb-8">
          {/* Sonar ping logo */}
          <motion.div
            className="relative mb-20"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          >
            {/* Sonar rings */}
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  inset: `-${16 + i * 18}px`,
                  border: `1px solid rgba(79, 142, 255, ${0.25 - i * 0.05})`,
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [0.8, 1.1, 0.8], opacity: [0, 0.4 - i * 0.08, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: 'easeInOut',
                }}
              />
            ))}
            {/* Core icon */}
            <div className="relative w-20 h-20 rounded-2xl bg-linear-to-br from-sp-blue to-sp-cyan flex items-center justify-center shadow-[0_0_40px_rgba(79,142,255,0.3)]">
              <Shield size={36} className="text-white" strokeWidth={1.8} />
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="font-heading text-[44px] font-700 tracking-tight text-sp-white leading-none mb-3"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7, ease: 'easeOut' }}
          >
            SafePing
          </motion.h1>

          <motion.p
            className="text-sp-gray text-base tracking-wide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
          >
            Your safety net, one breath away
          </motion.p>
        </div>

        {/* Bottom section - features + CTA */}
        <motion.div
          className="px-6 pb-10"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Feature list */}
          <div className="space-y-2.5 mb-8">
            {features.map(({ icon, text }, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="flex items-center gap-4 rounded-2xl bg-white/4 backdrop-blur-sm border border-white/6 px-5 py-3.5"
              >
                <span className="text-xs font-heading font-600 text-sp-blue tabular-nums">{icon}</span>
                <span className="text-[15px] font-500 text-sp-white">{text}</span>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.button
            variants={fadeUp}
            onClick={() => navigate('/setup/threshold')}
            className="group w-full py-4 rounded-2xl bg-sp-blue text-white font-heading font-600 text-base flex items-center justify-center gap-2 shadow-[0_4px_24px_rgba(79,142,255,0.25)] active:scale-[0.98] transition-transform"
          >
            Get Started
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </motion.button>

          <motion.p
            variants={fadeUp}
            className="text-sp-gray/40 text-[11px] mt-5 text-center tracking-wide"
          >
            Drink responsibly. SafePing is a safety tool, not a license to drink.
          </motion.p>
        </motion.div>
      </div>
    </Layout>
  );
}
