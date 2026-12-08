import React, { useState, useMemo } from 'react';
import {
  Navigation,
  Mountain,
  Thermometer,
  Gauge,
  Clock,
  AlertTriangle,
  ShieldCheck,
  BatteryCharging,
  ArrowRight,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  simulateTripEnergy,
  VEHICLE_MODELS,
  CORRIDOR_PROFILES,
} from '../services/simulationEngine';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { useTheme } from '../context/ThemeContext';
import { getChartTokens } from '../theme/tokens';

export const HighwayRouteSimulatorPage = () => {
  const { isDark } = useTheme();
  const chart = getChartTokens(isDark);

  const [selectedCorridorId, setSelectedCorridorId] = useState('samruddhi');
  const [selectedVehicleId, setSelectedVehicleId] = useState('nexon-ev');
  const [startSocPct, setStartSocPct] = useState(100);
  const [ambientTempC, setAmbientTempC] = useState(38);
  const [hvacMode, setHvacMode] = useState('normal');
  const [cruiseSpeedKmh, setCruiseSpeedKmh] = useState(100);
  const [targetChargeSocPct, setTargetChargeSocPct] = useState(80);

  const simulation = useMemo(() => {
    return simulateTripEnergy({
      corridorId: selectedCorridorId,
      vehicleId: selectedVehicleId,
      startSocPct,
      ambientTempC,
      hvacMode,
      cruiseSpeedKmh,
      targetChargeSocPct,
      reserveSocThresholdPct: 20,
    });
  }, [
    selectedCorridorId,
    selectedVehicleId,
    startSocPct,
    ambientTempC,
    hvacMode,
    cruiseSpeedKmh,
    targetChargeSocPct,
  ]);

  const { corridor, vehicle, conditions, results } = simulation;
  const currentVehicleData = VEHICLE_MODELS.find((v) => v.id === selectedVehicleId) || VEHICLE_MODELS[0];
  const currentCorridorData = CORRIDOR_PROFILES.find((c) => c.id === selectedCorridorId) || CORRIDOR_PROFILES[0];

  const isSamruddhi = selectedCorridorId === 'samruddhi';
  const isMumbaiPune = selectedCorridorId === 'mumbai-pune';

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Highway EV Trip, Elevation & Charging Simulator"
        subtitle="Physics-based longitudinal corridor energy simulation modeling aerodynamic drag, Ghat gravitational potential (m·g·Δh), regenerative braking recovery, ambient HVAC cooling load, and interchange exit detour penalties."
        scope={corridor.name}
        sourceLabel="MSRDC Elevation Waypoints & ARAI Vehicle Specs"
        freshness="Physics Model v1.0"
        sourceType="MODELLED"
        badges={<ProvenanceBadge type="SCENARIO" compact />}
        actions={
          <div className="flex flex-wrap items-center gap-1.5 bg-surface p-1 rounded border border-line">
            {CORRIDOR_PROFILES.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCorridorId(c.id)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  selectedCorridorId === c.id
                    ? 'bg-gov-blue text-white'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {c.id === 'samruddhi'
                  ? 'Samruddhi (644 km)'
                  : c.id === 'mumbai-pune'
                  ? 'Mumbai–Pune (95 km)'
                  : 'Pune–Nashik (205 km)'}
              </button>
            ))}
          </div>
        }
      />

      {/* Corridor Summary Strip */}
      <div className="gov-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-gov-blue/10 border border-gov-blue/25 flex items-center justify-center text-gov-blue shrink-0">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-ink flex items-center gap-2 flex-wrap">
              <span>{corridor.origin}</span>
              <ArrowRight className="w-3.5 h-3.5 text-gov-blue" />
              <span>{corridor.destination}</span>
            </div>
            <div className="text-[11px] text-ink-secondary font-mono mt-0.5">
              Simulated Span: {corridor.lengthKm} km &bull; Speed Limit: {currentCorridorData.speedLimitKmh} km/h
            </div>
          </div>
        </div>

        <div className="border-t md:border-t-0 md:border-l border-line pt-2 md:pt-0 md:pl-4 text-[11px]">
          <span className="text-ink-muted block font-mono uppercase">Corridor Charging Reality</span>
          <span
            className={`font-semibold flex items-center gap-1 ${
              isSamruddhi ? 'text-gov-danger' : 'text-[#A57016] dark:text-gov-saffron'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            {isSamruddhi
              ? 'Zero Mainline Chargers (Off-Corridor Toll Exit Required)'
              : isMumbaiPune
              ? 'Steep Bhor Ghat Ascent (+570 m) & Food-Mall Plazas'
              : 'Semi-Urban National Highway Mixed Charging Stops'}
          </span>
        </div>
      </div>

      {/* Simulation Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Controls */}
        <div className="lg:col-span-1 gov-card p-4 space-y-4 h-fit">
          <div className="flex items-center justify-between border-b border-line pb-2.5">
            <span className="text-xs font-bold text-ink uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-gov-blue" />
              Parameters
            </span>
            <button
              onClick={() => {
                setStartSocPct(100);
                setTargetChargeSocPct(80);
                setAmbientTempC(38);
                setHvacMode('normal');
                setCruiseSpeedKmh(100);
                setSelectedVehicleId('nexon-ev');
              }}
              className="text-[11px] text-ink-muted hover:text-ink inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink flex items-center justify-between">
              <span>Vehicle Profile</span>
              <span className="text-[10px] font-mono text-gov-blue">{currentVehicleData.batteryKWh} kWh</span>
            </label>
            <select
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              className="gov-input w-full px-2.5 py-1.5 text-xs"
            >
              {VEHICLE_MODELS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.batteryKWh} kWh)
                </option>
              ))}
            </select>
            <div className="text-[10px] font-mono text-ink-muted flex justify-between">
              <span>ARAI: {currentVehicleData.araiRangeKm} km</span>
              <span>Max DC: {currentVehicleData.maxDcChargeKW} kW</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-ink-secondary">Cruising Speed</span>
              <span className="font-mono font-bold text-ink">{cruiseSpeedKmh} km/h</span>
            </div>
            <input
              type="range"
              min="70"
              max="120"
              step="5"
              value={cruiseSpeedKmh}
              onChange={(e) => setCruiseSpeedKmh(Number(e.target.value))}
              className="w-full accent-gov-blue cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-ink-secondary flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-gov-saffron" />
                Ambient Temp
              </span>
              <span className={`font-mono font-bold ${ambientTempC > 38 ? 'text-gov-danger' : 'text-ink'}`}>
                {ambientTempC}&deg;C
              </span>
            </div>
            <input
              type="range"
              min="18"
              max="45"
              step="1"
              value={ambientTempC}
              onChange={(e) => setAmbientTempC(Number(e.target.value))}
              className="w-full accent-gov-blue cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink">Cabin HVAC Mode</label>
            <div className="grid grid-cols-4 gap-1">
              {['off', 'eco', 'normal', 'max_cool'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setHvacMode(mode)}
                  className={`py-1 text-[10px] font-mono rounded border transition-colors ${
                    hvacMode === mode
                      ? 'bg-gov-blue text-white border-gov-blue font-semibold'
                      : 'bg-surface-muted border-line text-ink-secondary hover:text-ink'
                  }`}
                >
                  {mode === 'max_cool' ? 'Max' : mode.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-ink-secondary">Starting SoC</span>
              <span className="font-mono font-bold text-ink">{startSocPct}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              step="5"
              value={startSocPct}
              onChange={(e) => setStartSocPct(Number(e.target.value))}
              className="w-full accent-gov-blue cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-ink-secondary">Charge Target SoC</span>
              <span className="font-mono font-bold text-gov-green">{targetChargeSocPct}%</span>
            </div>
            <input
              type="range"
              min="60"
              max="95"
              step="5"
              value={targetChargeSocPct}
              onChange={(e) => setTargetChargeSocPct(Number(e.target.value))}
              className="w-full accent-gov-green cursor-pointer"
            />
          </div>

          <div className="gov-card-muted p-3 space-y-1 text-xs">
            <div className="text-[10px] text-ink-muted uppercase font-mono">Effective Specific Drain</div>
            <div className="flex items-baseline justify-between">
              <span className="text-base font-bold font-mono text-gov-blue">
                {conditions.effectiveSpecificWhKm} Wh/km
              </span>
              <span className="text-[10px] font-mono text-ink-secondary">
                (+{Math.round((conditions.effectiveSpecificWhKm / vehicle.baseConsumptionWhKm - 1) * 100)}% vs base)
              </span>
            </div>
          </div>
        </div>

        {/* Right Analytics */}
        <div className="lg:col-span-3 space-y-5 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <MetricCard
              title="Total Journey Time"
              value={`${Math.floor(results.totalTripTimeMinutes / 60)}h ${results.totalTripTimeMinutes % 60}m`}
              subtitle={`Drive time: ${Math.floor(results.drivingTimeMinutes / 60)}h ${results.drivingTimeMinutes % 60}m`}
              icon={Clock}
              sourceType="MODELLED"
            />
            <MetricCard
              title="Charging Stops"
              value={results.requiredStopsCount}
              unit="stops"
              subtitle={`Dwell time: ${results.chargingDwellMinutes} min`}
              icon={BatteryCharging}
              alertType="warning"
              sourceType="MODELLED"
            />
            <MetricCard
              title="Interchange Detour"
              value={`+${results.detourPenaltyMinutes}`}
              unit="min"
              subtitle={isSamruddhi ? '18 min / toll exit' : isMumbaiPune ? '8 min / plaza exit' : '5 min / wayside'}
              icon={AlertTriangle}
              alertType="danger"
              sourceType="SCENARIO"
            />
            <MetricCard
              title="Regen Recovered"
              value={`+${results.totalRegenRecoveredKWh}`}
              unit="kWh"
              subtitle="65% descent recovery"
              icon={TrendingUp}
              alertType="success"
              sourceType="MODELLED"
            />
          </div>

          {/* Elevation & SoC Chart */}
          <div className="gov-card p-5 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
              <div>
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Mountain className="w-4 h-4 text-gov-blue" />
                  <span>Battery State of Charge (%) vs. Topographical Elevation</span>
                </h3>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Tracks real-time discharge gradients across Ghat inclines and interchange recharge events
                </p>
              </div>
              <ProvenanceBadge type="MODELLED" compact />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={results.trajectory} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                  <XAxis dataKey="km" unit=" km" stroke={chart.axisStroke} tick={{ fill: chart.axisText, fontSize: 10 }} />
                  <YAxis
                    yAxisId="soc"
                    domain={[0, 100]}
                    stroke={chart.seriesPrimary}
                    unit="%"
                    tick={{ fill: chart.axisText, fontSize: 10 }}
                  />
                  <YAxis
                    yAxisId="elev"
                    orientation="right"
                    domain={[0, 800]}
                    stroke={chart.axisStroke}
                    unit="m"
                    tick={{ fill: chart.axisText, fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chart.tooltipBg,
                      borderColor: chart.tooltipBorder,
                      borderRadius: '6px',
                      fontSize: '11px',
                      color: chart.tooltipText,
                    }}
                    formatter={(value, name) => {
                      if (name === 'socPct') return [`${value}%`, 'Battery SoC'];
                      if (name === 'elevationM') return [`${value} m`, 'Elevation'];
                      return [value, name];
                    }}
                    labelFormatter={(km) => `Chainage: KM ${km}`}
                  />
                  <ReferenceLine
                    yAxisId="soc"
                    y={20}
                    stroke={chart.seriesDanger}
                    strokeDasharray="4 4"
                    label={{ value: '20% Reserve Floor', fill: chart.seriesDanger, fontSize: 10, position: 'insideBottomRight' }}
                  />
                  <Area
                    yAxisId="elev"
                    type="monotone"
                    dataKey="elevationM"
                    fill={chart.seriesSlate}
                    stroke={chart.axisStroke}
                    fillOpacity={0.18}
                  />
                  <Line
                    yAxisId="soc"
                    type="monotone"
                    dataKey="socPct"
                    stroke={chart.seriesPrimary}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: chart.seriesPrimary }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charging Schedule Table */}
          <div className="gov-card overflow-hidden">
            <div className="p-4 border-b border-line bg-surface-muted flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <BatteryCharging className="w-4 h-4 text-gov-green" />
                <span>Scheduled Interchange Stops ({results.chargingStops.length})</span>
              </h3>
              <span className="text-[11px] font-mono text-ink-muted">Target Charge: {targetChargeSocPct}%</span>
            </div>

            {results.chargingStops.length === 0 ? (
              <div className="p-6 text-center text-xs text-ink-secondary">
                No intermediate charging stop required: {vehicle.name} completes {corridor.name} from {startSocPct}% SoC within reserve margins.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="gov-table-head font-mono text-[10px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Interchange</th>
                      <th className="py-2.5 px-3">Chainage</th>
                      <th className="py-2.5 px-3">Arriving SoC</th>
                      <th className="py-2.5 px-3">Added kWh</th>
                      <th className="py-2.5 px-3">Charge Dwell</th>
                      <th className="py-2.5 px-3">Exit Detour</th>
                      <th className="py-2.5 px-3">Total Stop</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {results.chargingStops.map((stop, idx) => (
                      <tr key={idx} className="hover:bg-surface-muted">
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-ink">{stop.interchangeName}</div>
                          <div className="text-[10px] text-ink-muted">
                            {stop.district} ({stop.offCorridorDistKm} km off-highway)
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-ink-secondary">KM {stop.km}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-gov-danger">{stop.arrivingSocPct}%</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-gov-blue">+{stop.energyAddedKWh} kWh</td>
                        <td className="py-2.5 px-3 font-mono text-ink-secondary">{stop.chargeDurationMinutes} min</td>
                        <td className="py-2.5 px-3 font-mono text-[#A57016]">+{stop.detourPenaltyMinutes} min</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-ink">{stop.totalStopDurationMinutes} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="gov-card p-4 border-l-4 border-l-gov-blue text-xs text-ink-secondary flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-gov-blue shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink">Policy Implication (MoP September 2024 Clause 11(1)(b)):</strong>{' '}
              Highways require fast chargers every 20 km on both carriageways. On access-controlled expressways without direct wayside plazas, mandatory interchange detours add idle travel time ({results.detourPenaltyMinutes} min simulated above), strengthening the business case for dual-carriageway wayside hubs.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HighwayRouteSimulatorPage;
