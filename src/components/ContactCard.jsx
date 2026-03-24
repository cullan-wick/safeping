import { X } from 'lucide-react';

export default function ContactCard({ contact, onRemove }) {
  return (
    <div className="flex items-center justify-between bg-sp-slate rounded-2xl px-5 py-4">
      <div className="flex items-center gap-4">
        <span className="text-2xl">{contact.emoji}</span>
        <div>
          <p className="text-sp-white font-medium text-base">{contact.name}</p>
          <p className="text-sp-gray text-sm">{contact.phone}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-sp-cyan bg-sp-cyan/10 px-3 py-1 rounded-full capitalize">
          {contact.relationship}
        </span>
        {onRemove && (
          <button
            onClick={() => onRemove(contact.id)}
            className="text-sp-gray hover:text-sp-red transition-colors p-1"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
