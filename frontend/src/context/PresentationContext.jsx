import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Verified Competition Presentation Flow (Part 13)
 * Synchronized directly with real routes and observed/audited JSON datasets.
 */
export const PRESENTATION_STEPS = [
  {
    id: 1,
    durationSec: 45,
    title: 'National & State Problem Scope',
    route: '/',
    module: 'Overview Dashboard',
    classification: 'OBSERVED + CALCULATED',
    talkingPoints: [
      'Maharashtra leads VAHAN 4 census records with 886,752 registered EVs across 36 districts, served by only 25 verified BEE EV Yatra public fast-charging hubs (96 charging points).',
      '24 of 36 Maharashtra districts (~66.7%) contain zero verified public fast-charging stations.',
      'This produces an acute state-wide average ratio of 9,237 EVs per public charging point versus planning deficits across Tier-2 and rural corridors.'
    ],
    keyMetrics: [
      { label: 'Cumulative EV Fleet', value: '886,752 EVs', badge: 'Observed' },
      { label: 'Verified Public Points', value: '96 (25 Hubs)', badge: 'Observed' },
      { label: 'Unserved Districts', value: '24 / 36 (66.7%)', badge: 'Calculated' },
    ],
  },
  {
    id: 2,
    durationSec: 55,
    title: 'District Gap & Policy Benchmarks',
    route: '/maharashtra',
    module: 'Maharashtra 36-District Analysis',
    classification: 'CALCULATED + MODELLED',
    talkingPoints: [
      'Every station is spatially joined to administrative polygons in GeoPandas; CGI scores combine EV ratio, spatial density, per-capita access, and MoP Sept 2024 norms.',
      'Interactive weight sliders let state transport planners inspect how policy priorities shift rankings between dense metro districts and zero-charger corridors.',
      'Click any district (e.g., Pune, Nashik, Gadchiroli) to drill into local fleet split and multi-level accessibility buffers.'
    ],
    keyMetrics: [
      { label: 'State Avg CGI Score', value: '98.2 / 100', badge: 'Modelled' },
      { label: 'Polygons / Tabular Scope', value: '35 Poly / 36 Tab', badge: 'Official' },
      { label: 'Highest Fleet Gap Hub', value: 'Pune (271,790 EVs)', badge: 'Observed' },
    ],
  },
  {
    id: 3,
    durationSec: 55,
    title: 'Pune Urban 1 km² Micro-Grid',
    route: '/pune-grid',
    module: 'Pune Urban Analysis',
    classification: 'CALCULATED + OFFICIAL',
    talkingPoints: [
      'PMC & PCMC (516.18 km²) are tessellated into 607 metric 1 km × 1 km cells in projected UTM Zone 43N (EPSG:32643).',
      'MoP Sept 2024 Clause 11(1)(a) targets 1 station per 1 km² grid by 2030: currently only 10 cells (1.65%) contain a station directly, and 30 cells (4.94%) lie within 1 km Euclidean reach.',
      '577 cells (95.06%) exceed 1 km Euclidean proximity, with 293 cells (48.3%) categorized as >5 km charging deserts.'
    ],
    keyMetrics: [
      { label: 'UTM 43N Micro-Grid', value: '607 Cells (1 km²)', badge: 'Calculated' },
      { label: 'MoP <=1 km Reach', value: '4.94% (30 Cells)', badge: 'Calculated' },
      { label: '>5 km Desert Cells', value: '48.3% (293 Cells)', badge: 'Modelled' },
    ],
  },
  {
    id: 4,
    durationSec: 50,
    title: 'Samruddhi Expressway Corridor Audit',
    route: '/samruddhi-corridor',
    module: 'Samruddhi Mahamarg Corridor',
    classification: 'CALCULATED + UNVERIFIED ACCESS',
    talkingPoints: [
      'Trans-UTM expressway alignment spanning Zones 43N & 44N measured using WGS-84 ellipsoidal geodesy (644.3 km geodetic trace / 701 km statutory corridor across 17 interchanges).',
      '10 stations fall within a 20 km buffer (8 wayside), satisfying 9 of 33 segments (27.3%) for general proximity — yet 0 hubs meet >=240 kW HDV compliance.',
      'Crucial engineering honesty: directional northbound/southbound carriageway accessibility remains unverified without exit detours.'
    ],
    keyMetrics: [
      { label: 'Geodetic Alignment', value: '644.3 km (701 Stat.)', badge: 'Official' },
      { label: '20 km Segment Coverage', value: '9 / 33 (27.3%)', badge: 'Calculated' },
      { label: 'Heavy-Duty 240 kW', value: '0 / 7 (0.0%)', badge: 'Calculated' },
    ],
  },
  {
    id: 5,
    durationSec: 55,
    title: '2027/2030 Demand & Smart Siting',
    route: '/site-recommendations',
    module: 'Site Recommender & Forecasting',
    classification: 'MODELLED + SCENARIO + PRELIMINARY',
    talkingPoints: [
      'Parametric CAGR & OLS models project Maharashtra EV demand reaching 1.85M vehicles (2,861 MWh/day) by 2027 under Base 28% CAGR scenarios.',
      'MCDA scores 23 candidate siting parcels across 6 weighted criteria; greedy MCLP solves optimal rollout packages (+5, +10, +20 hubs covering 39.7% to 93.7% of candidate demand).',
      'Electrical substation proximity metrics are explicitly disclaimed as Preliminary Suitability pending formal MSEDCL/MSETCL feeder capacity approval.'
    ],
    keyMetrics: [
      { label: '2027 Base Fleet Proj.', value: '1.85M EVs (2.86 GWh/d)', badge: 'Modelled' },
      { label: 'MCLP +10 Hub Scenario', value: '62.3% Coverage (₹5.2 Cr)', badge: 'Scenario' },
      { label: 'Grid Feasibility Status', value: 'MSEDCL Review Req.', badge: 'Preliminary' },
    ],
  },
  {
    id: 6,
    durationSec: 40,
    title: 'Data Provenance & Engineering Simulators',
    route: '/data-management',
    module: 'Data Provenance & Simulators',
    classification: 'TRANSPARENCY & VERIFICATION',
    talkingPoints: [
      'Every dataset is cataloged with source organization, CRS, SHA-256 verification status, quality score, and explicit limitations.',
      'Upload/validation pipelines isolate synthetic sandbox tests from observed government records using RapidFuzz + 100 m Haversine deduplication.',
      'Interactive Highway Physics Simulator and Erlang-C Grid Queueing models demonstrate corridor dispatch engineering.'
    ],
    keyMetrics: [
      { label: 'Registered Sources', value: '8 Core Registers', badge: 'Official' },
      { label: 'Physics & Queue Engines', value: '2 Live Simulators', badge: 'Modelled' },
      { label: 'Backend Regression Tests', value: '45 / 45 Verified', badge: 'Audit' },
    ],
  },
];

const PresentationContext = createContext({
  isActive: false,
  isExpanded: false,
  currentStepIdx: 0,
  elapsedSeconds: 0,
  startPresentation: () => {},
  stopPresentation: () => {},
  toggleExpanded: () => {},
  goToStep: () => {},
  nextStep: () => {},
  prevStep: () => {},
});

export const PresentationProvider = ({ children }) => {
  const navigate = useNavigate();
  const [isActive, setIsActive] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  const goToStep = useCallback(
    (idx, shouldNavigate = true) => {
      const clamped = Math.max(0, Math.min(PRESENTATION_STEPS.length - 1, idx));
      setCurrentStepIdx(clamped);
      if (shouldNavigate) {
        navigate(PRESENTATION_STEPS[clamped].route);
      }
    },
    [navigate]
  );

  const startPresentation = useCallback(() => {
    setIsActive(true);
    setIsExpanded(true);
    setCurrentStepIdx(0);
    setElapsedSeconds(0);
    navigate(PRESENTATION_STEPS[0].route);
  }, [navigate]);

  const stopPresentation = useCallback(() => {
    setIsActive(false);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStepIdx < PRESENTATION_STEPS.length - 1) {
      goToStep(currentStepIdx + 1, true);
    }
  }, [currentStepIdx, goToStep]);

  const prevStep = useCallback(() => {
    if (currentStepIdx > 0) {
      goToStep(currentStepIdx - 1, true);
    }
  }, [currentStepIdx, goToStep]);

  // Keyboard navigation while presentation mode is active (ignores inputs/selects)
  useEffect(() => {
    if (!isActive) return;
    const handleKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') nextStep();
      else if (e.key === 'ArrowLeft') prevStep();
      else if (e.key === 'Escape') stopPresentation();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isActive, nextStep, prevStep, stopPresentation]);

  return (
    <PresentationContext.Provider
      value={{
        isActive,
        isExpanded,
        currentStepIdx,
        elapsedSeconds,
        startPresentation,
        stopPresentation,
        toggleExpanded: () => setIsExpanded((v) => !v),
        goToStep,
        nextStep,
        prevStep,
      }}
    >
      {children}
    </PresentationContext.Provider>
  );
};

export const usePresentation = () => useContext(PresentationContext);
export default PresentationContext;
