import React, { useState, useMemo } from 'react';
import {
  Sun,
  Zap,
  Truck,
  Clock,
  ShieldCheck,
  Gauge,
} from 'lucide-react';
import {
  calculateStationQueue,
  calculateSolarCanopyBESS,
  calculateV2GPeakShaving,
  calculateFreightMCS,
} from '../services/cleanEnergyEngine';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';

export const GridAndCleanEnergyPage = () => {
  const [activeTab, setActiveTab] = useState('queuing');

  // Tab 1: Erlang-C Queueing
  const [arrivalRate, setArrivalRate] = useState(10);
  const [chargerPower, setChargerPower] = useState(60);
  const [gunCount, setGunCount] = useState(4);
  const [batterySize, setBatterySize] = useState(45);

  // Tab 2: Solar Canopy + BESS
  const [canopyFootprintM2, setCanopyFootprintM2] = useState(1200);
  const [bessCapacity, setBessCapacity] = useState(250);
  const [dailyStationKWh, setDailyStationKWh] = useState(1800);
  const [tariffRate, setTariffRate] = useState(9.5);

  // Tab 3: V2G Peak Shaving
  const [v2gRegion, setV2gRegion] = useState('Pune Agglomeration');
  const [v2gFleetSize, setV2gFleetSize] = useState(52890);
  const [participationPct, setParticipationPct] = useState(12);
  const [dischargeDepthPct, setDischargeDepthPct] = useState(12);

  // Tab 4: Heavy-Duty Freight MCS
  const [truckCorridor, setTruckCorridor] = useState('Samruddhi Mahamarg (Nagpur–Mumbai)');
  const [dailyTrucks, setDailyTrucks] = useState(220);
  const [mcsPowerKW, setMcsPowerKW] = useState(1200);

  const avgSessionEnergyKWh = Math.round(batterySize * 0.65);

  const queueResult = useMemo(() => {
    return calculateStationQueue({
      arrivalRatePerHour: arrivalRate,
      numChargers: gunCount,
      chargerPowerKW: chargerPower,
      avgSessionEnergyKWh,
      maxQueueSlots: 12,
    });
  }, [arrivalRate, gunCount, chargerPower, avgSessionEnergyKWh]);

  const solarResult = useMemo(() => {
    return calculateSolarCanopyBESS({
      canopyAreaM2: canopyFootprintM2,
      bessCapacityKWh: bessCapacity,
      dailyStationDemandKWh: dailyStationKWh,
      commercialTariffPerKWh: tariffRate,
    });
  }, [canopyFootprintM2, bessCapacity, dailyStationKWh, tariffRate]);

  const v2gResult = useMemo(() => {
    return calculateV2GPeakShaving({
      regionName: v2gRegion,
      totalEv4WCount: v2gFleetSize,
      v2gParticipationPct: participationPct,
      maxDischargeDoDPct: dischargeDepthPct,
    });
  }, [v2gRegion, v2gFleetSize, participationPct, dischargeDepthPct]);

  const freightLengthKm = truckCorridor.includes('NH-48') ? 380.0 : 701.0;

  const freightResult = useMemo(() => {
    return calculateFreightMCS({
      corridorName: truckCorridor,
      dailyFreightTrucks: dailyTrucks,
      corridorLengthKm: freightLengthKm,
      truckBatteryKWh: 540.0,
      mcsPowerKW,
    });
  }, [truckCorridor, dailyTrucks, freightLengthKm, mcsPowerKW]);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Grid Impact, Clean Energy & Station Queueing Modeler"
        subtitle="Analytical capacity modeling via M/M/c/K Erlang-C queue wait latency, Solar PV Canopy + LFP BESS peak-shaving economics (CRF WACC 8.5%), V2G urban transformer relief, and Megawatt Charging (MCS) corridor planning."
        scope="DisCom Feeder Sizing & Station Engineering"
        sourceLabel="MSEDCL HT Tariff Reference, MNRE Irradiance, CEA Emission Factor"
        freshness="Engineering Model v1.0"
        sourceType="MODELLED"
        badges={<ProvenanceBadge type="SCENARIO" compact />}
        actions={
          <div className="flex flex-wrap items-center gap-1.5 bg-surface p-1 rounded border border-line text-xs">
            {[
              { id: 'queuing', label: 'Erlang-C Queueing', icon: Clock },
              { id: 'solar', label: 'Solar + BESS', icon: Sun },
              { id: 'v2g', label: 'V2G Peak Shaving', icon: Zap },
              { id: 'freight', label: 'Freight MCS', icon: Truck },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1.5 rounded font-medium inline-flex items-center gap-1.5 transition-colors ${
                    activeTab === t.id
                      ? 'bg-gov-blue text-white'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      {/* TAB 1: ERLANG-C QUEUEING */}
      {activeTab === 'queuing' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="gov-card p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="text-xs font-bold text-ink uppercase font-mono flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-gov-blue" />
                M/M/c/K Queue Controls
              </span>
              <ProvenanceBadge type="MODELLED" compact />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Arrival Rate (&lambda;)</span>
                <span className="font-mono font-bold text-ink">{arrivalRate} EVs / hr</span>
              </div>
              <input
                type="range"
                min="2"
                max="25"
                step="1"
                value={arrivalRate}
                onChange={(e) => setArrivalRate(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Parallel Charging Bays (c)</span>
                <span className="font-mono font-bold text-gov-blue">{gunCount} bays</span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                step="1"
                value={gunCount}
                onChange={(e) => setGunCount(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ink-secondary font-medium">Rated Power per Bay</label>
              <div className="grid grid-cols-4 gap-1">
                {[30, 60, 120, 240].map((kw) => (
                  <button
                    key={kw}
                    onClick={() => setChargerPower(kw)}
                    className={`py-1.5 text-[11px] font-mono rounded border transition-colors ${
                      chargerPower === kw
                        ? 'bg-gov-blue text-white border-gov-blue font-semibold'
                        : 'bg-surface-muted border-line text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {kw} kW
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Avg Vehicle Battery</span>
                <span className="font-mono font-bold text-ink">{batterySize} kWh ({avgSessionEnergyKWh} kWh session)</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                step="5"
                value={batterySize}
                onChange={(e) => setBatterySize(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div
              className={`gov-card p-4 border-l-4 flex flex-wrap items-center justify-between gap-3 ${
                queueResult.queueMetrics.statusType === 'critical'
                  ? 'border-l-gov-danger'
                  : queueResult.queueMetrics.statusType === 'warning'
                  ? 'border-l-gov-warning'
                  : 'border-l-gov-green'
              }`}
            >
              <div>
                <div className="text-sm font-bold text-ink">{queueResult.queueMetrics.status}</div>
                <div className="text-xs text-ink-secondary font-mono mt-0.5">
                  Traffic Intensity (&rho;): {queueResult.queueMetrics.utilizationRho} &bull; Bay Utilization: {queueResult.queueMetrics.effectiveUtilizationPct}%
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="text-[10px] uppercase text-ink-muted">Target Capacity Floor</div>
                <div className="font-bold text-gov-blue">
                  {queueResult.expansionRecommendation.optimalTargetChargers} Dispensers
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                title="Wait Probability"
                value={`${queueResult.queueMetrics.probabilityOfWaitPct}%`}
                subtitle="P(delay > 0)"
                icon={Clock}
                sourceType="MODELLED"
              />
              <MetricCard
                title="Avg Queue Wait"
                value={queueResult.queueMetrics.avgWaitMinutes}
                unit="min"
                subtitle="Expected line delay"
                icon={Gauge}
                alertType={queueResult.queueMetrics.avgWaitMinutes > 15 ? 'danger' : 'success'}
                sourceType="MODELLED"
              />
              <MetricCard
                title="Charge Duration"
                value={queueResult.serviceProfile.avgChargeDurationMinutes}
                unit="min"
                subtitle={`${avgSessionEnergyKWh} kWh @ 90% eff.`}
                icon={Zap}
                sourceType="CALCULATED"
              />
              <MetricCard
                title="Total Turnaround"
                value={queueResult.queueMetrics.totalTurnaroundMinutes}
                unit="min"
                subtitle={`Max ${queueResult.serviceProfile.maxStationCapacityVehiclesHr} EV/hr`}
                icon={ShieldCheck}
                alertType="success"
                sourceType="MODELLED"
              />
            </div>

            <div className="gov-card p-4 text-xs text-ink-secondary space-y-1.5">
              <div className="font-bold text-ink">Capacity Sizing Recommendation</div>
              <p>{queueResult.expansionRecommendation.advice}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SOLAR + BESS */}
      {activeTab === 'solar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="gov-card p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="text-xs font-bold text-ink uppercase font-mono flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-gov-saffron" />
                Solar Canopy &amp; BESS Sizing
              </span>
              <ProvenanceBadge type="SCENARIO" compact />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Canopy Footprint</span>
                <span className="font-mono font-bold text-ink">{canopyFootprintM2} m&sup2;</span>
              </div>
              <input
                type="range"
                min="300"
                max="3000"
                step="100"
                value={canopyFootprintM2}
                onChange={(e) => setCanopyFootprintM2(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">LFP BESS Storage</span>
                <span className="font-mono font-bold text-ink">{bessCapacity} kWh</span>
              </div>
              <input
                type="range"
                min="50"
                max="600"
                step="25"
                value={bessCapacity}
                onChange={(e) => setBessCapacity(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Daily Station Load</span>
                <span className="font-mono font-bold text-ink">{dailyStationKWh} kWh</span>
              </div>
              <input
                type="range"
                min="600"
                max="3600"
                step="100"
                value={dailyStationKWh}
                onChange={(e) => setDailyStationKWh(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">MSEDCL HT Tariff</span>
                <span className="font-mono font-bold text-gov-blue">&#8377;{tariffRate.toFixed(2)} / kWh</span>
              </div>
              <input
                type="range"
                min="7.5"
                max="12.5"
                step="0.5"
                value={tariffRate}
                onChange={(e) => setTariffRate(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                title="Solar PV Array"
                value={solarResult.systemSizing.solarKWp}
                unit="kWp"
                subtitle={`${solarResult.systemSizing.dailySolarYieldKWh} kWh/d yield`}
                icon={Sun}
                alertType="warning"
                sourceType="MODELLED"
              />
              <MetricCard
                title="Dynamic CRF LCOE"
                value={`₹${solarResult.economics.levelizedCostPerKWh}`}
                unit="/ kWh"
                subtitle={`vs ₹${tariffRate.toFixed(2)} Grid Tariff`}
                icon={Zap}
                alertType="success"
                sourceType="MODELLED"
              />
              <MetricCard
                title="Net Annual Savings"
                value={`₹${solarResult.economics.annualSavingsLakhs}`}
                unit="Lakh/yr"
                subtitle={`Payback: ${solarResult.economics.paybackYears} yrs`}
                icon={Gauge}
                sourceType="SCENARIO"
              />
              <MetricCard
                title="Annual CO2 Abated"
                value={solarResult.environmental.annualCO2AbatedTonnes}
                unit="tCO2/yr"
                subtitle="CEA 0.82 kg/kWh grid factor"
                icon={ShieldCheck}
                alertType="success"
                sourceType="CALCULATED"
              />
            </div>

            <div className="gov-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-ink">CapEx &amp; Evening Peak Self-Sufficiency Breakdown</h3>
                <span className="text-xs font-mono font-bold text-gov-blue">
                  Total CapEx: &#8377;{solarResult.economics.totalCapexLakhs} Lakhs
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="gov-card-muted p-3">
                  <div className="text-ink-muted font-mono text-[10px] uppercase">Solar PV CapEx</div>
                  <div className="text-base font-bold font-mono text-ink mt-1">&#8377;{solarResult.economics.solarCapexLakhs} L</div>
                  <div className="text-[10px] text-ink-muted">&#8377;42,000 / kWp benchmark</div>
                </div>
                <div className="gov-card-muted p-3">
                  <div className="text-ink-muted font-mono text-[10px] uppercase">BESS CapEx</div>
                  <div className="text-base font-bold font-mono text-ink mt-1">&#8377;{solarResult.economics.bessCapexLakhs} L</div>
                  <div className="text-[10px] text-ink-muted">&#8377;22,000 / kWh LFP bank</div>
                </div>
                <div className="gov-card-muted p-3">
                  <div className="text-ink-muted font-mono text-[10px] uppercase">Green Self-Sufficiency</div>
                  <div className="text-base font-bold font-mono text-gov-green mt-1">
                    {solarResult.environmental.greenSelfSufficiencyPct}%
                  </div>
                  <div className="text-[10px] text-ink-muted">Peak + Daytime share</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: V2G PEAK SHAVING */}
      {activeTab === 'v2g' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="gov-card p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="text-xs font-bold text-ink uppercase font-mono flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-gov-green" />
                V2G Virtual Power Plant
              </span>
              <ProvenanceBadge type="SCENARIO" compact />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ink-secondary font-medium">Urban Cluster</label>
              <select
                value={v2gRegion}
                onChange={(e) => {
                  const r = e.target.value;
                  setV2gRegion(r);
                  if (r === 'Pune Agglomeration') setV2gFleetSize(52890);
                  else if (r === 'Mumbai MMR') setV2gFleetSize(68400);
                  else setV2gFleetSize(18500);
                }}
                className="gov-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="Pune Agglomeration">Pune Agglomeration (52,890 4W EVs)</option>
                <option value="Mumbai MMR">Mumbai MMR (68,400 4W EVs)</option>
                <option value="Nagpur NMC">Nagpur Municipal (18,500 4W EVs)</option>
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Fleet Participation</span>
                <span className="font-mono font-bold text-gov-green">{participationPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={participationPct}
                onChange={(e) => setParticipationPct(Number(e.target.value))}
                className="w-full accent-gov-green cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Max Daily Discharge (DoD)</span>
                <span className="font-mono font-bold text-ink">{dischargeDepthPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="25"
                step="1"
                value={dischargeDepthPct}
                onChange={(e) => setDischargeDepthPct(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                title="Enrolled 4W Fleet"
                value={v2gResult.enrolledVehicles.toLocaleString()}
                unit="EVs"
                subtitle={`${participationPct}% participation`}
                icon={Zap}
                sourceType="SCENARIO"
              />
              <MetricCard
                title="3-Hr Dispatchable Power"
                value={v2gResult.gridImpact.sustainablePowerMW}
                unit="MW"
                subtitle={`${v2gResult.gridImpact.totalDispatchableMWh} MWh stored`}
                icon={Gauge}
                alertType="success"
                sourceType="MODELLED"
              />
              <MetricCard
                title="Evening Peak Relief"
                value={`${v2gResult.gridImpact.peakReliefPct}%`}
                subtitle={`${v2gResult.gridImpact.equivalent11kVFeedersRelieved} 11kV feeders`}
                icon={ShieldCheck}
                sourceType="MODELLED"
              />
              <MetricCard
                title="Deferred CapEx Est."
                value={`₹${v2gResult.gridImpact.deferredSubstationCapexCrores}`}
                unit="Cr"
                subtitle={`OpEx save: ₹${v2gResult.gridImpact.annualPeakerOpSavingsCrores} Cr/yr`}
                icon={Sun}
                alertType="warning"
                sourceType="SCENARIO"
              />
            </div>

            <div className="gov-card p-4 text-xs text-ink-secondary leading-relaxed">
              <strong className="text-ink">Transformer Relief Analysis:</strong> Aggregating {v2gResult.enrolledVehicles.toLocaleString()} connected 4-wheelers in {v2gRegion} supplies up to <strong className="text-gov-green font-mono">{v2gResult.gridImpact.sustainablePowerMW} MW</strong> across the 3-hour evening DisCom peak, reducing peaker generation needs by roughly {v2gResult.gridImpact.peakReliefPct}%.
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FREIGHT MCS */}
      {activeTab === 'freight' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="gov-card p-4 space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="text-xs font-bold text-ink uppercase font-mono flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-gov-blue" />
                Heavy-Duty MCS Controls
              </span>
              <span className="text-[10px] font-mono text-ink-muted">Cl. 11(1)(c) &amp; 12(7)</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ink-secondary font-medium">Freight Corridor</label>
              <select
                value={truckCorridor}
                onChange={(e) => setTruckCorridor(e.target.value)}
                className="gov-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="Samruddhi Mahamarg (Nagpur–Mumbai)">Samruddhi Mahamarg (701 km)</option>
                <option value="NH-48 Golden Quadrilateral (Mumbai–Pune–Kolhapur)">NH-48 Corridor (380 km)</option>
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary">Daily e-HDV Traffic</span>
                <span className="font-mono font-bold text-gov-blue">{dailyTrucks} trucks</span>
              </div>
              <input
                type="range"
                min="50"
                max="600"
                step="10"
                value={dailyTrucks}
                onChange={(e) => setDailyTrucks(Number(e.target.value))}
                className="w-full accent-gov-blue cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ink-secondary font-medium">Dispenser Tier</label>
              <div className="grid grid-cols-2 gap-2">
                {[750, 1200].map((p) => (
                  <button
                    key={p}
                    onClick={() => setMcsPowerKW(p)}
                    className={`py-1.5 text-xs font-mono rounded border transition-colors ${
                      mcsPowerKW === p
                        ? 'bg-gov-blue text-white border-gov-blue font-semibold'
                        : 'bg-surface-muted border-line text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {p === 1200 ? '1.2 MW MCS' : '750 kW Dual'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <MetricCard
                title="100 km Interval Hubs"
                value={freightResult.numCorridorHubs}
                unit="hubs"
                subtitle={`${freightLengthKm} km corridor`}
                icon={Truck}
                sourceType="CALCULATED"
              />
              <MetricCard
                title="Peak Load / Hub"
                value={freightResult.energyLogistics.peakDemandPerHubMW}
                unit="MW"
                subtitle={`${freightResult.energyLogistics.requiredMCSBaysPerHub} MCS bays/hub`}
                icon={Zap}
                alertType="warning"
                sourceType="MODELLED"
              />
              <MetricCard
                title="Estimated Dwell"
                value={freightResult.energyLogistics.estimatedChargeDurationMinutes}
                unit="min"
                subtitle="65% of 540 kWh pack"
                icon={Clock}
                alertType="success"
                sourceType="MODELLED"
              />
              <MetricCard
                title="CO2 Abatement Est."
                value={freightResult.decarbonization.annualCO2SavedTonnes.toLocaleString()}
                unit="t/yr"
                subtitle={freightResult.energyLogistics.requiredSubstationTier}
                icon={ShieldCheck}
                alertType="success"
                sourceType="SCENARIO"
              />
            </div>

            <div className="gov-card p-4 text-xs text-ink-secondary leading-relaxed">
              <strong className="text-ink">Substation Interconnection Requirement:</strong> Across {freightLengthKm} km of {freightResult.corridorName}, {dailyTrucks} daily electric trucks draw {freightResult.energyLogistics.totalDailyFreightEnergyMWh} MWh/day ({freightResult.energyLogistics.dailyEnergyPerHubMWh} MWh/day across {freightResult.numCorridorHubs} hubs), requiring {freightResult.energyLogistics.requiredSubstationTier} tie-ins subject to MSETCL/MSEDCL capacity studies.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GridAndCleanEnergyPage;
