import { X } from 'lucide-react';

export default function ContactCard({ contact, onRemove }) {
  return (
    <div className="flex items-center justify-between bg-sp-slate rounded-2xl px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{contact.emoji}</span>
        <div>
          <p className="text-sp-white font-medium text-sm">{contact.name}</p>
          <p className="text-sp-gray text-xs">{contact.phone}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-sp-cyan bg-sp-cyan/10 px-2 py-0.5 rounded-full capitalize">
          {contact.relationship}
        </span>
        {onRemove && (
          <button
            onClick={() => onRemove(contact.id)}
            className="text-sp-gray hover:text-sp-red transition-colors p-1"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
