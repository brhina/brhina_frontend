import type { CSSProperties } from 'react';
import { useUIStore } from '@/core/stores/ui.store';

export const VEYROO_CHART_PALETTE = [
  '#f97316',
  '#ea580c',
  '#fb923c',
  '#475569',
  '#94a3b8',
  '#fdba74',
] as const;

export function useChartTheme() {
  const resolvedTheme = useUIStore((s) => s.resolvedTheme);
  const isDark = resolvedTheme === 'dark';

  const tooltipStyle: CSSProperties = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    borderRadius: '0.75rem',
    fontSize: '0.75rem',
    color: isDark ? '#f8fafc' : '#0f172a',
    boxShadow: isDark
      ? '0 10px 25px -5px rgba(2, 6, 23, 0.6)'
      : '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
  };

  return {
    isDark,
    gridStroke: isDark ? '#334155' : '#cbd5e1',
    tickColor: isDark ? '#94a3b8' : '#475569',
    legendColor: isDark ? '#cbd5e1' : '#334155',
    tooltipStyle,
  };
}
