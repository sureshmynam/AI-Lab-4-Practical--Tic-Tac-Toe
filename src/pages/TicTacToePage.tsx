import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  TTTBoard,
  checkTTTWinner,
  computeTicTacToeAIMove,
} from '../algorithms/ticTacToeAI';
import { AIAnalysisPanel } from '../components/AIAnalysisPanel';
import { useArena } from '../context/ArenaContext';
import { AIMetrics, MoveCandidate } from '../types/ai';

export function TicTacToePage() {
  const {
    config,
    updateConfig,
    recordCompletedGame,
    recordMoveTelemetry,
    setActivePage,
  } = useArena();

  const [board, setBoard] = useState<TTTBoard>(Array(9).fill(null));
  const [turn, setTurn] = useState<'O' | 'X'>(
    config.startingPlayer === 'ai' ? 'X' : 'O'
  );
  const [aiThinking, setAiThinking] = useState(false);
  const [lastMetrics, setLastMetrics] = useState<AIMetrics | null>(null);
  const [candidates, setCandidates] = useState<MoveCandidate[]>([]);
  const [totals, setTotals] = useState({
    nodes: 0,
    pruned: 0,
    timeMs: 0,
    maxDepth: 0,
    moves: 0,
  });

  const recordedMatchRef = useRef(false);
  const winResult = checkTTTWinner(board);
  const isGameOver = winResult.winner !== null;

  const restartGame = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn(config.startingPlayer === 'ai' ? 'X' : 'O');
    setAiThinking(false);
    setLastMetrics(null);
    setCandidates([]);
    setTotals({ nodes: 0, pruned: 0, timeMs: 0, maxDepth: 0, moves: 0 });
    recordedMatchRef.current = false;
  }, [config.startingPlayer]);

  // Record finished game once
  useEffect(() => {
    if (isGameOver && !recordedMatchRef.current) {
      recordedMatchRef.current = true;
      const winner =
        winResult.winner === 'O'
          ? 'human'
          : winResult.winner === 'X'
          ? 'ai'
          : 'draw';

      const totalMoves = board.filter((c) => c !== null).length;
      recordCompletedGame({
        game: 'tic-tac-toe',
        algorithm: config.algorithm,
        difficulty: config.difficulty,
        winner,
        movesCount: totalMoves,
        totalThinkingTimeMs: Number(totals.timeMs.toFixed(2)),
        totalNodesEvaluated: totals.nodes,
        totalBranchesPruned: totals.pruned,
        maxDepthReached: totals.maxDepth,
      });
    }
  }, [
    isGameOver,
    winResult.winner,
    board,
    config.algorithm,
    config.difficulty,
    totals,
    recordCompletedGame,
  ]);

  // Trigger AI move when it's X's turn
  useEffect(() => {
    if (turn !== 'X' || isGameOver) return;

    setAiThinking(true);
    const timer = window.setTimeout(() => {
      const decision = computeTicTacToeAIMove(
        board,
        config.algorithm,
        config.difficulty
      );

      if (decision.move >= 0) {
        setBoard((prev) => {
          const next = [...prev];
          next[decision.move] = 'X';
          return next;
        });
        setLastMetrics(decision.metrics);
        setCandidates(decision.candidates);
        setTotals((prev) => ({
          nodes: prev.nodes + decision.metrics.nodesEvaluated,
          pruned: prev.pruned + decision.metrics.branchesPruned,
          timeMs: prev.timeMs + decision.metrics.thinkingTimeMs,
          maxDepth: Math.max(prev.maxDepth, decision.metrics.searchDepth),
          moves: prev.moves + 1,
        }));
        recordMoveTelemetry({
          game: 'tic-tac-toe',
          algorithm: decision.metrics.algorithm,
          nodesEvaluated: decision.metrics.nodesEvaluated,
          branchesPruned: decision.metrics.branchesPruned,
          searchDepth: decision.metrics.searchDepth,
          thinkingTimeMs: decision.metrics.thinkingTimeMs,
        });
      }
      setTurn('O');
      setAiThinking(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [
    turn,
    isGameOver,
    board,
    config.algorithm,
    config.difficulty,
    recordMoveTelemetry,
  ]);

  const handleCellClick = (index: number) => {
    if (isGameOver || aiThinking || turn !== 'O' || board[index] !== null) {
      return;
    }
    const next = [...board];
    next[index] = 'O';
    setBoard(next);
    setTurn('X');
  };

  const statusText = isGameOver
    ? winResult.winner === 'O'
      ? 'You Win! (O)'
      : winResult.winner === 'X'
      ? 'AI Wins! (X)'
      : 'Draw — Optimal Equilibrium'
    : aiThinking
    ? 'AI is evaluating game tree (X)...'
    : 'Your Turn — Place O';

  const statusColor = isGameOver
    ? winResult.winner === 'O'
      ? 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10'
      : winResult.winner === 'X'
      ? 'text-indigo-300 border-indigo-500/40 bg-indigo-500/10'
      : 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10'
    : 'text-slate-200 border-indigo-500/25 bg-[#0b1222]/80';

  return (
    <div className="space-y-6">
      {/* Header & Inline Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Tic-Tac-Toe
          </h1>
          <p className="text-sm text-slate-400">
            Human plays O · AI plays X · Real-time adversarial search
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
        {/* Game Board Stage */}
        <div className="lg:col-span-7 glass-panel rounded-xl p-6 sm:p-8 flex flex-col items-center space-y-6">
          {/* Status Banner */}
          <div
            className={`w-full max-w-md px-4 py-3 rounded-lg border text-center text-sm font-semibold ${statusColor}`}
          >
            {statusText}
          </div>

          {/* 3x3 Interactive Grid */}
          <div
            className="grid grid-cols-3 gap-3 w-full max-w-[360px] aspect-square"
            role="grid"
            aria-label="Tic-Tac-Toe board"
          >
            {board.map((cell, idx) => {
              const isWinCell = winResult.line?.includes(idx) ?? false;
              const isClickable = !isGameOver && !aiThinking && turn === 'O' && cell === null;

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!isClickable && cell === null && isGameOver}
                  onClick={() => handleCellClick(idx)}
                  aria-label={`Row ${Math.floor(idx / 3) + 1} Column ${(idx % 3) + 1}${
                    cell ? `, ${cell}` : ', empty'
                  }`}
                  className={`relative rounded-lg border flex items-center justify-center text-5xl sm:text-6xl font-display font-bold transition-all select-none ${
                    isWinCell
                      ? 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_24px_-4px_rgba(16,185,129,0.5)]'
                      : isClickable
                      ? 'bg-[#0b1222]/90 border-indigo-500/30 hover:border-cyan-400/70 hover:bg-cyan-500/10 cursor-pointer'
                      : 'bg-[#0b1222]/75 border-indigo-500/20 cursor-default'
                  }`}
                >
                  {cell === 'O' && (
                    <span className="text-cyan-300 drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]">
                      O
                    </span>
                  )}
                  {cell === 'X' && (
                    <span className="text-indigo-300 drop-shadow-[0_0_12px_rgba(129,140,248,0.5)]">
                      X
                    </span>
                  )}
                  {cell === null && isClickable && (
                    <span className="opacity-0 hover:opacity-25 text-cyan-300 transition-opacity">
                      O
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend & Starting Player Quick Switch */}
          <div className="w-full max-w-md flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-indigo-500/15 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span>
                Human: <strong className="text-cyan-300">O</strong>
              </span>
              <span>
                AI Agent: <strong className="text-indigo-300">X</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>Starts:</span>
              <button
                type="button"
                onClick={() => {
                  const next = config.startingPlayer === 'human' ? 'ai' : 'human';
                  updateConfig({ startingPlayer: next });
                }}
                className="text-cyan-300 hover:underline cursor-pointer"
              >
                {config.startingPlayer === 'human' ? 'Human' : 'AI'} (click restart to apply)
              </button>
            </div>
          </div>
        </div>

        {/* AI Analysis Sidebar */}
        <div className="lg:col-span-5">
          <AIAnalysisPanel
            metrics={lastMetrics}
            totalNodes={totals.nodes}
            totalPruned={totals.pruned}
            totalThinkingMs={totals.timeMs}
            difficulty={config.difficulty}
            showThinking={config.showAIThinking}
            candidates={candidates}
          />
        </div>
      </div>
    </div>
  );
}
