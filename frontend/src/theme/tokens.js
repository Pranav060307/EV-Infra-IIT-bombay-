/**
 * ChargeAtlas India — Centralized Government-Grade Design Tokens
 * Authoritative palette for CSS, Recharts SVG visuals, and MapLibre GL styles.
 */

export const GOV_PALETTE = {
  primaryNavy: '#142D4E',
  secondaryNavy: '#1D4267',
  governmentBlue: '#245A83',
  interactiveBlue: '#3278A8',
  indiaSaffron: '#E5A13A',
  indiaGreen: '#13836B',
  success: '#23845B',
  warning: '#D49A32',
  danger: '#C44949',
  mainBackground: '#F3F5F7',
  surface: '#FFFFFF',
  border: '#DCE3EA',
  primaryText: '#182635',
  secondaryText: '#647486',
  mutedText: '#8996A5',
  mapBackground: '#E9EEF2',
};

export const getChartTokens = (isDark = false) => ({
  gridStroke: isDark ? '#253E5E' : '#DCE3EA',
  axisStroke: isDark ? '#7F92A6' : '#8996A5',
  axisText: isDark ? '#B3C2D1' : '#647486',
  tooltipBg: isDark ? '#112238' : '#FFFFFF',
  tooltipBorder: isDark ? '#253E5E' : '#DCE3EA',
  tooltipText: isDark ? '#F3F5F7' : '#182635',
  seriesPrimary: GOV_PALETTE.governmentBlue,
  seriesSecondary: GOV_PALETTE.interactiveBlue,
  seriesGreen: GOV_PALETTE.indiaGreen,
  seriesSuccess: GOV_PALETTE.success,
  seriesSaffron: GOV_PALETTE.indiaSaffron,
  seriesWarning: GOV_PALETTE.warning,
  seriesDanger: GOV_PALETTE.danger,
  seriesNavy: GOV_PALETTE.primaryNavy,
  seriesSlate: '#647486',
  pieSegments: [
    GOV_PALETTE.governmentBlue, // 2W
    GOV_PALETTE.indiaGreen,     // 3W
    GOV_PALETTE.interactiveBlue,// 4W
    GOV_PALETTE.indiaSaffron,   // Buses / HDV
  ],
});

/**
 * Epistemic / Provenance Classification Standard (Phase 10 Part 8)
 */
export const PROVENANCE_TYPES = {
  OFFICIAL: {
    key: 'OFFICIAL',
    label: 'OFFICIAL SOURCE DATA',
    shortLabel: 'Official Source',
    badgeClass: 'bg-[#13836B]/10 text-[#13836B] border-[#13836B]/30 dark:bg-[#13836B]/20 dark:text-[#4AD2B3]',
  },
  OBSERVED: {
    key: 'OBSERVED',
    label: 'OBSERVED DATA',
    shortLabel: 'Observed Data',
    badgeClass: 'bg-[#23845B]/10 text-[#23845B] border-[#23845B]/30 dark:bg-[#23845B]/20 dark:text-[#57D19A]',
  },
  CALCULATED: {
    key: 'CALCULATED',
    label: 'CALCULATED METRICS',
    shortLabel: 'Calculated',
    badgeClass: 'bg-[#245A83]/10 text-[#245A83] border-[#245A83]/30 dark:bg-[#3278A8]/20 dark:text-[#7EC2EB]',
  },
  MODELLED: {
    key: 'MODELLED',
    label: 'MODELLED / FORECAST VALUES',
    shortLabel: 'Modelled',
    badgeClass: 'bg-[#D49A32]/12 text-[#A57016] border-[#D49A32]/35 dark:bg-[#D49A32]/20 dark:text-[#F0BF65]',
  },
  SCENARIO: {
    key: 'SCENARIO',
    label: 'HYPOTHETICAL SCENARIOS',
    shortLabel: 'Scenario',
    badgeClass: 'bg-[#E5A13A]/12 text-[#9E6614] border-[#E5A13A]/35 dark:bg-[#E5A13A]/20 dark:text-[#F2BE68]',
  },
  PRELIMINARY: {
    key: 'PRELIMINARY',
    label: 'PRELIMINARY SUITABILITY ANALYSIS',
    shortLabel: 'Preliminary',
    badgeClass: 'bg-[#C44949]/10 text-[#B03737] border-[#C44949]/30 dark:bg-[#C44949]/20 dark:text-[#EE8787]',
  },
};
