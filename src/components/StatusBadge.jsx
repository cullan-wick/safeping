export default function StatusBadge({ status }) {
  const config = {
    safe: { bg: 'bg-sp-green/15', text: 'text-sp-green', label: 'Safe' },
    alert: { bg: 'bg-sp-red/15', text: 'text-sp-red', label: 'Over Limit' },
    none: { bg: 'bg-sp-gray/15', text: 'text-sp-gray', label: 'No Tests Yet' },
  };

  const { bg, text, label } = config[status] || config.none;

  return (
    <span className={`inline-flex items-center px-3.5 py-1.5 rounded-none text-sm font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
}
