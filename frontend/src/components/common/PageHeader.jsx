import React from 'react';
import ProvenanceBadge from './ProvenanceBadge';

/**
 * Consistent Government-Grade Page Header (Phase 10 Part 4 & 5)
 */
export const PageHeader = ({
  title,
  subtitle,
  scope = null,
  sourceType = null,
  sourceLabel = null,
  freshness = null,
  badges = null,
  actions = null,
  breadcrumbs = null,
}) => {
  return (
    <section className="gov-card p-4 md:p-5 border-l-4 border-l-gov-navy dark:border-l-gov-saffron">
      {breadcrumbs && (
        <div className="mb-2 text-[11px] font-mono text-ink-muted flex items-center gap-1.5 flex-wrap">
          {breadcrumbs}
        </div>
      )}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-ink">
              {title}
            </h2>
            {sourceType && <ProvenanceBadge type={sourceType} />}
            {badges}
          </div>
          {subtitle && (
            <p className="text-xs md:text-sm text-ink-secondary max-w-4xl leading-relaxed">
              {subtitle}
            </p>
          )}
          {(scope || sourceLabel || freshness) && (
            <div className="flex items-center gap-3 flex-wrap pt-1 text-[11px] font-mono text-ink-muted">
              {scope && (
                <span>
                  Scope: <strong className="text-ink-secondary font-semibold">{scope}</strong>
                </span>
              )}
              {sourceLabel && (
                <span>
                  Sources: <strong className="text-ink-secondary font-semibold">{sourceLabel}</strong>
                </span>
              )}
              {freshness && (
                <span>
                  Baseline / Refreshed: <strong className="text-ink-secondary font-semibold">{freshness}</strong>
                </span>
              )}
            </div>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
};

export default PageHeader;
