import { BAC_MIN, BAC_MAX, BAC_LEGAL_LIMIT } from '../utils/constants';

export default function ThresholdSlider({ value, onChange }) {
  const getColor = (val) => {
    if (val <= 0.05) return '#34D399';
    if (val <= 0.08) return '#FBBF24';
    return '#F87171';
  };

  const color = getColor(value);

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <span
          className="font-heading text-7xl font-bold tabular-nums"
          style={{ color }}
        >
          {value.toFixed(2)}
        </span>
        <p className="text-sp-gray text-base mt-2">BAC Threshold</p>
      </div>

      <div className="relative">
        <input
          type="range"
          min={BAC_MIN}
          max={BAC_MAX}
          step={0.01}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full relative z-10"
          style={{
            background: 'linear-gradient(to right, #34D399 0%, #FBBF24 46%, #F87171 100%)',
          }}
        />

        {/* Legal limit marker */}
        <div
          className="absolute top-full mt-3 flex flex-col items-center"
          style={{
            left: `${((BAC_LEGAL_LIMIT - BAC_MIN) / (BAC_MAX - BAC_MIN)) * 100}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <div className="w-px h-3 bg-sp-gray/50" />
          <span className="text-xs text-sp-gray mt-1">Legal limit (0.08)</span>
        </div>
      </div>

      <div className="flex justify-between mt-10 text-sm text-sp-gray">
        <span>{BAC_MIN.toFixed(2)}</span>
        <span>{BAC_MAX.toFixed(2)}</span>
      </div>
    </div>
  );
}
