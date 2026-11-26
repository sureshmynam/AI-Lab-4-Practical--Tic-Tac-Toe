import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  analyzeNimFutureStates,
  computeNimAIMove,
} from '../algorithms/nimAI';
import { AIAnalysisPanel } from '../components/AIAnalysisPanel';
import { useArena } from '../context/ArenaContext';
import { AIMetrics, MoveCandidate } from '../types/ai';

interface NimLogEntry {
  turn: number;
  player: 'Human' | 'AI';
  removed: number;
  remaining: number;
}

export function NimPage() {
  const {
    config,
    updateConfig,
    recordCompletedGame,
    recordMoveTelemetry,
    setActivePage,
  } = useArena();

  const [stones, setStones] = useState<number>(config.nimInitialStones);
  const [turn, setTurn] = useState<'human' | 'ai'>(config.startingPlayer);
  const [winner, setWinner] = useState<'human' | 'ai' | null>(null);
  const [hoverRemove, setHoverRemove] = useState<number>(0);
  const [aiThinking, setAiThinking] = useState(false);
  const [lastMetrics, setLastMetrics] = useState<AIMetrics | null>(null);
  const [candidates, setCandidates] = useState<MoveCandidate[]>([]);
  const [explanation, setExplanation] = useState<string>(
    'Make a move or let the AI open to inspect its Nim-sum and Minimax search.'
  );
  const [moveLog, setMoveLog] = useState<NimLogEntry[]>([]);
  const [totals, setTotals] = useState({
    nodes: 0,
    pruned: 0,
    timeMs: 0,
    maxDepth: 0,
  });

  const recordedRef = useRef(false);
  const futureStates = analyzeNimFutureStates(stones);

  const restartGame = useCallback(() => {
    setStones(config.nimInitialStones);
    setTurn(config.startingPlayer);
    setWinner(null);
    setHoverRemove(0);
    setAiThinking(false);
    setLastMetrics(null);
    setCandidates([]);
    setExplanation(
      'Make a move or let the AI open to inspect its Nim-sum and Minimax search.'
    );
    setMoveLog([]);
    setTotals({ nodes: 0, pruned: 0, timeMs: 0, maxDepth: 0 });
    recordedRef.current = false;
  }, [config.nimInitialStones, config.startingPlayer]);

  // Record finished match
  useEffect(() => {
    if (winner && !recordedRef.current) {
      recordedRef.current = true;
      recordCompletedGame({
        game: 'nim',
        algorithm: config.algorithm,
        difficulty: config.difficulty,
        winner,
        movesCount: moveLog.length,
        totalThinkingTimeMs: Number(totals.timeMs.toFixed(2)),
        totalNodesEvaluated: totals.nodes,
        totalBranchesPruned: totals.pruned,
        maxDepthReached: totals.maxDepth,
      });
    }
  }, [
    winner,
    moveLog.length,
    config.algorithm,
    config.difficulty,
    totals,
    recordCompletedGame,
  ]);

  // AI turn
  useEffect(() => {
    if (turn !== 'ai' || winner !== null || stones <= 0) return;

    setAiThinking(true);
    const timer = window.setTimeout(() => {
      const decision = computeNimAIMove(
        stones,
        config.algorithm,
        config.difficulty
      );
      const nextStones = Math.max(0, stones - decision.removeCount);

      setStones(nextStones);
      setLastMetrics(decision.metrics);
      setCandidates(decision.candidates);
      setExplanation(decision.explanation);
      setMoveLog((prev) => [
        ...prev,
        {
          turn: prev.length + 1,
          player: 'AI',
          removed: decision.removeCount,
          remaining: nextStones,
        },
      ]);
      setTotals((prev) => ({
        nodes: prev.nodes + decision.metrics.nodesEvaluated,
        pruned: prev.pruned + decision.metrics.branchesPruned,
        timeMs: prev.timeMs + decision.metrics.thinkingTimeMs,
        maxDepth: Math.max(prev.maxDepth, decision.metrics.searchDepth),
      }));
      recordMoveTelemetry({
        game: 'nim',
        algorithm: decision.metrics.algorithm,
        nodesEvaluated: decision.metrics.nodesEvaluated,
        branchesPruned: decision.metrics.branchesPruned,
        searchDepth: decision.metrics.searchDepth,
        thinkingTimeMs: decision.metrics.thinkingTimeMs,
      });

      if (nextStones === 0) {
        setWinner('ai');
      } else {
        setTurn('human');
      }
      setAiThinking(false);
    }, 240);

    return () => window.clearTimeout(timer);
  }, [
    turn,
    winner,
    stones,
    config.algorithm,
    config.difficulty,
    recordMoveTelemetry,
  ]);

  const handleHumanRemove = (count: 1 | 2 | 3) => {
    if (winner || aiThinking || turn !== 'human' || count > stones) return;
    const nextStones = stones - count;
    setStones(nextStones);
    setHoverRemove(0);
    setMoveLog((prev) => [
      ...prev,
      {
        turn: prev.length + 1,
        player: 'Human',
        removed: count,
        remaining: nextStones,
      },
    ]);
    if (nextStones === 0) {
      setWinner('human');
    } else {
      setTurn('ai');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Nim Game
          </h1>
          <p className="text-sm text-slate-400">
            Remove 1, 2, or 3 stones per turn · Player who takes the last stone wins
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md bg-[#0b1222] border border-indigo-500/25 p-1">
            <button
              type="button"
              onClick={() => updateConfig({ algorithm: 'minimax' })}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                config.algorithm === 'minimax'
                  ? 'bg-indigo-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Minimax
            </button>
            <button
              type="button"
              onClick={() => updateConfig({ algorithm: 'alpha-beta' })}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                config.algorithm === 'alpha-beta'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Alpha-Beta
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('config')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#0b1222] border border-indigo-500/25 text-xs font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Configure</span>
          </button>

          <button
            type="button"
            onClick={restartGame}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Game</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Stone Pile + Action Controls + Future States */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-panel rounded-xl p-6 space-y-6">
            {/* Turn & Remaining Count Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-indigo-500/15">
              <div>
                <span className="text-xs text-slate-400">Remaining Pile</span>
                <div className="font-mono text-3xl font-bold text-cyan-300 tabular-nums">
                  {stones} {stones === 1 ? 'Stone' : 'Stones'}
                </div>
              </div>

              <div
                className={`px-4 py-2 rounded-md border text-sm font-semibold ${
                  winner === 'human'
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : winner === 'ai'
                    ? 'bg-indigo-500/15 border-indigo-400/50 text-indigo-200'
                    : 'bg-[#0b1222] border-indigo-500/25 text-slate-200'
                }`}
              >
                {winner === 'human'
                  ? 'You Win! You claimed the last stone.'
                  : winner === 'ai'
                  ? 'AI Wins! AI claimed the last stone.'
                  : aiThinking
                  ? 'AI is evaluating pile states...'
                  : 'Your Turn — Remove 1, 2, or 3 stones'}
              </div>
            </div>

            {/* Visual Stone Pile */}
            <div className="min-h-[148px] bg-[#090f1e]/90 border border-indigo-500/20 rounded-lg p-5 flex flex-wrap items-center justify-center gap-3">
              {stones === 0 ? (
                <p className="text-sm font-mono text-slate-400">
                  Pile Empty (0 stones remaining)
                </p>
              ) : (
                <AnimatePresence>
                  {Array.from({ length: stones }, (_, i) => {
                    const indexFromEnd = stones - 1 - i;
                    const highlightedForRemoval =
                      hoverRemove > 0 && indexFromEnd < hoverRemove;

                    return (
                      <motion.div
                        key={`stone-${i}`}
                        layout
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.3, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-xs font-semibold border transition-all ${
                          highlightedForRemoval
                            ? 'bg-rose-500/25 border-rose-400 text-rose-200 scale-95 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
                            : 'bg-gradient-to-br from-indigo-500/35 to-cyan-500/25 border-cyan-400/45 text-cyan-100 shadow-[0_0_14px_rgba(6,182,212,0.18)]'
                        }`}
                      >
                        {i + 1}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-3">
              {([1, 2, 3] as const).map((count) => {
                const disabled =
                  winner !== null || aiThinking || turn !== 'human' || count > stones;
                return (
                  <button
                    key={count}
                    type="button"
                    disabled={disabled}
                    onMouseEnter={() => !disabled && setHoverRemove(count)}
                    onMouseLeave={() => setHoverRemove(0)}
                    onClick={() => handleHumanRemove(count)}
                    className={`py-3 px-4 rounded-lg border text-sm font-semibold transition-all whitespace-nowrap ${
                      disabled
                        ? 'bg-slate-900/40 border-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-indigo-500/15 border-indigo-400/40 text-white hover:bg-cyan-500/20 hover:border-cyan-400 cursor-pointer'
                    }`}
                  >
                    Remove {count} {count === 1 ? 'Stone' : 'Stones'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Possible Actions & Future States */}
          <section className="glass-panel rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                Possible Actions &amp; Future States
              </h2>
              <span className="font-mono text-xs text-slate-400">
                Current: {stones} ({stones} mod 4 = {stones % 4})
              </span>
            </div>

            {futureStates.length === 0 ? (
              <p className="text-sm text-slate-400">
                Game concluded — restart to explore new states.
              </p>
            ) : (
              <div className="space-y-2.5">
                {futureStates.map((fs) => (
                  <div
                    key={fs.removeCount}
                    className={`p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      fs.isWinningForMover
                        ? 'bg-emerald-500/10 border-emerald-500/35'
                        : 'bg-[#0b1222]/80 border-indigo-500/15'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-white">
                        Take {fs.removeCount} →{' '}
                        <span className="font-mono text-cyan-300">
                          {fs.remainingAfter} remaining
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{fs.description}</p>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold shrink-0 ${
                        fs.isWinningForMover
                          ? 'text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {fs.remainingAfter === 0
                        ? 'WIN (+100)'
                        : fs.isWinningForMover
                        ? 'Optimal P-State'
                        : 'Suboptimal'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Move History Timeline */}
            {moveLog.length > 0 && (
              <div className="pt-3 border-t border-indigo-500/15">
                <p className="text-xs font-medium text-slate-400 mb-2">
                  Turn Log
                </p>
                <div className="flex flex-wrap gap-2">
                  {moveLog.map((entry) => (
                    <span
                      key={entry.turn}
                      className="font-mono text-xs px-2.5 py-1 rounded bg-[#0b1222] border border-indigo-500/20 text-slate-300"
                    >
                      #{entry.turn} {entry.player}: -{entry.removed} → {entry.remaining}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: AI Analysis & Move Explanation */}
        <div className="lg:col-span-5">
          <AIAnalysisPanel
            metrics={lastMetrics}
            totalNodes={totals.nodes}
            totalPruned={totals.pruned}
            totalThinkingMs={totals.timeMs}
            difficulty={config.difficulty}
            showThinking={config.showAIThinking}
            candidates={candidates}
            reasoningNote={explanation}
          />
        </div>
      </div>
    </div>
  );
}
