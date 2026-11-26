import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  TREE_SCENARIOS,
  TreeScenarioId,
  generateTreeExecutionSteps,
} from '../algorithms/treeExplorerEngine';
import { AlgorithmType, TreeNodeDefinition } from '../types/ai';

function formatBound(val: number): string {
  if (val === -Infinity) return '-∞';
  if (val === Infinity) return '+∞';
  return String(val);
}

export function AlgorithmExplorerPage() {
  const [scenarioId, setScenarioId] = useState<TreeScenarioId>('classic-ab');
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('alpha-beta');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(850);

  const scenario = TREE_SCENARIOS[scenarioId];
  const steps = useMemo(
    () => generateTreeExecutionSteps(scenarioId, algorithm),
    [scenarioId, algorithm]
  );

  // Reset step index when scenario or algorithm changes
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [scenarioId, algorithm]);

  // Playback interval
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((i) => Math.min(steps.length - 1, i + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speedMs]);

  const currentStep = steps[stepIndex] ?? steps[0];
  const nodesList = Object.values(scenario.nodes);

  const isOptimalEdge = (parentId: string, childId: string) => {
    const opt = currentStep.optimalPathIds;
    const pIdx = opt.indexOf(parentId);
    return pIdx >= 0 && opt[pIdx + 1] === childId;
  };

  return (
    <div className="space-y-6">
      {/* Header & Scenario Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Algorithm Explorer
          </h1>
          <p className="text-sm text-slate-400">
            Step-by-step interactive game-tree traversal showing MAX, MIN, Leaf nodes, α/β bounds, pruned branches, and optimal path.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select tree scenario"
            value={scenarioId}
            onChange={(e) => setScenarioId(e.target.value as TreeScenarioId)}
            className="px-3 py-2 rounded-md bg-[#0b1222] border border-indigo-500/30 text-xs font-medium text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="classic-ab">Classic 3-Ply Adversarial Tree</option>
            <option value="nim-6">Nim (6 Stones) Strategy Tree</option>
            <option value="ttt-endgame">Tic-Tac-Toe Endgame Fork</option>
          </select>

          <div className="inline-flex rounded-md bg-[#0b1222] border border-indigo-500/25 p-1">
            <button
              type="button"
              onClick={() => setAlgorithm('minimax')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                algorithm === 'minimax'
                  ? 'bg-indigo-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Minimax
            </button>
            <button
              type="button"
              onClick={() => setAlgorithm('alpha-beta')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                algorithm === 'alpha-beta'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Alpha-Beta Pruning
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="glass-panel rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.max(0, i - 1));
            }}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0b1222] border border-indigo-500/25 text-xs font-medium text-slate-200 hover:border-cyan-400/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Step</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (stepIndex >= steps.length - 1) setStepIndex(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 font-semibold text-xs hover:brightness-110 cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.min(steps.length - 1, i + 1));
            }}
            disabled={stepIndex >= steps.length - 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0b1222] border border-indigo-500/25 text-xs font-medium text-slate-200 hover:border-cyan-400/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0b1222] border border-indigo-500/25 text-xs font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="tree-speed" className="text-slate-400">
              Speed
            </label>
            <select
              id="tree-speed"
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="bg-[#0b1222] border border-indigo-500/25 rounded px-2 py-1 text-slate-200 font-mono cursor-pointer"
            >
              <option value={1400}>Slow</option>
              <option value={850}>Normal</option>
              <option value={380}>Fast</option>
            </select>
          </div>
          <span className="font-mono text-cyan-300 tabular-nums">
            Step {stepIndex + 1} / {steps.length}
          </span>
        </div>
      </div>

      {/* Main Tree Canvas + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Visual SVG Game Tree */}
        <div className="xl:col-span-9 glass-panel rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                {scenario.title}
              </h2>
              <p className="text-xs text-slate-400">{scenario.description}</p>
            </div>
            {/* Color Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-cyan-400/80 inline-block" />
                Active
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-emerald-400 inline-block" />
                Best Path
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-rose-500/70 inline-block" />
                Pruned Branch
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto bg-[#070c18]/90 border border-indigo-500/20 rounded-lg">
            <svg
              viewBox="0 0 900 440"
              className="w-full min-w-[720px] h-auto select-none"
              role="img"
              aria-label="Interactive Minimax and Alpha-Beta Pruning game tree"
            >
              {/* Depth Tier Guides */}
              {[
                { y: 55, label: 'DEPTH 0 · ROOT (MAX)' },
                { y: 165, label: 'DEPTH 1 · MIN' },
                { y: 275, label: 'DEPTH 2 · MAX / LEAF' },
                { y: 385, label: 'DEPTH 3 · LEAF' },
              ].map((tier) => (
                <g key={tier.y}>
                  <line
                    x1="12"
                    y1={tier.y}
                    x2="888"
                    y2={tier.y}
                    stroke="rgba(99,102,241,0.08)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x="14"
                    y={tier.y - 10}
                    fill="rgba(148,163,184,0.45)"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tier.label}
                  </text>
                </g>
              ))}

              {/* Edges */}
              {nodesList.map((node) =>
                node.childrenIds.map((cid) => {
                  const child = scenario.nodes[cid];
                  const childState = currentStep.nodeStates[cid];
                  const isPruned = childState?.status === 'pruned';
                  const isOpt = isOptimalEdge(node.id, cid);
                  const isActiveEdge =
                    currentStep.activeNodeId === cid ||
                    (currentStep.activeNodeId === node.id &&
                      childState?.status === 'active');

                  let stroke = 'rgba(148, 163, 184, 0.3)';
                  let strokeWidth = 1.75;
                  let dash: string | undefined = undefined;

                  if (isPruned) {
                    stroke = 'rgba(244, 63, 94, 0.72)';
                    strokeWidth = 1.75;
                    dash = '5 4';
                  } else if (isOpt) {
                    stroke = '#10b981';
                    strokeWidth = 3.2;
                  } else if (isActiveEdge) {
                    stroke = '#06b6d4';
                    strokeWidth = 2.6;
                  } else if (childState?.status === 'evaluated') {
                    stroke = 'rgba(129, 140, 248, 0.65)';
                    strokeWidth = 2;
                  }

                  const midX = (node.x + child.x) / 2;
                  const midY = (node.y + child.y) / 2;

                  return (
                    <g key={`${node.id}-${cid}`}>
                      <line
                        x1={node.x}
                        y1={node.y + 18}
                        x2={child.x}
                        y2={child.y - 18}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeDasharray={dash}
                      />
                      {child.edgeLabel && !isPruned && (
                        <text
                          x={midX}
                          y={midY - 4}
                          textAnchor="middle"
                          fill="rgba(199, 196, 215, 0.75)"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {child.edgeLabel}
                        </text>
                      )}
                      {isPruned && (
                        <g transform={`translate(${midX}, ${midY})`}>
                          <rect
                            x="-26"
                            y="-9"
                            width="52"
                            height="18"
                            rx="3"
                            fill="#3b0a17"
                            stroke="#f43f5e"
                            strokeWidth="1"
                          />
                          <text
                            x="0"
                            y="3"
                            textAnchor="middle"
                            fill="#fda4af"
                            fontSize="9"
                            fontWeight="700"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            PRUNED
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })
              )}

              {/* Nodes */}
              {nodesList.map((node: TreeNodeDefinition) => {
                const snap = currentStep.nodeStates[node.id];
                const isActive = currentStep.activeNodeId === node.id;
                const isPruned = snap?.status === 'pruned';
                const isOptimal = snap?.status === 'optimal';
                const isEvaluated = snap?.status === 'evaluated';

                let fill = '#111a2e';
                let stroke = 'rgba(99, 102, 241, 0.45)';
                let textFill = '#e2e8f0';

                if (isPruned) {
                  fill = 'rgba(59, 10, 23, 0.55)';
                  stroke = 'rgba(244, 63, 94, 0.55)';
                  textFill = '#fda4af';
                } else if (isOptimal) {
                  fill = 'rgba(16, 185, 129, 0.22)';
                  stroke = '#10b981';
                  textFill = '#a7f3d0';
                } else if (isActive) {
                  fill = 'rgba(6, 182, 212, 0.24)';
                  stroke = '#06b6d4';
                  textFill = '#cffafe';
                } else if (isEvaluated) {
                  fill = 'rgba(99, 102, 241, 0.2)';
                  stroke = '#818cf8';
                  textFill = '#e0e7ff';
                }

                const displayVal =
                  node.role === 'LEAF'
                    ? String(node.staticValue ?? 0)
                    : snap?.value !== null
                    ? String(snap.value)
                    : node.label;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    opacity={isPruned ? 0.55 : 1}
                  >
                    {/* Shape by role: MAX = upward triangle/rounded box, MIN = circle, LEAF = rect */}
                    {node.role === 'MAX' && (
                      <polygon
                        points="0,-24 25,18 -25,18"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isActive || isOptimal ? 2.5 : 1.75}
                      />
                    )}
                    {node.role === 'MIN' && (
                      <polygon
                        points="-25,-18 25,-18 0,24"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isActive || isOptimal ? 2.5 : 1.75}
                      />
                    )}
                    {node.role === 'LEAF' && (
                      <rect
                        x="-20"
                        y="-16"
                        width="40"
                        height="32"
                        rx="5"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isActive || isOptimal ? 2.5 : 1.75}
                      />
                    )}

                    {/* Value / Label inside node */}
                    <text
                      x="0"
                      y={node.role === 'MAX' ? 7 : node.role === 'MIN' ? -2 : 5}
                      textAnchor="middle"
                      fill={textFill}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {displayVal}
                    </text>

                    {/* Node ID & Role tag above/below */}
                    {node.role !== 'LEAF' && (
                      <text
                        x="0"
                        y={node.role === 'MAX' ? -30 : -24}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.label} ({node.role})
                      </text>
                    )}

                    {node.subtitle && (
                      <text
                        x="0"
                        y={node.role === 'LEAF' ? 29 : 34}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.subtitle}
                      </text>
                    )}

                    {/* Alpha & Beta bounds badge for Alpha-Beta mode */}
                    {algorithm === 'alpha-beta' &&
                      node.role !== 'LEAF' &&
                      snap?.status !== 'unvisited' &&
                      !isPruned && (
                        <g transform="translate(28, -8)">
                          <rect
                            x="0"
                            y="-9"
                            width="68"
                            height="28"
                            rx="4"
                            fill="rgba(11, 18, 34, 0.92)"
                            stroke="rgba(6, 182, 212, 0.35)"
                            strokeWidth="1"
                          />
                          <text
                            x="6"
                            y="2"
                            fill="#4cd7f6"
                            fontSize="9"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            α:{formatBound(snap.alpha)}
                          </text>
                          <text
                            x="6"
                            y="14"
                            fill="#ddb7ff"
                            fontSize="9"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            β:{formatBound(snap.beta)}
                          </text>
                        </g>
                      )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Current Step Explanation Bar */}
          <div className="bg-[#0b1222]/90 border border-cyan-500/30 rounded-lg p-4">
            <div className="text-xs font-mono text-cyan-300 mb-1">
              Execution Step {stepIndex + 1} ·{' '}
              {currentStep.action.replace('_', ' ').toUpperCase()}
            </div>
            <p className="text-sm text-white">{currentStep.description}</p>
          </div>
        </div>

        {/* Step Log & Pruning Summary */}
        <aside className="xl:col-span-3 glass-panel rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-white pb-2.5 border-b border-indigo-500/20">
            Execution Trace
          </h3>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#0b1222]/80 border border-indigo-500/15 rounded p-2.5">
              <div className="text-slate-400">Pruned Nodes</div>
              <div className="font-mono text-lg font-bold text-rose-300 tabular-nums mt-0.5">
                {currentStep.prunedNodeIds.length}
              </div>
            </div>
            <div className="bg-[#0b1222]/80 border border-indigo-500/15 rounded p-2.5">
              <div className="text-slate-400">Total Steps</div>
              <div className="font-mono text-lg font-bold text-cyan-300 tabular-nums mt-0.5">
                {steps.length}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {steps.map((s) => {
              const active = s.stepIndex === stepIndex;
              return (
                <button
                  key={s.stepIndex}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(s.stepIndex);
                  }}
                  className={`w-full text-left p-2.5 rounded-md text-xs transition-colors cursor-pointer border ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-white'
                      : s.action === 'prune'
                      ? 'bg-rose-500/10 border-rose-500/25 text-rose-200 hover:bg-rose-500/15'
                      : 'bg-[#0b1222]/70 border-indigo-500/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-mono text-[11px] text-cyan-300 mr-1.5">
                    #{s.stepIndex + 1}
                  </span>
                  <span>{s.description}</span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
