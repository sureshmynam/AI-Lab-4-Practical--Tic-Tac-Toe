import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { runLiveComparisonBenchmarks } from '../algorithms/benchmarkRunner';
import { useArena } from '../context/ArenaContext';
import { BenchmarkComparisonResult } from '../types/ai';

export function PerformanceAnalyticsPage() {
  const { moveTelemetry, history } = useArena();
  const [benchmarks, setBenchmarks] = useState<BenchmarkComparisonResult[]>([]);
  const [running, setRunning] = useState(false);

  const executeBenchmarks = () => {
    setRunning(true);
    window.setTimeout(() => {
      setBenchmarks(runLiveComparisonBenchmarks());
      setRunning(false);
    }, 30);
  };

  useEffect(() => {
    setBenchmarks(runLiveComparisonBenchmarks());
  }, []);

  // Aggregate real recorded gameplay telemetry
  const minimaxMoves = moveTelemetry.filter((m) => m.algorithm === 'minimax');
  const alphaBetaMoves = moveTelemetry.filter((m) => m.algorithm === 'alpha-beta');

  const totalNodesRecorded = moveTelemetry.reduce(
    (sum, m) => sum + m.nodesEvaluated,
    0
  );
  const totalPrunedRecorded = moveTelemetry.reduce(
    (sum, m) => sum + m.branchesPruned,
    0
  );
  const maxDepthRecorded = moveTelemetry.reduce(
    (max, m) => Math.max(max, m.searchDepth),
    0
  );
  const avgThinkingTimeRecorded =
    moveTelemetry.length > 0
      ? moveTelemetry.reduce((sum, m) => sum + m.thinkingTimeMs, 0) /
        moveTelemetry.length
      : 0;

  const avgBenchmarkPruningEfficiency =
    benchmarks.length > 0
      ? benchmarks.reduce((sum, b) => sum + b.pruningEfficiencyPct, 0) /
        benchmarks.length
      : 0;

  const maxNodesInBench = Math.max(
    1,
    ...benchmarks.map((b) =>
      Math.max(b.minimax.nodesEvaluated, b.alphaBeta.nodesEvaluated)
    )
  );
  const maxTimeInBench = Math.max(
    0.01,
    ...benchmarks.map((b) =>
      Math.max(b.minimax.thinkingTimeMs, b.alphaBeta.thinkingTimeMs)
    )
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Performance Analytics
          </h1>
          <p className="text-sm text-slate-400">
            Empirical measurements computed directly from live browser execution and your recorded matches.
          </p>
        </div>

        <button
          type="button"
          onClick={executeBenchmarks}
          disabled={running}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 font-semibold text-xs hover:brightness-110 transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${running ? 'animate-spin' : ''}`} />
          <span>Re-Run Live Benchmarks</span>
        </button>
      </div>

      {/* Top 5 KPI Cards (Real Recorded + Benchmark Pruning Efficiency) */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="glass-panel rounded-lg p-4">
          <div className="text-xs text-slate-400">Nodes Evaluated (Session)</div>
          <div className="font-mono text-2xl font-bold text-cyan-300 tabular-nums mt-1.5">
            {totalNodesRecorded.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Across {moveTelemetry.length} AI moves
          </div>
        </div>

        <div className="glass-panel rounded-lg p-4">
          <div className="text-xs text-slate-400">Nodes Pruned (Session)</div>
          <div className="font-mono text-2xl font-bold text-purple-300 tabular-nums mt-1.5">
            {totalPrunedRecorded.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Alpha-Beta cutoffs
          </div>
        </div>

        <div className="glass-panel rounded-lg p-4">
          <div className="text-xs text-slate-400">Maximum Depth Reached</div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums mt-1.5">
            {maxDepthRecorded} ply
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {history.length} completed matches
          </div>
        </div>

        <div className="glass-panel rounded-lg p-4">
          <div className="text-xs text-slate-400">Avg Thinking Time</div>
          <div className="font-mono text-2xl font-bold text-emerald-300 tabular-nums mt-1.5">
            {avgThinkingTimeRecorded.toFixed(2)} ms
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Measured via performance.now()
          </div>
        </div>

        <div className="glass-panel rounded-lg p-4 col-span-2 md:col-span-1">
          <div className="text-xs text-slate-400">Avg Pruning Efficiency</div>
          <div className="font-mono text-2xl font-bold text-cyan-300 tabular-nums mt-1.5">
            {avgBenchmarkPruningEfficiency.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Node reduction vs Minimax
          </div>
        </div>
      </section>

      {/* Comparison Charts: Minimax vs Alpha-Beta Pruning */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Nodes Evaluated Comparison */}
        <div className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-indigo-500/15">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Nodes Evaluated: Minimax vs Alpha-Beta
              </h2>
              <p className="text-xs text-slate-400">
                Lower is more computationally efficient
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-indigo-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" />
                Minimax
              </span>
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
                Alpha-Beta
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {benchmarks.map((b) => {
              const mmPct = Math.max(
                3,
                (b.minimax.nodesEvaluated / maxNodesInBench) * 100
              );
              const abPct = Math.max(
                2,
                (b.alphaBeta.nodesEvaluated / maxNodesInBench) * 100
              );
              return (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{b.label}</span>
                    <span className="font-mono text-emerald-300 tabular-nums">
                      -{b.pruningEfficiencyPct.toFixed(1)}% nodes
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-4 bg-[#0b1222] rounded overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded transition-all duration-300"
                          style={{ width: `${mmPct}%` }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono text-xs text-indigo-300 tabular-nums">
                        {b.minimax.nodesEvaluated.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-4 bg-[#0b1222] rounded overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded transition-all duration-300"
                          style={{ width: `${abPct}%` }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono text-xs text-cyan-300 tabular-nums">
                        {b.alphaBeta.nodesEvaluated.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Execution Time (ms) & Pruning Efficiency */}
        <div className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-indigo-500/15">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Execution Time (ms) Comparison
              </h2>
              <p className="text-xs text-slate-400">
                Real wall-clock timing measured on identical states
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-purple-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-purple-500 inline-block" />
                Minimax (ms)
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
                Alpha-Beta (ms)
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {benchmarks.map((b) => {
              const mmPct = Math.max(
                3,
                (b.minimax.thinkingTimeMs / maxTimeInBench) * 100
              );
              const abPct = Math.max(
                2,
                (b.alphaBeta.thinkingTimeMs / maxTimeInBench) * 100
              );
              return (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{b.label}</span>
                    <span className="font-mono text-cyan-300 tabular-nums">
                      {b.alphaBeta.branchesPruned.toLocaleString()} cutoffs
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-4 bg-[#0b1222] rounded overflow-hidden">
                        <div
                          className="h-full bg-purple-500 rounded transition-all duration-300"
                          style={{ width: `${mmPct}%` }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono text-xs text-purple-300 tabular-nums">
                        {b.minimax.thinkingTimeMs.toFixed(2)} ms
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-4 bg-[#0b1222] rounded overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 rounded transition-all duration-300"
                          style={{ width: `${abPct}%` }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono text-xs text-emerald-300 tabular-nums">
                        {b.alphaBeta.thinkingTimeMs.toFixed(2)} ms
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Benchmark Data Table & Session Breakdown */}
      <section className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-white">
            Side-by-Side Algorithmic Benchmark Matrix
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Session moves: {minimaxMoves.length} Minimax · {alphaBetaMoves.length} Alpha-Beta
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-indigo-500/20 text-xs text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Scenario</th>
                <th className="py-2.5 px-3 font-medium text-right">Depth</th>
                <th className="py-2.5 px-3 font-medium text-right">Minimax Nodes</th>
                <th className="py-2.5 px-3 font-medium text-right">Alpha-Beta Nodes</th>
                <th className="py-2.5 px-3 font-medium text-right">Branches Pruned</th>
                <th className="py-2.5 px-3 font-medium text-right">Minimax Time</th>
                <th className="py-2.5 px-3 font-medium text-right">Alpha-Beta Time</th>
                <th className="py-2.5 pl-3 font-medium text-right">Pruning Efficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-500/10">
              {benchmarks.map((b) => (
                <tr key={b.id} className="hover:bg-slate-800/35">
                  <td className="py-3 pr-4 font-medium text-white">{b.label}</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                    {b.depth}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-indigo-300 tabular-nums">
                    {b.minimax.nodesEvaluated.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-cyan-300 tabular-nums">
                    {b.alphaBeta.nodesEvaluated.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-purple-300 tabular-nums">
                    {b.alphaBeta.branchesPruned.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                    {b.minimax.thinkingTimeMs.toFixed(2)} ms
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-300 tabular-nums">
                    {b.alphaBeta.thinkingTimeMs.toFixed(2)} ms
                  </td>
                  <td className="py-3 pl-3 text-right font-mono font-semibold text-emerald-300 tabular-nums">
                    {b.pruningEfficiencyPct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
