export type DemoMode = 'auto' | 'force_safe' | 'force_alert';
export type BacStatus = 'safe' | 'alert';

export function generateBac(threshold: number, demoMode: DemoMode): number {
  if (demoMode === 'force_safe') return Math.max(0.01, threshold - 0.02);
  if (demoMode === 'force_alert') return Math.min(0.20, threshold + 0.03);
  const isOver = Math.random() > 0.5;
  if (isOver) return +(threshold + Math.random() * 0.06).toFixed(3);
  return +(0.01 + Math.random() * Math.max(0.01, threshold - 0.01)).toFixed(3);
}

export function getBacStatus(bac: number, threshold: number): BacStatus {
  return bac >= threshold ? 'alert' : 'safe';
}

export function getBacColor(bac: number): string {
  if (bac <= 0.04) return '#10B981';
  if (bac <= 0.08) return '#F59E0B';
  return '#EF4444';
}

export const RELATIONSHIPS = [
  { key: 'friend' as const, label: 'Friend', emoji: '👋' },
  { key: 'roommate' as const, label: 'Roommate', emoji: '🏠' },
  { key: 'partner' as const, label: 'Partner', emoji: '❤️' },
  { key: 'sibling' as const, label: 'Sibling', emoji: '👫' },
  { key: 'family' as const, label: 'Family Member', emoji: '🏡' },
];
