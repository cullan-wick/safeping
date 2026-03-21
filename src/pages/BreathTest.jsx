import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // eslint-disable-line no-unused-vars
import { Wind, Smartphone } from "lucide-react";
import Layout from "../components/Layout";
import CountdownTimer from "../components/CountdownTimer";
import BreathAnimation from "../components/BreathAnimation";
import { useBreathTest } from "../hooks/useBreathTest";
import { getBacStatus } from "../utils/bac";

export default function BreathTest({ appState }) {
  const navigate = useNavigate();
  const { state, setState } = appState;
  const {
    phase,
    countdownValue,
    blowProgress,
    bacResult,
    startTest,
    beginCountdown,
    resetTest,
  } = useBreathTest(state.threshold, state.demoMode);

  // Navigate to result when test completes
  useEffect(() => {
    if (phase === "result" && bacResult !== null) {
      const status = getBacStatus(bacResult, state.threshold);

      // Save test to history
      const newTest = {
        id: `t-${Date.now()}`,
        timestamp: new Date().toISOString(),
        bac: bacResult,
        threshold: state.threshold,
        status,
        alertsSent: status === "alert" ? state.contacts.map((c) => c.id) : [],
      };

      setState((prev) => ({
        ...prev,
        testHistory: [...(prev.testHistory || []), newTest],
      }));

      // Small delay for the processing animation to feel complete
      const timer = setTimeout(() => {
        navigate(`/result/${status}`, {
          state: { bac: bacResult, threshold: state.threshold },
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [phase, bacResult, state.threshold, state.contacts, navigate, setState]);

  // Auto-start when mounting
  useEffect(() => {
    startTest();
  }, [startTest]);

  return (
    <Layout noPadding>
      <div className="min-h-dvh bg-sp-navy flex flex-col items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {/* READY phase */}
          {phase === "ready" && (
            <motion.div
              key="ready"
              className="flex flex-col items-center text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="w-20 h-20 rounded-2xl bg-sp-slate flex items-center justify-center mb-6"
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Smartphone size={36} className="text-sp-cyan" />
              </motion.div>
              <h2 className="font-heading text-2xl font-bold text-sp-white mb-2">
                Ready to Test
              </h2>
              <p className="text-sp-gray text-sm mb-8 max-w-xs">
                Hold your phone near the breathalyzer device and tap when ready.
              </p>
              <motion.button
                onClick={beginCountdown}
                className="w-full max-w-xs px-8 py-4 rounded-2xl bg-linear-to-r from-sp-blue to-sp-cyan text-white font-heading font-semibold text-base flex items-center justify-center gap-2"
                whileTap={{ scale: 0.95 }}
              >
                <Wind size={20} />
                Start Test
              </motion.button>
            </motion.div>
          )}

          {/* COUNTDOWN phase */}
          {phase === "countdown" && (
            <motion.div
              key="countdown"
              className="flex flex-col items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <p className="text-sp-gray text-sm mb-4">Get ready...</p>
              <CountdownTimer value={countdownValue} />
            </motion.div>
          )}

          {/* BLOWING phase */}
          {phase === "blowing" && (
            <motion.div
              key="blowing"
              className="flex flex-col items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.p
                className="text-sp-cyan text-lg font-heading font-semibold mb-6"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Blow now...
              </motion.p>
              <BreathAnimation progress={blowProgress} />
              <div className="mt-6 w-48 h-2 bg-sp-slate rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-sp-cyan rounded-full"
                  style={{ width: `${blowProgress * 100}%` }}
                />
              </div>
              <p className="text-sp-gray text-xs mt-2">
                {Math.round(blowProgress * 100)}% complete
              </p>
            </motion.div>
          )}

          {/* PROCESSING phase */}
          {phase === "processing" && (
            <motion.div
              key="processing"
              className="flex flex-col items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="w-16 h-16 rounded-full border-4 border-sp-slate border-t-sp-cyan mb-6"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              <p className="text-sp-white font-heading text-lg font-semibold">
                Analyzing...
              </p>
              <p className="text-sp-gray text-sm mt-1">
                Processing your reading
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Back button */}
        {phase === "ready" && (
          <motion.button
            onClick={() => {
              resetTest();
              navigate("/dashboard");
            }}
            className="absolute top-6 left-6 text-sp-gray text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Cancel
          </motion.button>
        )}
      </div>
    </Layout>
  );
}
