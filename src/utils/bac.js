export function generateBac(threshold, demoMode) {
  if (demoMode === 'force_safe') {
    return Math.max(0.01, threshold - 0.02);
  }

  if (demoMode === 'force_alert') {
    return Math.min(0.20, threshold + 0.03);
  }

  // Auto mode: 50/50 chance above/below threshold
  const isOver = Math.random() > 0.5;
  if (isOver) {
    return +(threshold + Math.random() * 0.06).toFixed(3);
  } else {
    return +(0.01 + Math.random() * Math.max(0.01, threshold - 0.01)).toFixed(3);
  }
}

export function formatBac(bac) {
  return bac.toFixed(2);
}

export function getBacStatus(bac, threshold) {
  if (bac >= threshold) return 'alert';
  return 'safe';
}

export function getBacColor(bac) {
  if (bac <= 0.04) return '#10B981'; // green
  if (bac <= 0.08) return '#F59E0B'; // amber
  return '#EF4444'; // red
}
