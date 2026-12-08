import React from 'react';
import ProvenanceBadge from './ProvenanceBadge';

/**
 * Standardized KPI MetricCard (Phase 10 Part 5)
 * Supports value, unit, scope, provenance classification badge, source attribution, and freshness date.
 */
export const MetricCard = ({
  title,
  value,
  unit = null,
  scope = null,
  sourceType = null,
  sourceLabel = null,
  freshness = null,
  subtitle = null,
  icon: Icon,
  trend = null,
  alertType = 'normal',
}) => {
  const alertBorders = {
    normal: 'border-t-2 border-t-gov-blue',
    success: 'border-t-2 border-t-gov-green',
    warning: 'border-t-2 border-t-gov-warning',
    danger: 'border-t-2 border-t-gov-danger',
  };

  const iconColors = {
    normal: 'bg-gov-blue/10 text-gov-blue dark:bg-gov-interactive/20 dark:text-[#7EC2EB]',
    success: 'bg-gov-green/10 text-gov-green dark:bg-gov-green/20 dark:text-[#4AD2B3]',
    warning: 'bg-gov-warning/10 text-[#A57016] dark:bg-gov-warning/20 dark:text-[#F0BF65]',
    danger: 'bg-gov-danger/10 text-gov-danger dark:bg-gov-danger/20 dark:text-[#EE8787]',
  };

  const valueColors = {
    normal: 'text-ink',
    success: 'text-gov-green dark:text-[#4AD2B3]',
    warning: 'text-[#A57016] dark:text-[#F0BF65]',
    danger: 'text-gov-danger dark:text-[#EE8787]',
  };

  return (
    <div
      className={`gov-card p-4 flex flex-col justify-between transition-colors hover:border-line-strong min-w-0 ${alertBorders[alertType] || alertBorders.normal}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-secondary truncate">
              {title}
            </span>
            {scope && (
              <span className="block text-[10px] font-mono text-ink-muted mt-0.5 truncate">
                {scope}
              </span>
            )}
          </div>
          {Icon && (
            <div className={`p-1.5 rounded-md shrink-0 ${iconColors[alertType] || iconColors.normal}`}>
              <Icon className="w-4 h-4" />
            </div>
          )}
        </div>

        <div className="mt-2.5 flex items-baseline gap-1.5 flex-wrap">
          <span className={`text-2xl font-bold font-mono tracking-tight tabular-nums ${valueColors[alertType] || valueColors.normal}`}>
            {value}
          </span>
          {unit && (
            <span className="text-xs font-medium font-mono text-ink-secondary">
              {unit}
            </span>
          )}
          {trend && (
            <span
              className={`ml-auto text-[11px] font-semibold font-mono ${
                trend.isPositive ? 'text-gov-success' : 'text-gov-danger'
              }`}
            >
              {trend.isPositive ? '▲' : '▼'} {trend.text}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="mt-1.5 text-xs text-ink-secondary leading-snug">
            {subtitle}
          </p>
        )}
      </div>

      {(sourceType || sourceLabel || freshness) && (
        <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between gap-2 flex-wrap">
          {sourceType && <ProvenanceBadge type={sourceType} compact />}
          {(sourceLabel || freshness) && (
            <span className="text-[10px] font-mono text-ink-muted truncate ml-auto">
              {[sourceLabel, freshness].filter(Boolean).join(' • ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default MetricCard;
