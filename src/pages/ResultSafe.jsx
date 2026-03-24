import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Check, Home, RotateCcw } from 'lucide-react';
import Layout from '../components/Layout';
import BacGauge from '../components/BacGauge';

export default function ResultSafe() {
  const navigate = useNavigate();
  const location = useLocation();
  const { bac = 0.04, threshold = 0.06 } = location.state || {};

  return (
    <Layout noPadding>
      <div
        className="min-h-dvh flex flex-col items-center justify-center px-6 py-14"
        style={{
          background: 'radial-gradient(ellipse at center top, rgba(52,211,153,0.12) 0%, #080C18 70%)',
        }}
      >
        <motion.div
          className="w-24 h-24 rounded-full bg-sp-green/20 flex items-center justify-center mb-8"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, ease: 'backOut' }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            <Check size={48} className="text-sp-green" strokeWidth={3} />
          </motion.div>
        </motion.div>

        <motion.h1
          className="font-heading text-4xl font-bold text-sp-green mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          You're Good
        </motion.h1>

        <motion.p
          className="text-sp-gray text-base text-center mb-10 max-w-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          Your BAC is below your threshold of {threshold.toFixed(2)}. Stay safe out there.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <BacGauge value={bac} threshold={threshold} />
        </motion.div>

        <motion.div
          className="w-full max-w-xs mt-12 space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <button
            onClick={() => navigate('/test')}
            className="w-full py-4.5 rounded-2xl bg-sp-slate text-sp-white font-medium text-base flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} />
            Test Again
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-4.5 rounded-2xl bg-sp-green text-white font-medium text-base flex items-center justify-center gap-2"
          >
            <Home size={18} />
            Go Home
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}
