import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  X,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  ExternalLink,
  Clock,
  CheckCircle2,
  Award,
  Presentation,
} from 'lucide-react';
import { usePresentation } from '../../context/PresentationContext';

export const PITCH_SCENES = [
  {
    step: 1,
    title: '1. Problem Scope: Infrastructure-Demand Asymmetry',
    route: '/',
    durationSec: 45,
    keyMetrics: [
      { label: 'Observed EV Fleet', value: '886,752', tag: 'VAHAN 4' },
      { label: 'Districts Covered', value: '36 / 36', tag: 'Census' },
      { label: 'Public Chargers', value: '96 (25 Hubs)', tag: 'BEE EV Yatra' },
      { label: 'Unserved Districts', value: '24 / 36 (66.7%)', tag: 'Calculated' },
    ],
    teleprompter: [
      'ChargeAtlas India links MoRTH VAHAN 4 EV census records (886,752 EVs across Maharashtra) against 25 verified BEE EV Yatra public fast-charging facilities (96 charging points).',
      '24 of 36 Maharashtra districts currently record zero verified public fast-charging points, yielding a statewide gap ratio of 9,237 EVs per public charging point.',
      'Unlike consumer charger finders, this platform supports state transport authorities, urban municipal planners, and DisComs with policy compliance auditing and spatial siting.'
    ],
  },
  {
    step: 2,
    title: '2. Projected Metric GIS: Dual-UTM vs Web Mercator',
    route: '/methodology',
    durationSec: 40,
    keyMetrics: [
      { label: 'Projected CRS', value: 'UTM 43N & 44N', tag: 'EPSG:32643/44' },
      { label: 'Linear Distortion', value: '< 0.04%', tag: 'Verified' },
      { label: 'Highway Geodesy', value: 'WGS-84 Ellipsoid', tag: 'PyProj Geod' },
      { label: 'District Polygons', value: '35 Poly / 36 Tab', tag: 'Honest Scope' },
    ],
    teleprompter: [
      'Standard Web Mercator (EPSG:3857) introduces area and buffer inflation across central Indian latitudes; ChargeAtlas restricts Mercator strictly to visual tile rendering.',
      'All statutory 1 km x 1 km urban grids use UTM Zone 43N (EPSG:32643), Eastern Maharashtra uses UTM Zone 44N (EPSG:32644), and trans-zone expressways use WGS-84 ellipsoidal geodesy.',
      'The platform transparently documents geographic granularity: 35 administrative boundary polygons paired with 36 district tabular VAHAN and Census records.'
    ],
  },
  {
    step: 3,
    title: '3. 36-District Composite Charging Gap Index (CGI)',
    route: '/maharashtra',
    durationSec: 50,
    keyMetrics: [
      { label: 'State Avg CGI', value: '98.2 / 100', tag: 'Modelled Index' },
      { label: 'Pune District CGI', value: '90.4 / 100', tag: 'Top Demand Hub' },
      { label: 'Zero-Hub Districts', value: '100.0 / 100', tag: '24 Districts' },
      { label: 'Interactive Weights', value: '4 Tunable Criteria', tag: 'Live Sliders' },
    ],
    teleprompter: [
      'Our Charging Gap Index (0–100 priority scale) combines EV-to-charger congestion (35%), spatial area density (25%), per-capita availability (20%), and MoP policy shortfall (20%).',
      'Planners can dynamically vary criteria weights to stress-test regional priorities between metro congestion zones like Pune (271,790 EVs; CGI 90.4) and unserved interior districts (CGI 100.0).',
      'Multilevel accessibility buffers (1–20 km) quantify real spatial reach across the 307,660.6 km² state extent.'
    ],
  },
  {
    step: 4,
    title: '4. Pune 1 km² Urban Grid & MoP Clause 11(1)(a)',
    route: '/pune-grid',
    durationSec: 50,
    keyMetrics: [
      { label: 'Micro-Grid Cells', value: '607 Cells', tag: '1 km × 1 km' },
      { label: 'Study Area', value: '516.18 km²', tag: 'PMC + PCMC' },
      { label: 'Direct + <1 km', value: '4.94% (30 Cells)', tag: 'Calculated' },
      { label: '>5 km Deserts', value: '48.3% (293 Cells)', tag: '1.32x Circuity' },
    ],
    teleprompter: [
      'Under Ministry of Power September 2024 Guidelines Clause 11(1)(a), urban centers require at least one charging station per 1 km × 1 km grid by FY 2029–30.',
      'Across 607 UTM 43N micro-cells in Pune and Pimpri-Chinchwad, only 10 cells (1.65%) contain a station directly and 30 cells (4.94%) fall within 1 km Euclidean service radius.',
      'Applying a 1.32x urban road circuity model reveals 293 cells (48.3%) over 5 km road distance away, representing priority infill zones.'
    ],
  },
  {
    step: 5,
    title: '5. Samruddhi 701 km Corridor & Physics Trip Simulator',
    route: '/samruddhi-corridor',
    durationSec: 55,
    keyMetrics: [
      { label: 'Geodetic Alignment', value: '644.3 km (701 Stat.)', tag: 'MSRDC' },
      { label: '20 km Spacing Reach', value: '27.3% (9 / 33 Segs)', tag: 'Clause 11(1)(b)' },
      { label: '240 kW Heavy Duty', value: '0% (0 / 7 Blocks)', tag: 'Clause 11(1)(c)' },
      { label: 'Carriageway Access', value: 'Unverified Direction', tag: 'Audit Disclosure' },
    ],
    teleprompter: [
      'Along Samruddhi Mahamarg (17 interchanges, 644.3 km geodetic trace / 701 km statutory corridor), 10 verified stations lie within a 20 km buffer (8 wayside), satisfying 9 of 33 segments.',
      'Critically, zero heavy-duty >=240 kW hubs exist across all seven 100 km expressway blocks, and directional carriageway access cannot be verified from public BEE metadata.',
      'Our Route Simulator models Ghats elevation gain, thermal HVAC load, and interchange detour minutes across real Indian EV models.'
    ],
  },
  {
    step: 6,
    title: '6. Demand Sizing, Greedy MCLP Siting & Data Register',
    route: '/site-recommendations',
    durationSec: 50,
    keyMetrics: [
      { label: '2027 Base Forecast', value: '1.85M EVs / 2.86 GWh', tag: 'Modelled' },
      { label: 'Candidate Parcels', value: '23 Sites (6 Crit.)', tag: 'MCDA + MCLP' },
      { label: '+10 Hub Package', value: '62.3% Demand Cov.', tag: '₹5.2 Cr Scenario' },
      { label: 'DisCom Grid Check', value: 'Preliminary Only', tag: 'MSEDCL Review' },
    ],
    teleprompter: [
      'Transparent CAGR and OLS regression models project 1.85M EVs and ~2,861 MWh/day public charging demand by 2027 under the Base 28% growth scenario.',
      'MCDA ranks 23 siting parcels across demand, spacing, gap severity, road access, electrical proximity, and land suitability; a greedy spatial MCLP solver allocates +5/+10/+20 hub scenarios.',
      'Substation proximity indicators are strictly flagged as Preliminary Suitability pending official MSEDCL/MSETCL feeder headroom sanctions.'
    ],
  },
];

export const JuryPitchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { startPresentation, goToStep } = usePresentation();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(300);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  const currentScene = PITCH_SCENES[currentStepIndex];

  useEffect(() => {
    let interval = null;
    if (isOpen && isTimerRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, isTimerRunning, secondsRemaining]);

  const handleNext = useCallback(() => {
    setCurrentStepIndex((prev) => {
      if (prev < PITCH_SCENES.length - 1) {
        const nextIdx = prev + 1;
        navigate(PITCH_SCENES[nextIdx].route);
        return nextIdx;
      }
      return prev;
    });
  }, [navigate]);

  const handlePrev = useCallback(() => {
    setCurrentStepIndex((prev) => {
      if (prev > 0) {
        const prevIdx = prev - 1;
        navigate(PITCH_SCENES[prevIdx].route);
        return prevIdx;
      }
      return prev;
    });
  }, [navigate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleNext, handlePrev, onClose]);

  if (!isOpen) return null;

  const formatTime = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-[#0B1624]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="IIT Bombay Jury Presentation Guide"
    >
      <div className="bg-surface border border-line rounded-lg shadow-panel max-w-4xl w-full flex flex-col max-h-[92vh] overflow-hidden text-ink">
        {/* Top Header */}
        <div className="px-5 py-3.5 bg-gov-navy text-white border-b border-gov-navy-sec flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded bg-gov-saffron/20 border border-gov-saffron/40 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 text-gov-saffron" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs md:text-sm font-bold tracking-wide font-mono uppercase truncate">
                  Jury Presentation Guide &amp; Talking Points
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-gov-blue text-white">
                  Scene {currentStepIndex + 1} / {PITCH_SCENES.length}
                </span>
              </div>
              <div className="text-[11px] text-[#9FB3C8]">
                Team SuperNova &bull; Sanjivani University &bull; Techfest 2026–27
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-gov-navy-sec border border-[#2D5580] font-mono text-xs">
              <Clock className={`w-3.5 h-3.5 ${secondsRemaining < 45 ? 'text-gov-saffron' : 'text-[#7EC2EB]'}`} />
              <span className="font-bold text-white">{formatTime(secondsRemaining)}</span>
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="text-[#9FB3C8] hover:text-white ml-1"
                title={isTimerRunning ? 'Pause timer' : 'Resume timer'}
                aria-label={isTimerRunning ? 'Pause timer' : 'Resume timer'}
              >
                {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button
                onClick={() => setSecondsRemaining(300)}
                className="text-[#9FB3C8] hover:text-white"
                title="Reset to 5:00"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded border border-[#2D5580] text-[#DCE6F2] hover:text-white hover:bg-gov-navy-sec"
              aria-label="Close briefing guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-3 sm:grid-cols-6 border-b border-line bg-surface-muted text-center text-[10px] font-mono shrink-0">
          {PITCH_SCENES.map((scene, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentStepIndex(idx);
                navigate(scene.route);
              }}
              className={`py-2 px-1.5 border-r border-b sm:border-b-0 border-line last:border-r-0 truncate transition-colors ${
                currentStepIndex === idx
                  ? 'bg-gov-blue text-white font-bold'
                  : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink'
              }`}
            >
              {idx + 1}. {scene.title.split(':')[0].replace(/^\d+\.\s*/, '')}
            </button>
          ))}
        </div>

        {/* Scene Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-base md:text-lg font-bold text-ink flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gov-saffron shrink-0" />
              <span>{currentScene.title}</span>
            </h3>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  startPresentation();
                  goToStep(currentStepIndex, true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-gov-saffron/15 hover:bg-gov-saffron/25 text-[#9E6614] dark:text-gov-saffron border border-gov-saffron/40 text-xs font-semibold transition-colors"
              >
                <Presentation className="w-3.5 h-3.5" />
                <span>Dock Synchronized Bar</span>
              </button>
              <button
                onClick={() => {
                  navigate(currentScene.route);
                  onClose();
                }}
                className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                <span>Open Route</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {currentScene.keyMetrics.map((km, kIdx) => (
              <div key={kIdx} className="gov-card-muted p-3 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-ink-secondary uppercase tracking-wider font-mono truncate">
                    {km.label}
                  </span>
                </div>
                <span className="text-sm md:text-base font-bold text-ink font-mono block tabular-nums">
                  {km.value}
                </span>
                <span className="text-[9px] font-mono text-gov-blue dark:text-[#7EC2EB]">
                  {km.tag}
                </span>
              </div>
            ))}
          </div>

          <div className="gov-card p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-ink font-mono uppercase tracking-wider border-b border-line pb-2">
              <span className="flex items-center gap-1.5 text-gov-blue dark:text-[#7EC2EB]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Presenter Notes &amp; Evidence Defense
              </span>
              <span className="text-[10px] text-ink-muted">Target pacing: ~{currentScene.durationSec}s</span>
            </div>

            <div className="space-y-2.5 text-xs md:text-sm text-ink-secondary leading-relaxed">
              {currentScene.teleprompter.map((point, pIdx) => (
                <div key={pIdx} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-surface-elevated border border-line flex items-center justify-center text-[10px] font-bold text-gov-blue shrink-0 mt-0.5 font-mono">
                    {pIdx + 1}
                  </span>
                  <p className="flex-1 text-ink">{point}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3 bg-surface-muted border-t border-line flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="gov-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="text-[11px] text-ink-muted font-mono hidden sm:block">
            Arrow Keys: Navigate &bull; Esc: Close
          </div>

          {currentStepIndex < PITCH_SCENES.length - 1 ? (
            <button
              onClick={handleNext}
              className="gov-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <span>Next Scene</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-gov-green hover:bg-[#0F6E59] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Done</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JuryPitchModal;
