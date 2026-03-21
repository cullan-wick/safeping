import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { ArrowRight } from 'lucide-react';
import Layout from '../components/Layout';
import ContactCard from '../components/ContactCard';
import ContactForm from '../components/ContactForm';

export default function AddContacts({ appState }) {
  const navigate = useNavigate();
  const { state, updateField, setState } = appState;
  const contacts = state.contacts || [];

  const addContact = (contact) => {
    updateField('contacts', [...contacts, contact]);
  };

  const removeContact = (id) => {
    updateField('contacts', contacts.filter((c) => c.id !== id));
  };

  const handleComplete = () => {
    setState((prev) => ({ ...prev, setupComplete: true }));
    navigate('/dashboard');
  };

  return (
    <Layout>
      <div className="flex flex-col min-h-dvh -my-6 -mx-5 px-5 py-6">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-2">
          <div className="h-1 flex-1 rounded-full bg-sp-blue" />
          <div className="h-1 flex-1 rounded-full bg-sp-blue" />
        </div>
        <p className="text-sp-gray text-xs mb-8">Step 2 of 2</p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-heading text-3xl font-bold text-sp-white mb-2">
            Add Your Crew
          </h1>
          <p className="text-sp-gray text-sm mb-6">
            These friends will be pinged if you go over your limit.
          </p>
        </motion.div>

        {/* Contact list */}
        <div className="flex-1 space-y-3 mb-6">
          {contacts.map((contact, i) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
            >
              <ContactCard contact={contact} onRemove={removeContact} />
            </motion.div>
          ))}
          <ContactForm onAdd={addContact} />
        </div>

        <motion.button
          onClick={handleComplete}
          disabled={contacts.length === 0}
          className={`w-full py-4 rounded-2xl font-heading font-semibold text-base flex items-center justify-center gap-2 transition-colors ${
            contacts.length > 0
              ? 'bg-sp-blue text-white'
              : 'bg-sp-slate text-sp-gray cursor-not-allowed'
          }`}
          whileTap={contacts.length > 0 ? { scale: 0.98 } : {}}
        >
          I'm Set
          <ArrowRight size={18} />
        </motion.button>
      </div>
    </Layout>
  );
}
