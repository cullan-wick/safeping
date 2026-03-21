import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Home, Phone, MapPin, Car } from 'lucide-react';
import Layout from '../components/Layout';
import BacGauge from '../components/BacGauge';
import AlertNotification from '../components/AlertNotification';

export default function ResultAlert({ appState }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { bac = 0.09, threshold = 0.06 } = location.state || {};
  const contacts = appState.state.contacts || [];

  return (
    <Layout noPadding>
      <div
        className="min-h-[100dvh] flex flex-col px-6 py-12"
        style={{
          background: 'radial-gradient(ellipse at center top, rgba(239,68,68,0.15) 0%, #0F172A 70%)',
        }}
      >
        {/* Warning icon */}
        <div className="flex flex-col items-center">
          <motion.div
            className="w-20 h-20 rounded-full bg-sp-red/20 flex items-center justify-center mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, ease: 'backOut' }}
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <AlertTriangle size={36} className="text-sp-red" />
            </motion.div>
          </motion.div>

          <motion.h1
            className="font-heading text-3xl font-bold text-sp-red mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            Over Your Limit
          </motion.h1>

          <motion.p
            className="text-sp-gray text-sm text-center mb-6 max-w-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Your BAC exceeds your threshold. We're alerting your crew.
          </motion.p>

          {/* Gauge */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <BacGauge value={bac} threshold={threshold} />
          </motion.div>
        </div>

        {/* Alert notifications */}
        <div className="space-y-3 mb-6">
          <motion.p
            className="text-sp-amber text-xs font-medium uppercase tracking-wider"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            Alerts Sent
          </motion.p>
          {contacts.map((contact, i) => (
            <AlertNotification
              key={contact.id}
              contact={contact}
              bac={bac}
              delay={1 + i * 0.4}
            />
          ))}
        </div>

        {/* Safety suggestions */}
        <motion.div
          className="bg-sp-slate rounded-2xl p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 + contacts.length * 0.4, duration: 0.5 }}
        >
          <h3 className="text-sp-white font-medium text-sm mb-3">What to do now</h3>
          <div className="space-y-2">
            {[
              { icon: Phone, text: 'Call a friend for a ride', color: 'text-sp-blue' },
              { icon: Car, text: 'Request a rideshare', color: 'text-sp-cyan' },
              { icon: MapPin, text: 'Stay where you are until help arrives', color: 'text-sp-green' },
            ].map(({ icon: Icon, text, color }, i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                <Icon size={16} className={color} />
                <span className="text-sp-gray text-sm">{text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Home button */}
        <motion.button
          onClick={() => navigate('/dashboard')}
          className="w-full py-4 rounded-2xl bg-sp-slate text-sp-white font-medium text-sm flex items-center justify-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 + contacts.length * 0.4, duration: 0.5 }}
        >
          <Home size={16} />
          I'm Safe Now
        </motion.button>
      </div>
    </Layout>
  );
}
