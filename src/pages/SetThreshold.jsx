import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { ArrowRight, Info } from 'lucide-react';
import Layout from '../components/Layout';
import ThresholdSlider from '../components/ThresholdSlider';

export default function SetThreshold({ appState }) {
  const navigate = useNavigate();
  const { state, updateField } = appState;

  return (
    <Layout>
      <div className="flex flex-col min-h-dvh -my-6 -mx-5 px-5 py-6">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-2">
          <div className="h-1 flex-1 rounded-full bg-sp-blue" />
          <div className="h-1 flex-1 rounded-full bg-sp-slate" />
        </div>
        <p className="text-sp-gray text-xs mb-8">Step 1 of 2</p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-heading text-3xl font-bold text-sp-white mb-2">
            Set Your Limit
          </h1>
          <p className="text-sp-gray text-sm mb-10">
            Choose the BAC level where SafePing should alert your friends.
          </p>
        </motion.div>

        <motion.div
          className="flex-1 flex flex-col justify-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <ThresholdSlider
            value={state.threshold}
            onChange={(val) => updateField('threshold', val)}
          />
        </motion.div>

        {/* Info card */}
        <motion.div
          className="bg-sp-slate/50 rounded-xl p-3 flex gap-3 mb-6 mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Info size={16} className="text-sp-cyan shrink-0 mt-0.5" />
          <p className="text-xs text-sp-gray leading-relaxed">
            Most people start to feel effects at 0.04-0.06 BAC. The legal driving limit is 0.08 in most states. We recommend setting your threshold below the legal limit.
          </p>
        </motion.div>

        <motion.button
          onClick={() => navigate('/setup/contacts')}
          className="w-full py-4 rounded-2xl bg-sp-blue text-white font-heading font-semibold text-base flex items-center justify-center gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          whileTap={{ scale: 0.98 }}
        >
          Next
          <ArrowRight size={18} />
        </motion.button>
      </div>
    </Layout>
  );
}
