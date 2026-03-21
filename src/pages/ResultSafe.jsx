import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Home, RotateCcw } from 'lucide-react';
import Layout from '../components/Layout';
import BacGauge from '../components/BacGauge';

export default function ResultSafe({ appState }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { bac = 0.04, threshold = 0.06 } = location.state || {};

  return (
    <Layout noPadding>
      <div
        className="min-h-[100dvh] flex flex-col items-center justify-center px-6 py-12"
        style={{
          background: 'radial-gradient(ellipse at center top, rgba(16,185,129,0.15) 0%, #0F172A 70%)',
        }}
      >
        {/* Checkmark */}
        <motion.div
          className="w-20 h-20 rounded-full bg-sp-green/20 flex items-center justify-center mb-6"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, ease: 'backOut' }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            <Check size={40} className="text-sp-green" strokeWidth={3} />
          </motion.div>
        </motion.div>

        {/* Status */}
        <motion.h1
          className="font-heading text-3xl font-bold text-sp-green mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          You're Good
        </motion.h1>

        <motion.p
          className="text-sp-gray text-sm text-center mb-8 max-w-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          Your BAC is below your threshold of {threshold.toFixed(2)}. Stay safe out there.
        </motion.p>

        {/* Gauge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <BacGauge value={bac} threshold={threshold} />
        </motion.div>

        {/* Actions */}
        <motion.div
          className="w-full max-w-xs mt-10 space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <button
            onClick={() => navigate('/test')}
            className="w-full py-3.5 rounded-2xl bg-sp-slate text-sp-white font-medium text-sm flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} />
            Test Again
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3.5 rounded-2xl bg-sp-green text-white font-medium text-sm flex items-center justify-center gap-2"
          >
            <Home size={16} />
            Go Home
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}
