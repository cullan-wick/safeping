import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion"; // eslint-disable-line no-unused-vars
import { ArrowRight } from "lucide-react";
import Layout from "../components/Layout";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.8 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const features = [
  { num: "01", text: "Set your personal BAC limit" },
  { num: "02", text: "Add friends as your safety crew" },
  { num: "03", text: "Auto-alert when you cross the line" },
];

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <Layout noPadding>
      <div className="relative flex flex-col min-h-dvh overflow-hidden">
        {/* Background gradient orbs */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full opacity-25 blur-[120px]"
          style={{
            background: "radial-gradient(circle, #4F8EFF 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-40 -right-20 h-[28rem] w-[28rem] rounded-full opacity-15 blur-[140px]"
          style={{
            background: "radial-gradient(circle, #22D3EE 0%, transparent 70%)",
          }}
        />

        {/* Top section */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 pt-20 pb-10">
          {/* Sonar logo */}
          <motion.div
            className="relative mb-24"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          >
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  inset: `-${20 + i * 20}px`,
                  border: `1px solid rgba(79, 142, 255, ${0.25 - i * 0.05})`,
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{
                  scale: [0.8, 1.1, 0.8],
                  opacity: [0, 0.4 - i * 0.08, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeInOut",
                }}
              />
            ))}
            <div className="relative w-80 h-80 flex items-center justify-center drop-shadow-[0_0_40px_rgba(79,142,255,0.4)]">
              <img
                src="/logo.svg"
                alt="BreathEasy"
                className="w-full h-full object-contain"
              />
            </div>
          </motion.div>

          <motion.h1
            className="font-heading text-5xl font-bold tracking-tight text-sp-white leading-none mb-4"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
          >
            BreathEasy
          </motion.h1>

          <motion.p
            className="text-sp-gray text-lg tracking-wide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
          >
            Your safety net, one breath away
          </motion.p>
        </div>

        {/* Bottom section */}
        <motion.div
          className="px-5 pb-10"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <div className="space-y-3 mb-8">
            {features.map(({ num, text }, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="flex items-center gap-4 rounded-2xl bg-white/4 backdrop-blur-sm border border-white/6 px-6 py-5"
              >
                <span className="text-sm font-heading font-semibold text-sp-blue tabular-nums">
                  {num}
                </span>
                <span className="text-base font-medium text-sp-white">
                  {text}
                </span>
              </motion.div>
            ))}
          </div>

          <motion.button
            variants={fadeUp}
            onClick={() => navigate("/setup/threshold")}
            className="group w-full py-5 rounded-2xl bg-sp-blue text-white font-heading font-semibold text-lg flex items-center justify-center gap-2 shadow-[0_4px_32px_rgba(79,142,255,0.3)] active:scale-[0.98] transition-transform"
          >
            Get Started
            <ArrowRight
              size={20}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </motion.button>

          <motion.p
            variants={fadeUp}
            className="text-sp-gray/40 text-xs mt-6 text-center tracking-wide"
          >
            Drink responsibly. BreathEasy is a safety tool, not a license to
            drink.
          </motion.p>
        </motion.div>
      </div>
    </Layout>
  );
}
