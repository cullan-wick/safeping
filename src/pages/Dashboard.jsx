import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion"; // eslint-disable-line no-unused-vars
import { Wind, Shield, Users, RotateCcw } from "lucide-react";
import Layout from "../components/Layout";
import BottomNav from "../components/BottomNav";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard({ appState }) {
  const navigate = useNavigate();
  const { state, updateField, reset } = appState;
  const [tapCount, setTapCount] = useState(0);
  const [showDemoPanel, setShowDemoPanel] = useState(false);
  const tapTimerRef = useRef(null);

  const lastTest =
    state.testHistory?.length > 0
      ? state.testHistory[state.testHistory.length - 1]
      : null;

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
    <Layout noPadding>
      <div className="min-h-dvh px-6 py-8 pb-28">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-sp-gray text-base">Welcome back</p>
            <h1 className="font-heading text-3xl font-bold text-sp-white">
              BreathEasy
            </h1>
          </div>
          <button onClick={handleLogoTap}>
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center">
              <img
                src="/logo.svg"
                alt="BreathEasy"
                className="w-20 h-20 object-contain"
              />
            </div>
          </button>
        </div>

        {/* Status card */}
        <motion.div
          className="bg-sp-slate rounded-none mx-2 px-8 py-8 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sp-gray text-sm">Last Test</span>
            <StatusBadge status={lastTest?.status || "none"} />
          </div>
          {lastTest ? (
            <div className="flex items-end gap-3">
              <span className="font-heading text-5xl font-bold text-sp-white tabular-nums">
                {lastTest.bac.toFixed(2)}
              </span>
              <span className="text-sp-gray text-base mb-1.5">BAC</span>
            </div>
          ) : (
            <p className="text-sp-gray/60 text-sm">
              Take your first test to see results here.
            </p>
          )}
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <motion.div
            className="bg-sp-slate rounded-none p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <div className="w-10 h-10 rounded-none bg-sp-cyan/15 flex items-center justify-center mb-3">
              <Shield size={18} className="text-sp-cyan" />
            </div>
            <p className="font-heading text-2xl font-bold text-sp-white tabular-nums">
              {state.threshold.toFixed(2)}
            </p>
            <p className="text-sp-gray text-sm mt-0.5">Threshold</p>
          </motion.div>
          <motion.div
            className="bg-sp-slate rounded-none p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <div className="w-10 h-10 rounded-none bg-sp-blue/15 flex items-center justify-center mb-3">
              <Users size={18} className="text-sp-blue" />
            </div>
            <p className="font-heading text-2xl font-bold text-sp-white">
              {state.contacts?.length || 0}
            </p>
            <p className="text-sp-gray text-sm mt-0.5">Contacts</p>
          </motion.div>
        </div>

        {/* Test CTA */}
        <motion.button
          onClick={() => navigate("/test")}
          className="w-full py-6 rounded-none bg-linear-to-r from-sp-blue to-sp-cyan text-white font-heading font-semibold text-xl flex items-center justify-center gap-3 relative overflow-hidden shadow-[0_4px_32px_rgba(79,142,255,0.25)]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          whileTap={{ scale: 0.98 }}
        >
          <motion.div
            className="absolute inset-0 bg-white/10 rounded-none"
            animate={{ scale: [1, 1.05, 1], opacity: [0, 0.3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          <Wind size={24} />
          Take a Test
        </motion.button>

        {/* Test history */}
        {state.testHistory?.length > 0 && (
          <motion.div
            className="mt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <h2 className="text-sp-gray text-base mb-4">Recent Tests</h2>
            <div className="space-y-3">
              {[...state.testHistory]
                .reverse()
                .slice(0, 5)
                .map((test) => (
                  <div
                    key={test.id}
                    className="flex items-center justify-between bg-sp-slate/50 rounded-none px-5 py-4"
                  >
                    <div>
                      <span className="font-heading text-base font-medium text-sp-white tabular-nums">
                        {test.bac.toFixed(2)} BAC
                      </span>
                      <p className="text-sp-gray text-sm mt-0.5">
                        {new Date(test.timestamp).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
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
              className="bg-sp-slate rounded-t-xl p-7 w-full max-w-md"
              initial={{ y: 200 }}
              animate={{ y: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-heading text-xl font-bold text-sp-white mb-2">
                Demo Mode
              </h3>
              <p className="text-sp-gray text-sm mb-5">
                Control breath test outcomes for recording.
              </p>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {["auto", "force_safe", "force_alert"].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => updateField("demoMode", mode)}
                    className={`py-3.5 rounded-2xl text-sm font-medium transition-colors ${
                      state.demoMode === mode
                        ? mode === "force_safe"
                          ? "bg-sp-green text-white"
                          : mode === "force_alert"
                            ? "bg-sp-red text-white"
                            : "bg-sp-blue text-white"
                        : "bg-sp-navy text-sp-gray"
                    }`}
                  >
                    {mode === "auto"
                      ? "Auto"
                      : mode === "force_safe"
                        ? "Safe"
                        : "Alert"}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  reset();
                  setShowDemoPanel(false);
                  navigate("/");
                }}
                className="w-full py-4 rounded-2xl bg-sp-navy text-sp-red text-base font-medium flex items-center justify-center gap-2"
              >
                <RotateCcw size={16} />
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
