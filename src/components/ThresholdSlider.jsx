import { BAC_MIN, BAC_MAX, BAC_LEGAL_LIMIT } from '../utils/constants';

export default function ThresholdSlider({ value, onChange }) {
  const percent = ((value - BAC_MIN) / (BAC_MAX - BAC_MIN)) * 100;

  const getColor = (val) => {
    if (val <= 0.05) return '#10B981';
    if (val <= 0.08) return '#F59E0B';
    return '#EF4444';
  };

  const color = getColor(value);

  return (
    <div className="w-full">
      <div className="text-center mb-6">
        <span
          className="font-heading text-6xl font-bold tabular-nums"
          style={{ color }}
        >
          {value.toFixed(2)}
        </span>
        <p className="text-sp-gray text-sm mt-1">BAC Threshold</p>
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
            background: `linear-gradient(to right, #10B981 0%, #F59E0B 46%, #EF4444 100%)`,
          }}
        />

        {/* Legal limit marker */}
        <div
          className="absolute top-full mt-2 flex flex-col items-center"
          style={{
            left: `${((BAC_LEGAL_LIMIT - BAC_MIN) / (BAC_MAX - BAC_MIN)) * 100}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <div className="w-px h-3 bg-sp-gray/50" />
          <span className="text-[10px] text-sp-gray mt-0.5">Legal limit (0.08)</span>
        </div>
      </div>

      <div className="flex justify-between mt-8 text-xs text-sp-gray">
        <span>{BAC_MIN.toFixed(2)}</span>
        <span>{BAC_MAX.toFixed(2)}</span>
      </div>
    </div>
  );
}
