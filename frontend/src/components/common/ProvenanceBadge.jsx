import React from 'react';
import { ShieldCheck, Eye, Calculator, TrendingUp, Layers, AlertCircle } from 'lucide-react';
import { PROVENANCE_TYPES } from '../../theme/tokens';

const ICONS = {
  OFFICIAL: ShieldCheck,
  OBSERVED: Eye,
  CALCULATED: Calculator,
  MODELLED: TrendingUp,
  SCENARIO: Layers,
  PRELIMINARY: AlertCircle,
};

/**
 * Standardized Epistemic Classification Pill (Phase 10 Part 8)
 * Types: 'OFFICIAL' | 'OBSERVED' | 'CALCULATED' | 'MODELLED' | 'SCENARIO' | 'PRELIMINARY'
 */
export const ProvenanceBadge = ({
  type = 'CALCULATED',
  compact = false,
  customLabel = null,
  tooltip = null,
}) => {
  const cfg = PROVENANCE_TYPES[type] || PROVENANCE_TYPES.CALCULATED;
  const Icon = ICONS[cfg.key] || Calculator;
  const label = customLabel || (compact ? cfg.shortLabel : cfg.label);

  return (
    <span
      title={tooltip || `${cfg.label}: Distinguishes source-observed records from calculations, models, or preliminary planning scenarios.`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold uppercase tracking-wide font-mono max-w-full overflow-hidden ${cfg.badgeClass}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
};

export default ProvenanceBadge;
