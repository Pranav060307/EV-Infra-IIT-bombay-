import React from 'react';
import {
  Presentation,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  X,
  Clock,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePresentation, PRESENTATION_STEPS } from '../../context/PresentationContext';

/**
 * Synchronized 5-Minute Jury Presentation Bar (Phase 10 Part 13)
 * Docks cleanly inside the workspace without blocking live maps/controls.
 */
export const PresentationBar = () => {
  const navigate = useNavigate();
  const {
    isActive,
    isExpanded,
    currentStepIdx,
    elapsedSeconds,
    stopPresentation,
    toggleExpanded,
    goToStep,
    nextStep,
    prevStep,
  } = usePresentation();

  if (!isActive) return null;

  const step = PRESENTATION_STEPS[currentStepIdx];
  const remaining = Math.max(0, 300 - elapsedSeconds);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formattedRemaining = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <aside
      aria-label="Competition Presentation Companion"
      className="sticky bottom-3 z-40 mx-3 md:mx-6 my-3 rounded-lg bg-gov-navy text-white border border-[#2D5580] shadow-panel print:hidden"
    >
      {/* Top Control Strip */}
      <div className="px-3 md:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-gov-navy-sec">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded bg-gov-saffron/20 border border-gov-saffron/40 shrink-0">
            <Presentation className="w-4 h-4 text-gov-saffron" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-gov-blue text-white font-semibold">
                JURY FLOW {currentStepIdx + 1}/{PRESENTATION_STEPS.length}
              </span>
              <span className="text-xs md:text-sm font-semibold truncate">
                {step.title}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded bg-gov-navy-sec border border-[#2D5580] font-mono text-[11px]"
            title="5-Minute Competition Pitch Timer"
          >
            <Clock className="w-3.5 h-3.5 text-gov-saffron" />
            <span className={remaining < 45 ? 'text-gov-saffron font-bold' : 'text-[#DCE6F2]'}>
              {formattedRemaining}
            </span>
          </div>

          <button
            onClick={prevStep}
            disabled={currentStepIdx === 0}
            className="p-1.5 rounded border border-[#2D5580] bg-gov-navy-sec text-white disabled:opacity-40 hover:bg-gov-blue transition-colors"
            title="Previous step (Left Arrow)"
            aria-label="Previous presentation step"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextStep}
            disabled={currentStepIdx === PRESENTATION_STEPS.length - 1}
            className="px-2.5 py-1 rounded bg-gov-blue hover:bg-gov-interactive text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 transition-colors"
            title="Next step (Right Arrow)"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleExpanded}
            className="p-1.5 rounded border border-[#2D5580] bg-gov-navy-sec text-[#DCE6F2] hover:text-white transition-colors"
            title={isExpanded ? 'Collapse talking points' : 'Expand talking points'}
            aria-label="Toggle talking points"
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          <button
            onClick={stopPresentation}
            className="p-1.5 rounded border border-[#2D5580] bg-gov-navy-sec text-[#DCE6F2] hover:text-white hover:bg-gov-danger/40 transition-colors"
            title="Exit Presentation Mode (Esc)"
            aria-label="Exit presentation mode"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stepper Pills */}
      <div className="px-3 md:px-4 py-1.5 bg-[#0F243F] flex items-center gap-1.5 overflow-x-auto">
        {PRESENTATION_STEPS.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => goToStep(idx, true)}
            className={`px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap transition-colors ${
              idx === currentStepIdx
                ? 'bg-gov-saffron text-gov-navy font-bold'
                : idx < currentStepIdx
                ? 'bg-gov-green/30 text-[#9FEAD6] border border-gov-green/40'
                : 'bg-gov-navy-sec text-[#B3C2D1] hover:text-white'
            }`}
          >
            {idx + 1}. {s.module}
          </button>
        ))}
      </div>

      {/* Expandable Talking Points & Verified Facts */}
      {isExpanded && (
        <div className="p-3 md:p-4 grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs">
          <div className="lg:col-span-2 space-y-1.5">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-gov-saffron">
              <span>Presenter Script • {step.classification}</span>
              <span className="text-[#8996A5]">• Use Arrow Keys / ESC</span>
            </div>
            <ul className="space-y-1 text-[#E6EEF6]">
              {step.talkingPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-gov-saffron shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t lg:border-t-0 lg:border-l border-gov-navy-sec pt-2.5 lg:pt-0 lg:pl-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#9FB3C8]">
                Verified Slide Anchor Figures
              </span>
              <button
                onClick={() => navigate(step.route)}
                className="text-[10px] font-mono text-gov-saffron hover:underline inline-flex items-center gap-1"
              >
                <span>Focus Route</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
              {step.keyMetrics.map((km, i) => (
                <div
                  key={i}
                  className="px-2.5 py-1.5 rounded bg-gov-navy-sec border border-[#2D5580] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#9FB3C8] truncate">{km.label}</div>
                    <div className="font-mono font-semibold text-white text-xs truncate">
                      {km.value}
                    </div>
                  </div>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#142D4E] text-gov-saffron shrink-0">
                    {km.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default PresentationBar;
