import { generateBac, getBacStatus } from './bac';
import type { DemoMode } from './bac';

export { generateBac, getBacStatus, getBacColor, RELATIONSHIPS } from './bac';
export type { DemoMode, BacStatus } from './bac';

export type MetabolismState = 'Normal' | 'Elevated' | 'High';
export type RespiratoryState = 'Good' | 'Fair' | 'Poor';
export type StressState = 'Low' | 'Moderate' | 'High';

export interface BreathMetrics {
  bac: number;
  hydration: number;
  metabolism: MetabolismState;
  respiratory: RespiratoryState;
  stress: StressState;
}

export type BiomarkerKey = keyof BreathMetrics;

export interface ChartMetricOption {
  key: BiomarkerKey;
  label: string;
  color: string;
  unit: string;
}

export interface MetricReferenceRange {
  key: BiomarkerKey;
  title: string;
  rangeLabel: string;
  description: string;
}

export interface BiomarkerMeta {
  key: BiomarkerKey;
  label: string;
  emoji: string;
  maxValue: number;
  signal: string;
  description: string;
}

export const BIOMARKER_META: BiomarkerMeta[] = [
  { key: 'bac', label: 'BAC', emoji: '🍷', maxValue: 0.15, signal: 'Ethanol', description: 'Alcohol concentration in exhaled breath.' },
  { key: 'hydration', label: 'Breath Humidity', emoji: '💧', maxValue: 100, signal: 'Water vapor', description: 'Breath humidity tracked as moisture content in the exhaled sample.' },
  { key: 'metabolism', label: 'Ketone Metabolism', emoji: '🔥', maxValue: 100, signal: 'Acetone', description: 'A ketone signal tied to fat metabolism and metabolic load.' },
  { key: 'respiratory', label: 'Airway Inflammation', emoji: '🫁', maxValue: 100, signal: 'Nitric oxide', description: 'An airway inflammation signal commonly used in respiratory testing.' },
  { key: 'stress', label: 'VOC Strain', emoji: '🧠', maxValue: 100, signal: 'Isoprene', description: 'A breath-compound pattern used here as a rough signal for how taxed or stressed the body may be.' },
];

export const CHART_METRIC_OPTIONS: ChartMetricOption[] = [
  { key: 'bac', label: 'BAC', color: '#0FA3B1', unit: 'BAC' },
  { key: 'hydration', label: 'Water Vapor', color: '#3B82F6', unit: '%RH' },
  { key: 'metabolism', label: 'Metabolism: Acetone', color: '#F5B342', unit: 'ppm' },
  { key: 'respiratory', label: 'Nitric Oxide', color: '#10B981', unit: 'ppb' },
  { key: 'stress', label: 'Isoprene', color: '#54D2D2', unit: 'ppb' },
];

export const METRIC_REFERENCE_RANGES: Record<BiomarkerKey, MetricReferenceRange> = {
  bac: {
    key: 'bac',
    title: 'Reference Range',
    rangeLabel: '0.000-0.019 BAC',
    description: 'Near-zero is the reference sober band. Impairment can begin around 0.02, and 0.08 remains the legal driving limit in much of the U.S.',
  },
  hydration: {
    key: 'hydration',
    title: 'Observed Range',
    rangeLabel: '42-91 %RH',
    description: 'Published adult exhaled-breath studies show a broad observed humidity range. Higher moisture generally suggests a better-hydrated, less dry breath sample.',
  },
  metabolism: {
    key: 'metabolism',
    title: 'Healthy Range',
    rangeLabel: '0.5-2.0 ppm acetone',
    description: 'That range is commonly reported for healthy adults outside strong ketosis. Higher values can rise with fasting, ketogenic dieting, or metabolic stress.',
  },
  respiratory: {
    key: 'respiratory',
    title: 'Healthy Range',
    rangeLabel: '<25 ppb nitric oxide',
    description: 'For adults, FeNO below 25 ppb is generally considered normal or low. Values from 25-50 ppb are intermediate, and above 50 ppb are high.',
  },
  stress: {
    key: 'stress',
    title: 'Healthy Adult Range',
    rangeLabel: '80-300 ppb isoprene',
    description: 'Recent breath literature reports healthy-adult isoprene concentrations in roughly this band. Higher values can still vary with exercise, age, and other physiologic factors.',
  },
};

export const DEFAULT_BREATH_METRICS: BreathMetrics = {
  bac: 0,
  hydration: 72,
  metabolism: 'Normal',
  respiratory: 'Good',
  stress: 'Low',
};

const METABOLISM_GAUGE: Record<MetabolismState, number> = {
  Normal: 54,
  Elevated: 78,
  High: 94,
};

const RESPIRATORY_GAUGE: Record<RespiratoryState, number> = {
  Good: 82,
  Fair: 56,
  Poor: 28,
};

const STRESS_GAUGE: Record<StressState, number> = {
  Low: 26,
  Moderate: 58,
  High: 88,
};

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickOne<T>(values: T[]): T {
  return values[Math.floor(Math.random() * values.length)];
}

export function generateBreathMetrics(threshold: number, demoMode: DemoMode): BreathMetrics {
  const bac = generateBac(threshold, demoMode);
  const status = getBacStatus(bac, threshold);
  const isAlert = status === 'alert';

  return {
    bac,
    hydration: Math.round(isAlert ? randRange(35, 55) : randRange(65, 85)),
    metabolism: isAlert ? pickOne(['Elevated', 'High']) : 'Normal',
    respiratory: isAlert ? pickOne(['Fair', 'Poor']) : pickOne(['Good', 'Good', 'Fair']),
    stress: isAlert ? pickOne(['Moderate', 'High']) : pickOne(['Low', 'Low', 'Moderate']),
  };
}

export function getBiomarkerGaugeValue(key: BiomarkerKey, value: BreathMetrics[BiomarkerKey]): number {
  switch (key) {
    case 'bac':
    case 'hydration':
      return value as number;
    case 'metabolism':
      return METABOLISM_GAUGE[value as MetabolismState];
    case 'respiratory':
      return RESPIRATORY_GAUGE[value as RespiratoryState];
    case 'stress':
      return STRESS_GAUGE[value as StressState];
    default:
      return 0;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function mapRange(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const normalized = (value - inMin) / (inMax - inMin);
  const clamped = clamp(normalized, 0, 1);
  return outMin + clamped * (outMax - outMin);
}

function getStrainFactor(sample: BreathMetrics): number {
  const bacFactor = clamp(sample.bac / 0.12, 0, 1);
  const hydrationFactor = clamp((85 - sample.hydration) / 50, 0, 1);
  const metabolismFactor =
    sample.metabolism === 'Normal' ? 0.2 : sample.metabolism === 'Elevated' ? 0.55 : 0.9;
  const respiratoryFactor =
    sample.respiratory === 'Good' ? 0.2 : sample.respiratory === 'Fair' ? 0.55 : 0.9;
  const stressFactor =
    sample.stress === 'Low' ? 0.2 : sample.stress === 'Moderate' ? 0.55 : 0.9;

  return clamp(
    bacFactor * 0.3 +
      hydrationFactor * 0.2 +
      metabolismFactor * 0.2 +
      respiratoryFactor * 0.15 +
      stressFactor * 0.15,
    0,
    1
  );
}

export function getChartMeasurement(metric: BiomarkerKey, sample: BreathMetrics): number {
  const strain = getStrainFactor(sample);

  switch (metric) {
    case 'bac':
      return +sample.bac.toFixed(3);
    case 'hydration':
      return +mapRange(sample.hydration, 35, 85, 50, 90).toFixed(1);
    case 'metabolism':
      if (sample.metabolism === 'Normal') return +(0.5 + strain * 1.5).toFixed(1);
      if (sample.metabolism === 'Elevated') return +(2.0 + strain * 6.0).toFixed(1);
      return +(8.0 + strain * 20.0).toFixed(1);
    case 'respiratory':
      if (sample.respiratory === 'Good') return Math.round(12 + strain * 12);
      if (sample.respiratory === 'Fair') return Math.round(25 + strain * 20);
      return Math.round(50 + strain * 25);
    case 'stress':
      if (sample.stress === 'Low') return Math.round(80 + strain * 60);
      if (sample.stress === 'Moderate') return Math.round(140 + strain * 80);
      return Math.round(220 + strain * 100);
    default:
      return 0;
  }
}

export function formatChartMeasurement(metric: BiomarkerKey, value: number): string {
  const unit = CHART_METRIC_OPTIONS.find((option) => option.key === metric)?.unit ?? '';
  const joiner = unit.startsWith('%') ? '' : ' ';

  if (metric === 'bac') return `${value.toFixed(3)}${joiner}${unit}`;
  if (metric === 'hydration' || metric === 'metabolism') return `${value.toFixed(1)}${joiner}${unit}`;
  return `${Math.round(value)}${joiner}${unit}`;
}

export function getBiomarkerColor(key: BiomarkerKey, value: BreathMetrics[BiomarkerKey]): string {
  switch (key) {
    case 'bac': {
      const numeric = value as number;
      if (numeric <= 0.04) return '#10B981';
      if (numeric <= 0.08) return '#F59E0B';
      return '#EF4444';
    }
    case 'hydration': {
      const numeric = value as number;
      if (numeric >= 60) return '#3B82F6';
      if (numeric >= 45) return '#F59E0B';
      return '#F97316';
    }
    case 'metabolism':
      return value === 'Normal' ? '#F5B342' : value === 'Elevated' ? '#F97316' : '#EF4444';
    case 'respiratory':
      return value === 'Good' ? '#10B981' : value === 'Fair' ? '#F59E0B' : '#EF4444';
    case 'stress':
      return value === 'Low' ? '#54D2D2' : value === 'Moderate' ? '#F59E0B' : '#EF4444';
    default:
      return '#94A3B8';
  }
}

export function formatBiomarkerValue(key: BiomarkerKey, value: BreathMetrics[BiomarkerKey]): string {
  if (key === 'bac') return (value as number).toFixed(3);
  if (key === 'hydration') return `${Math.round(value as number)}%`;
  return String(value);
}

export function formatMiniGaugeValue(key: BiomarkerKey, value: BreathMetrics[BiomarkerKey]): string {
  if (key === 'bac') return (value as number).toFixed(2);
  if (key === 'hydration') return `${Math.round(value as number)}%`;
  if (key === 'metabolism') return value === 'Elevated' ? 'Elev.' : String(value);
  if (key === 'respiratory') return String(value);
  return value === 'Moderate' ? 'Moder.' : String(value);
}

export function getBiomarkerInsight(key: Exclude<BiomarkerKey, 'bac'>, value: BreathMetrics[Exclude<BiomarkerKey, 'bac'>]): string {
  switch (key) {
    case 'hydration': {
      const numeric = value as number;
      if (numeric >= 65) return '65% and up is a strong range here, suggesting you look better hydrated with a healthier-moisture breath sample.';
      if (numeric >= 45) return '45% to 64% is a middle range, which can suggest you are starting to dry out.';
      return 'Below 45% is low here and can line up with dry mouth, thirst, and possible fluid loss.';
    }
    case 'metabolism':
      return value === 'Normal'
        ? 'Acetone looks steady here, which can suggest your metabolism is in a more balanced state.'
        : value === 'Elevated'
          ? 'Acetone is elevated, which can line up with fat-burning, low food intake, or your body processing alcohol harder.'
          : 'Acetone is running high, which can suggest stronger ketosis or heavier metabolic strain right now.';
    case 'respiratory':
      return value === 'Good'
        ? 'Nitric oxide stays in a calm range, which fits low airway inflammation.'
        : value === 'Fair'
          ? 'Nitric oxide is slightly elevated, suggesting mild airway irritation or inflammation.'
          : 'Nitric oxide is elevated enough to flag higher airway inflammation.';
    case 'stress':
      return value === 'Low'
        ? 'The VOC pattern looks calm, which suggests your body may be under lower strain right now.'
        : value === 'Moderate'
          ? 'The VOC pattern suggests your body may be somewhat taxed or stressed right now.'
          : 'The VOC pattern points to a higher body-strain signal, which can line up with stress, fatigue, or heavier recovery load.';
    default:
      return '';
  }
}

export const DEMO_HISTORY_DATA: Array<BreathMetrics & { timestamp: number }> = [
  { timestamp: new Date(2026, 2, 5, 21, 40).getTime(), bac: 0.028, hydration: 79, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 7, 23, 10).getTime(), bac: 0.052, hydration: 72, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 9, 22, 50).getTime(), bac: 0.061, hydration: 66, metabolism: 'Elevated', respiratory: 'Fair', stress: 'Moderate' },
  { timestamp: new Date(2026, 2, 11, 23, 35).getTime(), bac: 0.074, hydration: 58, metabolism: 'Elevated', respiratory: 'Fair', stress: 'Moderate' },
  { timestamp: new Date(2026, 2, 13, 20, 55).getTime(), bac: 0.036, hydration: 76, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 15, 23, 28).getTime(), bac: 0.081, hydration: 46, metabolism: 'Elevated', respiratory: 'Fair', stress: 'Moderate' },
  { timestamp: new Date(2026, 2, 17, 22, 12).getTime(), bac: 0.044, hydration: 73, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 19, 23, 42).getTime(), bac: 0.067, hydration: 60, metabolism: 'Elevated', respiratory: 'Fair', stress: 'Moderate' },
  { timestamp: new Date(2026, 2, 21, 21, 18).getTime(), bac: 0.033, hydration: 80, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 23, 23, 6).getTime(), bac: 0.057, hydration: 69, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 25, 22, 44).getTime(), bac: 0.086, hydration: 41, metabolism: 'High', respiratory: 'Poor', stress: 'High' },
  { timestamp: new Date(2026, 2, 27, 23, 24).getTime(), bac: 0.062, hydration: 55, metabolism: 'Elevated', respiratory: 'Fair', stress: 'Moderate' },
  { timestamp: new Date(2026, 2, 29, 20, 48).getTime(), bac: 0.039, hydration: 77, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 2, 31, 23, 32).getTime(), bac: 0.071, hydration: 53, metabolism: 'Elevated', respiratory: 'Fair', stress: 'Moderate' },
  { timestamp: new Date(2026, 3, 1, 22, 26).getTime(), bac: 0.049, hydration: 71, metabolism: 'Normal', respiratory: 'Good', stress: 'Low' },
  { timestamp: new Date(2026, 3, 2, 23, 14).getTime(), bac: 0.083, hydration: 44, metabolism: 'High', respiratory: 'Fair', stress: 'High' },
  { timestamp: new Date(2026, 3, 3, 23, 37).getTime(), bac: 0.058, hydration: 64, metabolism: 'Normal', respiratory: 'Good', stress: 'Moderate' },
];
