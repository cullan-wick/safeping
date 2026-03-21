import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wind, Shield, Users, RotateCcw } from 'lucide-react';
import Layout from '../components/Layout';
import BottomNav from '../components/BottomNav';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard({ appState }) {
  const navigate = useNavigate();
  const { state, updateField, reset } = appState;
  const [tapCount, setTapCount] = useState(0);
  const [showDemoPanel, setShowDemoPanel] = useState(false);
  const tapTimerRef = useRef(null);

  const lastTest = state.testHistory?.length > 0
    ? state.testHistory[state.testHistory.length - 1]
    : null;

  // 5-tap Easter egg for demo mode
  const handleLogoTap = () => {
    const newCount = tapCount + 1;
    setTapCount(newCount);

    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => setTapCount(0), 1500);

    if (newCount >= 5) {
      setShowDemoPanel(true);
      setTapCount(0);
    }
  };

  return (
    <Layout>
      <div className="min-h-[100dvh] -my-6 -mx-5 px-5 py-6 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sp-gray text-sm">Welcome back</p>
            <h1 className="font-heading text-2xl font-bold text-sp-white">SafePing</h1>
          </div>
          <button onClick={handleLogoTap}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sp-blue to-sp-cyan flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
          </button>
        </div>

        {/* Status card */}
        <motion.div
          className="bg-sp-slate rounded-2xl p-5 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sp-gray text-sm">Last Test</span>
            <StatusBadge status={lastTest?.status || 'none'} />
          </div>
          {lastTest ? (
            <div className="flex items-end gap-2">
              <span className="font-heading text-4xl font-bold text-sp-white tabular-nums">
                {lastTest.bac.toFixed(2)}
              </span>
              <span className="text-sp-gray text-sm mb-1">BAC</span>
            </div>
          ) : (
            <p className="text-sp-gray/60 text-sm">Take your first test to see results here.</p>
          )}
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <motion.div
            className="bg-sp-slate rounded-2xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <div className="w-8 h-8 rounded-lg bg-sp-cyan/15 flex items-center justify-center mb-2">
              <Shield size={16} className="text-sp-cyan" />
            </div>
            <p className="font-heading text-xl font-bold text-sp-white tabular-nums">
              {state.threshold.toFixed(2)}
            </p>
            <p className="text-sp-gray text-xs">Threshold</p>
          </motion.div>
          <motion.div
            className="bg-sp-slate rounded-2xl p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <div className="w-8 h-8 rounded-lg bg-sp-blue/15 flex items-center justify-center mb-2">
              <Users size={16} className="text-sp-blue" />
            </div>
            <p className="font-heading text-xl font-bold text-sp-white">
              {state.contacts?.length || 0}
            </p>
            <p className="text-sp-gray text-xs">Contacts</p>
          </motion.div>
        </div>

        {/* Test CTA */}
        <motion.button
          onClick={() => navigate('/test')}
          className="w-full py-5 rounded-2xl bg-gradient-to-r from-sp-blue to-sp-cyan text-white font-heading font-semibold text-lg flex items-center justify-center gap-3 relative overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Pulse effect */}
          <motion.div
            className="absolute inset-0 bg-white/10 rounded-2xl"
            animate={{ scale: [1, 1.05, 1], opacity: [0, 0.3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <Wind size={22} />
          Take a Test
        </motion.button>

        {/* Test history */}
        {state.testHistory?.length > 0 && (
          <motion.div
            className="mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <h2 className="text-sp-gray text-sm mb-3">Recent Tests</h2>
            <div className="space-y-2">
              {[...state.testHistory].reverse().slice(0, 5).map((test) => (
                <div key={test.id} className="flex items-center justify-between bg-sp-slate/50 rounded-xl px-4 py-3">
                  <div>
                    <span className="font-heading text-sm font-medium text-sp-white tabular-nums">
                      {test.bac.toFixed(2)} BAC
                    </span>
                    <p className="text-sp-gray text-xs">
                      {new Date(test.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <StatusBadge status={test.status} />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Demo Mode Panel */}
        {showDemoPanel && (
          <motion.div
            className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setShowDemoPanel(false)}
          >
            <motion.div
              className="bg-sp-slate rounded-t-3xl p-6 w-full max-w-md"
              initial={{ y: 200 }}
              animate={{ y: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-heading text-lg font-bold text-sp-white mb-1">Demo Mode</h3>
              <p className="text-sp-gray text-xs mb-4">Control breath test outcomes for recording.</p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {['auto', 'force_safe', 'force_alert'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => updateField('demoMode', mode)}
                    className={`py-2.5 rounded-xl text-xs font-medium transition-colors ${
                      state.demoMode === mode
                        ? mode === 'force_safe'
                          ? 'bg-sp-green text-white'
                          : mode === 'force_alert'
                          ? 'bg-sp-red text-white'
                          : 'bg-sp-blue text-white'
                        : 'bg-sp-navy text-sp-gray'
                    }`}
                  >
                    {mode === 'auto' ? 'Auto' : mode === 'force_safe' ? 'Safe' : 'Alert'}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  reset();
                  setShowDemoPanel(false);
                  navigate('/');
                }}
                className="w-full py-3 rounded-xl bg-sp-navy text-sp-red text-sm font-medium flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} />
                Reset App
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
      <BottomNav />
    </Layout>
  );
}
