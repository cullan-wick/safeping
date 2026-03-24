import { useState } from 'react';
import { RELATIONSHIP_OPTIONS, RELATIONSHIP_EMOJIS } from '../utils/constants';
import { Plus } from 'lucide-react';

export default function ContactForm({ onAdd }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('friend');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    onAdd({
      id: `c-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      relationship,
      emoji: RELATIONSHIP_EMOJIS[relationship],
    });

    setName('');
    setPhone('');
    setRelationship('friend');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-sp-gray/30 text-sp-gray hover:border-sp-blue hover:text-sp-blue transition-colors"
      >
        <Plus size={20} />
        <span className="text-base font-medium">Add Contact</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-sp-slate rounded-2xl p-5 space-y-3">
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full bg-sp-navy/50 text-sp-white rounded-xl px-4 py-3.5 text-base outline-none focus:ring-2 focus:ring-sp-blue placeholder:text-sp-gray/50"
        autoFocus
      />
      <input
        type="tel"
        placeholder="Phone number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="w-full bg-sp-navy/50 text-sp-white rounded-xl px-4 py-3.5 text-base outline-none focus:ring-2 focus:ring-sp-blue placeholder:text-sp-gray/50"
      />
      <select
        value={relationship}
        onChange={(e) => setRelationship(e.target.value)}
        className="w-full bg-sp-navy/50 text-sp-white rounded-xl px-4 py-3.5 text-base outline-none focus:ring-2 focus:ring-sp-blue"
      >
        {RELATIONSHIP_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="flex-1 py-3.5 rounded-xl text-base text-sp-gray bg-sp-navy/50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 py-3.5 rounded-xl text-base font-medium text-white bg-sp-blue"
        >
          Add
        </button>
      </div>
    </form>
  );
}
