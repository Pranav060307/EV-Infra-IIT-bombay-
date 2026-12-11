import React, { useState, useEffect, useMemo } from 'react';
import { FileText, Printer, X } from 'lucide-react';
import { getDistrictAnalysis, getCandidates, getPolicyCompliance } from '../../services/api';

export const ExecutiveDossierModal = ({ isOpen, onClose, defaultDistrict = 'Pune' }) => {
  const [selectedDistrict, setSelectedDistrict] = useState(defaultDistrict);
  const [districtDataList, setDistrictDataList] = useState([]);
  const [candidatesList, setCandidatesList] = useState([]);
  const [policyData, setPolicyData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const loadData = async () => {
      setLoading(true);
      try {
        const [distRes, candRes, polRes] = await Promise.allSettled([
          getDistrictAnalysis(),
          getCandidates({ scope: 'ALL' }),
          getPolicyCompliance(),
        ]);
        if (distRes.status === 'fulfilled' && distRes.value?.districts) {
          setDistrictDataList(distRes.value.districts);
        }
        if (candRes.status === 'fulfilled' && Array.isArray(candRes.value)) {
          setCandidatesList(candRes.value);
        }
        if (polRes.status === 'fulfilled' && polRes.value) {
          setPolicyData(polRes.value);
        }
      } catch (e) {
        console.warn('Failed to load dossier datasets:', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  const currentDistrict = useMemo(() => {
    if (!districtDataList.length) {
      return {
        district: selectedDistrict,
        total_ev: 0,
        verified_stations: 0,
        verified_charging_points: 0,
        cgi_score: 0,
        cgi_category: 'LOADING',
      };
    }
    return (
      districtDataList.find(
        (d) => (d.district || '').toLowerCase() === selectedDistrict.toLowerCase()
      ) || districtDataList[0]
    );
  }, [districtDataList, selectedDistrict]);

  const districtCandidates = useMemo(() => {
    if (!candidatesList.length) return [];
    const targetName = (currentDistrict.district || selectedDistrict).toLowerCase();
    const matched = candidatesList.filter(
      (c) => (c.district || '').toLowerCase() === targetName
    );
    return (matched.length > 0 ? matched : candidatesList).slice(0, 3);
  }, [candidatesList, currentDistrict, selectedDistrict]);

  if (!isOpen) return null;

  const activeDistrictName = currentDistrict.district || selectedDistrict;
  const hasSegBreakdown =
    currentDistrict.ev_2w !== undefined &&
    currentDistrict.ev_3w !== undefined &&
    currentDistrict.ev_4w !== undefined &&
    currentDistrict.ev_bus !== undefined;
  const estDailyMWh = hasSegBreakdown
    ? Math.round(
        ((currentDistrict.ev_2w * 30 * 0.035 * 0.15 +
          currentDistrict.ev_3w * 90 * 0.08 * 0.45 +
          currentDistrict.ev_4w * 45 * 0.16 * 0.3 +
          currentDistrict.ev_bus * 180 * 1.2 * 0.85) /
          (1000 * 0.9)) *
          10
      ) / 10
    : Math.round(((currentDistrict.total_ev || 0) * 32 * 0.16 * 0.25) / 1000 * 10) / 10;

  const urbanPct =
    policyData?.urban_evaluation?.effective_service_radius_compliance_pct ?? 4.9;
  const hwyPct =
    policyData?.expressway_evaluation?.provision_1_spacing_20km?.compliance_percentage ?? 27.3;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#0B1624]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Printable District Feasibility Dossier"
    >
      <div className="bg-surface border border-line rounded-lg shadow-panel max-w-4xl w-full flex flex-col max-h-[94vh] overflow-hidden">
        {/* Toolbar (hidden when printing) */}
        <div className="px-4 md:px-5 py-3 bg-gov-navy text-white border-b border-gov-navy-sec flex flex-wrap items-center justify-between gap-2 shrink-0 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-gov-saffron shrink-0" />
            <span className="text-xs md:text-sm font-bold font-mono uppercase tracking-wide truncate">
              District Feasibility Whitepaper Dossier
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              aria-label="Select district for dossier"
              className="bg-gov-navy-sec border border-[#2D5580] text-xs text-white rounded px-2.5 py-1.5 focus:outline-none focus:border-gov-saffron"
            >
              {districtDataList.length > 0 ? (
                districtDataList.map((d, idx) => (
                  <option key={idx} value={d.district}>
                    {d.district} District
                  </option>
                ))
              ) : (
                <option value="Pune">Pune District</option>
              )}
            </select>

            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded bg-gov-blue hover:bg-gov-interactive text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print / Save PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded border border-[#2D5580] text-[#DCE6F2] hover:text-white hover:bg-gov-navy-sec"
              aria-label="Close dossier"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Formal Printable Document Canvas (Always Crisp Paper White) */}
        <div className="p-5 md:p-8 overflow-y-auto space-y-6 flex-1 bg-white text-[#182635] font-sans print:p-0 print:m-0">
          {loading && !districtDataList.length ? (
            <div className="py-16 text-center text-xs font-mono text-[#647486]">
              Compiling audited district metrics and candidate parcels...
            </div>
          ) : (
            <>
              {/* Letterhead */}
              <div className="border-b-2 border-[#142D4E] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase font-bold tracking-widest text-[#245A83] font-mono">
                    CHARGEATLAS INDIA &bull; IIT BOMBAY TECHFEST 2026–27 EVALUATION DOSSIER
                  </div>
                  <h1 className="text-xl md:text-2xl font-bold text-[#142D4E] tracking-tight mt-0.5">
                    EV Charging Infrastructure Decision Report &mdash; {activeDistrictName}
                  </h1>
                  <div className="text-xs text-[#647486] mt-1">
                    Prepared by Team SuperNova (Sanjivani University) &bull; Engineering Decision Support Summary
                  </div>
                </div>

                <div className="sm:text-right text-[11px] font-mono text-[#647486]">
                  <div>
                    Ref: <strong className="text-[#182635]">CAI-MH-{activeDistrictName.substring(0, 3).toUpperCase()}-2026</strong>
                  </div>
                  <div>Baseline: VAHAN 4 (Oct 2024) / BEE</div>
                  <div className="text-[#13836B] font-semibold">Observed + Calculated Audit</div>
                </div>
              </div>

              {/* Section 1: District Baseline */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#142D4E] border-b border-[#DCE3EA] pb-1 font-mono">
                  1. Verified Baseline &amp; Gap Assessment ({activeDistrictName})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded bg-[#F8FAFC] border border-[#DCE3EA]">
                    <span className="text-[10px] text-[#647486] block uppercase font-mono">Registered EVs</span>
                    <span className="text-base font-bold text-[#182635] font-mono tabular-nums">
                      {(currentDistrict.total_ev || 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-[#13836B] font-mono block">Observed (VAHAN 4)</span>
                  </div>

                  <div className="p-3 rounded bg-[#F8FAFC] border border-[#DCE3EA]">
                    <span className="text-[10px] text-[#647486] block uppercase font-mono">Public Chargers</span>
                    <span className="text-base font-bold text-[#182635] font-mono tabular-nums">
                      {currentDistrict.verified_charging_points || 0} pts ({currentDistrict.verified_stations || 0} hubs)
                    </span>
                    <span className="text-[10px] text-[#13836B] font-mono block">Observed (BEE EV Yatra)</span>
                  </div>

                  <div className="p-3 rounded bg-[#F8FAFC] border border-[#DCE3EA]">
                    <span className="text-[10px] text-[#647486] block uppercase font-mono">Composite Gap Index</span>
                    <span
                      className={`text-base font-bold font-mono tabular-nums ${
                        (currentDistrict.cgi_score || 0) >= 80 ? 'text-[#C44949]' : 'text-[#245A83]'
                      }`}
                    >
                      {currentDistrict.cgi_score ?? 0} / 100
                    </span>
                    <span className="text-[10px] text-[#A57016] font-mono block">Modelled Priority Index</span>
                  </div>

                  <div className="p-3 rounded bg-[#F8FAFC] border border-[#DCE3EA]">
                    <span className="text-[10px] text-[#647486] block uppercase font-mono">Est. Public Demand</span>
                    <span className="text-base font-bold text-[#182635] font-mono tabular-nums">
                      {estDailyMWh} MWh/d
                    </span>
                    <span className="text-[10px] text-[#647486] font-mono block">
                      {hasSegBreakdown ? 'Segment-weighted @ 90% eff.' : '25% share @ 32 km/d'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: MoP Norms Scorecard */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#142D4E] border-b border-[#DCE3EA] pb-1 font-mono">
                  2. Ministry of Power (Sept 2024) Benchmarks &amp; State Reference
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-[#DCE3EA]">
                    <thead className="bg-[#F3F5F7] font-mono text-[10px] uppercase text-[#647486]">
                      <tr>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">MoP Clause</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Mandate Specification</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Audited Benchmark Status</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Planning Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE3EA]">
                      <tr>
                        <td className="py-2 px-3 font-mono font-semibold">Clause 11(1)(a)</td>
                        <td className="py-2 px-3">At least 1 charging station per 1 km &times; 1 km urban grid by FY 2029–30</td>
                        <td className="py-2 px-3 font-semibold text-[#A57016]">
                          Pune Reference: {urbanPct}% (&lt;1 km reach)
                        </td>
                        <td className="py-2 px-3">Prioritize high-density commercial &amp; transit grid infill</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono font-semibold">Clause 11(1)(b)</td>
                        <td className="py-2 px-3">At least 1 charging station every 20 km on both sides of highways</td>
                        <td className="py-2 px-3 font-semibold text-[#A57016]">
                          Samruddhi Spacing: {hwyPct}% (20 km)
                        </td>
                        <td className="py-2 px-3">Establish dual-carriageway wayside hubs at deficit interchanges</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-mono font-semibold">Clause 11(1)(c) &amp; 12(7)</td>
                        <td className="py-2 px-3">Fast charging every 100 km (&ge;2 chargers of &ge;240 kW each)</td>
                        <td className="py-2 px-3 font-semibold text-[#C44949]">0.0% Compliance (0 / 7 Blocks)</td>
                        <td className="py-2 px-3">Dedicated 33 kV utility sanction required for freight bays</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 3: Real MCDA Candidates */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#142D4E] border-b border-[#DCE3EA] pb-1 font-mono">
                  3. Preliminary Candidate Siting Parcels ({districtCandidates[0]?.district?.toLowerCase() === activeDistrictName.toLowerCase() ? activeDistrictName : `Top State Priority Reference`})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border border-[#DCE3EA]">
                    <thead className="bg-[#F3F5F7] font-mono text-[10px] uppercase text-[#647486]">
                      <tr>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Rank &amp; Parcel ID</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Location &amp; Coordinates</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Nearest Substation</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">Preliminary Status</th>
                        <th className="py-2 px-3 border-b border-[#DCE3EA]">MCDA Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE3EA]">
                      {districtCandidates.map((cand) => (
                        <tr key={cand.id}>
                          <td className="py-2 px-3 font-semibold">
                            #{cand.rank} &mdash; <span className="font-mono">{cand.id}</span>
                          </td>
                          <td className="py-2 px-3">
                            <div className="font-medium">{cand.name}</div>
                            <div className="font-mono text-[10px] text-[#647486]">
                              {cand.coordinates?.latitude?.toFixed(4)}&deg; N, {cand.coordinates?.longitude?.toFixed(4)}&deg; E
                            </div>
                          </td>
                          <td className="py-2 px-3 text-[11px]">
                            {cand.nearby_infrastructure?.nearest_substation_name || 'Survey Required'} (
                            {cand.nearby_infrastructure?.nearest_substation_distance_km ?? '?'} km)
                          </td>
                          <td className="py-2 px-3 font-mono text-[10px] text-[#A57016]">
                            Preliminary Suitability (DisCom NOC Req.)
                          </td>
                          <td className="py-2 px-3 font-mono font-bold text-[#13836B]">
                            {cand.total_mcda_score} / 100
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer Disclaimer */}
              <div className="pt-3 border-t border-[#DCE3EA] text-[10px] text-[#647486] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <strong>Disclaimer:</strong> CGI prioritization indices, demand models, and MCDA site candidates are planning support estimates only and require field DisCom/land sanction.
                </div>
                <div className="font-mono shrink-0">
                  Sources: VAHAN 4 &bull; BEE EV Yatra &bull; Census 2011 &bull; MoP 2024
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDossierModal;
