import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, AlertTriangle, ArrowLeft, Home, Map, Milestone } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4 md:p-6">
      <div className="max-w-md w-full gov-card p-6 md:p-8 text-center space-y-5 border-t-4 border-t-gov-warning">
        <div className="w-12 h-12 mx-auto rounded-lg bg-gov-warning/15 border border-gov-warning/30 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-[#A57016] dark:text-gov-saffron" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-gov-danger/10 text-gov-danger border border-gov-danger/30">
            HTTP 404 &bull; ROUTE NOT FOUND
          </span>
          <h2 className="text-xl font-bold text-ink tracking-tight">Module or Extent Not Found</h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            The requested route path does not map to an active geospatial intelligence view in ChargeAtlas India.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <button
            onClick={() => navigate(-1)}
            className="gov-btn-secondary flex items-center justify-center gap-1.5 px-3 py-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go Back</span>
          </button>
          <Link
            to="/"
            className="gov-btn-primary flex items-center justify-center gap-1.5 px-3 py-2"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Overview</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-line text-left space-y-2">
          <div className="text-[10px] font-semibold font-mono text-ink-muted uppercase tracking-wider">
            Direct Module Shortcuts
          </div>
          <div className="flex flex-col gap-1.5">
            <Link
              to="/maharashtra"
              className="flex items-center justify-between p-2 rounded bg-surface-muted border border-line hover:border-gov-interactive text-xs text-ink transition-colors"
            >
              <span className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-gov-blue" />
                <span>Maharashtra 36-District Analysis</span>
              </span>
              <span className="text-[11px] font-mono text-ink-muted">&rarr;</span>
            </Link>
            <Link
              to="/national-map"
              className="flex items-center justify-between p-2 rounded bg-surface-muted border border-line hover:border-gov-interactive text-xs text-ink transition-colors"
            >
              <span className="flex items-center gap-2">
                <Map className="w-3.5 h-3.5 text-gov-green" />
                <span>National EV Map Explorer</span>
              </span>
              <span className="text-[11px] font-mono text-ink-muted">&rarr;</span>
            </Link>
            <Link
              to="/samruddhi-corridor"
              className="flex items-center justify-between p-2 rounded bg-surface-muted border border-line hover:border-gov-interactive text-xs text-ink transition-colors"
            >
              <span className="flex items-center gap-2">
                <Milestone className="w-3.5 h-3.5 text-[#A57016]" />
                <span>Samruddhi Expressway Corridor</span>
              </span>
              <span className="text-[11px] font-mono text-ink-muted">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
