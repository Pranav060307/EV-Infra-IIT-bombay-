import React from 'react';

export const Footer = ({ backendStatus = null }) => {
  const engineName = backendStatus?.database?.engine?.toLowerCase?.() || '';
  const serviceName = backendStatus?.service || '';

  let runtimeText = 'Static Edge JSON Mode Active';
  let statusDotClass = 'bg-gov-blue';
  if (engineName.includes('postgres') && backendStatus?.database?.postgis_enabled) {
    runtimeText = 'FastAPI + PostgreSQL/PostGIS Connected';
    statusDotClass = 'bg-gov-green';
  } else if (engineName.includes('sqlite')) {
    runtimeText = 'FastAPI + SQLite Local Dev API';
    statusDotClass = 'bg-gov-saffron';
  } else if (serviceName.toLowerCase().includes('cdn')) {
    runtimeText = 'Vercel Static Edge CDN (Audited Snapshots)';
    statusDotClass = 'bg-gov-green';
  }

  return (
    <footer className="min-h-[40px] py-2.5 px-4 md:px-6 border-t border-line bg-surface flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2 text-[11px] text-ink-secondary font-mono print:hidden">
      <div className="truncate max-w-full min-w-0">
        ChargeAtlas India &bull; National EV Infrastructure Intelligence &amp; Planning Platform &bull; Techfest 2026–27 IIT Bombay
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 max-w-full">
        <span>Team SuperNova (Sanjivani University)</span>
        <span className="hidden sm:inline text-ink-muted">&bull;</span>
        <span className="inline-flex items-center gap-1.5 text-ink font-medium">
          <span className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`} />
          {runtimeText}
        </span>
      </div>
    </footer>
  );
};

export default Footer;
