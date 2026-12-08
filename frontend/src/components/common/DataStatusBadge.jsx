import React from 'react';
import { Server, AlertCircle, Globe, HardDrive } from 'lucide-react';

/**
 * Honest Platform Environment & Data Mode Pill
 * Accurately differentiates Static Edge CDN, Local SQLite API, Live PostGIS, and Synthetic Demo Mode.
 */
export const DataStatusBadge = ({ isSynthetic = false, backendStatus = null }) => {
  const engineName = backendStatus?.database?.engine?.toLowerCase?.() || '';
  const serviceName = backendStatus?.service || '';
  const isPostGIS = engineName.includes('postgres') && backendStatus?.database?.postgis_enabled;
  const isSqlite = engineName.includes('sqlite');
  const isStaticEdge =
    !isPostGIS &&
    !isSqlite &&
    (serviceName.toLowerCase().includes('cdn') || backendStatus?.data_mode?.active_mode !== undefined);

  if (isSynthetic) {
    return (
      <div
        title="Synthetic sandbox records are isolated from verified observational datasets."
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold font-mono bg-gov-saffron/20 text-[#FFD98E] border border-gov-saffron/40"
      >
        <AlertCircle className="w-3.5 h-3.5 text-gov-saffron" />
        <span>SYNTHETIC SANDBOX</span>
      </div>
    );
  }

  let label = 'STATIC EDGE SNAPSHOT';
  let Icon = Globe;
  let tooltip = 'Serving audited precomputed JSON snapshots via static CDN with deterministic client analytical engines.';

  if (isPostGIS) {
    label = 'POSTGIS + FASTAPI';
    Icon = Server;
    tooltip = 'Connected to PostgreSQL + PostGIS spatial backend API.';
  } else if (isSqlite) {
    label = 'FASTAPI + SQLITE';
    Icon = HardDrive;
    tooltip = 'Connected to local FastAPI backend running on SQLite dev storage.';
  } else if (isStaticEdge) {
    label = 'STATIC EDGE CDN';
    Icon = Globe;
  }

  return (
    <div
      title={tooltip}
      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold font-mono bg-gov-navy-sec text-[#DCE6F2] border border-[#2D5580]"
    >
      <Icon className="w-3.5 h-3.5 text-gov-saffron shrink-0" />
      <span>{label}</span>
    </div>
  );
};

export default DataStatusBadge;
