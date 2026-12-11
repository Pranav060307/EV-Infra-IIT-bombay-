import React from 'react';
import { AlertTriangle, RefreshCw, Inbox } from 'lucide-react';

/**
 * Clean Loading Skeleton for KPI strips, charts, and GIS canvases
 */
export const LoadingSkeleton = ({ cards = 4, showMap = false, showPreStrip = false, message = 'Loading geospatial datasets...' }) => (
  <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-5 animate-pulse" aria-busy="true">
    <div className="gov-card p-5 space-y-2.5">
      <div className="h-6 w-64 bg-surface-elevated rounded" />
      <div className="h-4 w-96 max-w-full bg-surface-elevated rounded" />
    </div>
    {showPreStrip && (
      <div className="gov-card p-4 space-y-3">
        <div className="h-4 w-72 bg-surface-elevated rounded" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-surface-elevated rounded" />
          ))}
        </div>
      </div>
    )}
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(cards, 4)} gap-4`}>
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="gov-card p-4 space-y-3">
          <div className="h-3 w-28 bg-surface-elevated rounded" />
          <div className="h-7 w-24 bg-surface-elevated rounded" />
          <div className="h-3 w-40 bg-surface-elevated rounded" />
        </div>
      ))}
    </div>
    {showMap && (
      <div className="gov-card p-4">
        <div className="h-[380px] rounded bg-gov-map flex items-center justify-center">
          <span className="text-xs font-mono text-ink-secondary">{message}</span>
        </div>
      </div>
    )}
  </div>
);

/**
 * Clean Error State with clear technical detail & Retry callback
 */
export const ErrorState = ({
  title = 'Module Data Unavailable',
  message = 'Unable to load the requested dataset or analytical endpoint.',
  onRetry = null,
}) => (
  <div className="p-4 md:p-6 max-w-3xl mx-auto">
    <div className="gov-card p-6 border-l-4 border-l-gov-danger space-y-4">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-md bg-gov-danger/10 text-gov-danger shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-1 min-w-0">
          <h3 className="text-sm font-bold text-ink">{title}</h3>
          <p className="text-xs text-ink-secondary leading-relaxed break-words">{message}</p>
        </div>
      </div>
      {onRetry && (
        <div className="flex justify-end">
          <button
            onClick={onRetry}
            className="gov-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Load</span>
          </button>
        </div>
      )}
    </div>
  </div>
);

/**
 * Clean Empty State for zero-station districts or filtered table results
 */
export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No matching records found',
  description = 'Try clearing search filters or selecting another geographic extent.',
  action = null,
}) => (
  <div className="gov-card-muted p-6 text-center space-y-2.5">
    <div className="w-10 h-10 mx-auto rounded-md bg-surface border border-line flex items-center justify-center text-ink-muted">
      <Icon className="w-5 h-5" />
    </div>
    <div className="space-y-1">
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      <p className="text-xs text-ink-secondary max-w-md mx-auto">{description}</p>
    </div>
    {action && <div className="pt-1">{action}</div>}
  </div>
);
