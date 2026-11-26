import { AIMetrics, Difficulty, MoveCandidate } from '../types/ai';

interface AIAnalysisPanelProps {
  metrics: AIMetrics | null;
  totalNodes?: number;
  totalPruned?: number;
  totalThinkingMs?: number;
  difficulty: Difficulty;
  showThinking: boolean;
  candidates?: MoveCandidate[];
  reasoningNote?: string;
}

export function AIAnalysisPanel({
  metrics,
  totalNodes = 0,
  totalPruned = 0,
  totalThinkingMs = 0,
  difficulty,
  showThinking,
  candidates = [],
  reasoningNote,
}: AIAnalysisPanelProps) {
  const algoLabel =
    metrics?.algorithm === 'alpha-beta'
      ? 'Alpha-Beta Pruning'
      : metrics?.algorithm === 'minimax'
      ? 'Minimax'
      : 'Waiting for move';

  return (
    <aside className="glass-panel rounded-lg p-5 space-y-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-indigo-500/20">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            AI Analysis
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {algoLabel} · {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} difficulty
          </p>
        </div>
      </div>

      {/* Real-time Last Move Telemetry Grid */}
      <div>
        <p className="text-xs font-medium text-slate-400 mb-2.5">
          Last Move Execution
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#0b1222]/80 border border-indigo-500/15 rounded-md p-3">
            <div className="text-xs text-slate-400">Nodes Evaluated</div>
            <div className="font-mono text-lg font-semibold text-cyan-300 tabular-nums mt-0.5">
              {metrics ? metrics.nodesEvaluated.toLocaleString() : '0'}
            </div>
          </div>
          <div className="bg-[#0b1222]/80 border border-indigo-500/15 rounded-md p-3">
            <div className="text-xs text-slate-400">Branches Pruned</div>
            <div className="font-mono text-lg font-semibold text-purple-300 tabular-nums mt-0.5">
              {metrics ? metrics.branchesPruned.toLocaleString() : '0'}
            </div>
          </div>
          <div className="bg-[#0b1222]/80 border border-indigo-500/15 rounded-md p-3">
            <div className="text-xs text-slate-400">Search Depth</div>
            <div className="font-mono text-lg font-semibold text-slate-100 tabular-nums mt-0.5">
              {metrics ? `${metrics.searchDepth} ply` : '0 ply'}
            </div>
          </div>
          <div className="bg-[#0b1222]/80 border border-indigo-500/15 rounded-md p-3">
            <div className="text-xs text-slate-400">Thinking Time</div>
            <div className="font-mono text-lg font-semibold text-emerald-300 tabular-nums mt-0.5">
              {metrics ? `${metrics.thinkingTimeMs.toFixed(2)} ms` : '0.00 ms'}
            </div>
          </div>
        </div>
      </div>

      {/* Match Cumulative Totals */}
      <div className="pt-3 border-t border-indigo-500/15 flex items-center justify-between text-xs text-slate-400">
        <span>Match Totals</span>
        <span className="font-mono text-slate-200 tabular-nums">
          {totalNodes.toLocaleString()} nodes · {totalPruned.toLocaleString()} pruned ·{' '}
          {totalThinkingMs.toFixed(1)} ms
        </span>
      </div>

      {/* Reasoning Note if provided (e.g., Nim) */}
      {reasoningNote && (
        <div className="pt-3 border-t border-indigo-500/15">
          <p className="text-xs font-medium text-cyan-300 mb-1.5">
            Move Selection Explanation
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">{reasoningNote}</p>
        </div>
      )}

      {/* Candidate Move Evaluations */}
      {showThinking && candidates.length > 0 && (
        <div className="pt-3 border-t border-indigo-500/15">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-300">
              Evaluated Candidate Moves
            </p>
            <span className="text-xs text-slate-400">Score</span>
          </div>
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {candidates.map((cand) => (
              <div
                key={cand.moveIndex}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded text-xs ${
                  cand.selected
                    ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-200'
                    : 'bg-[#0b1222]/70 border border-indigo-500/10 text-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    {cand.actionLabel}
                    {cand.selected ? ' (Chosen)' : ''}
                  </div>
                  {cand.note && (
                    <div className="text-[11px] text-slate-400 truncate">
                      {cand.note}
                    </div>
                  )}
                </div>
                <span className="font-mono font-semibold tabular-nums shrink-0">
                  {cand.score > 0 ? `+${cand.score}` : cand.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
