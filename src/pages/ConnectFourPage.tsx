import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  C4Board,
  C4_COLS,
  C4_ROWS,
  checkC4Winner,
  cloneC4Board,
  computeConnectFourAIMove,
  createEmptyC4Board,
  evaluateConnectFourDetailed,
  getAvailableRow,
} from '../algorithms/connectFourAI';
import { AIAnalysisPanel } from '../components/AIAnalysisPanel';
import { useArena } from '../context/ArenaContext';
import {
  AIMetrics,
  ConnectFourHeuristicBreakdown,
  MoveCandidate,
} from '../types/ai';

export function ConnectFourPage() {
  const {
    config,
    updateConfig,
    recordCompletedGame,
    recordMoveTelemetry,
    setActivePage,
  } = useArena();

  const [board, setBoard] = useState<C4Board>(() => createEmptyC4Board());
  const [turn, setTurn] = useState<'R' | 'Y'>(
    config.startingPlayer === 'ai' ? 'Y' : 'R'
  );
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const [lastDrop, setLastDrop] = useState<{ row: number; col: number } | null>(
    null
  );
  const [aiThinking, setAiThinking] = useState(false);
  const [lastMetrics, setLastMetrics] = useState<AIMetrics | null>(null);
  const [candidates, setCandidates] = useState<MoveCandidate[]>([]);
  const [heuristic, setHeuristic] = useState<ConnectFourHeuristicBreakdown>(() =>
    evaluateConnectFourDetailed(createEmptyC4Board())
  );
  const [totals, setTotals] = useState({
    nodes: 0,
    pruned: 0,
    timeMs: 0,
    maxDepth: 0,
    moves: 0,
  });

  const recordedRef = useRef(false);
  const winResult = checkC4Winner(board);
  const isGameOver = winResult.winner !== null;

  const restartGame = useCallback(() => {
    const empty = createEmptyC4Board();
    setBoard(empty);
    setTurn(config.startingPlayer === 'ai' ? 'Y' : 'R');
    setLastDrop(null);
    setAiThinking(false);
    setLastMetrics(null);
    setCandidates([]);
    setHeuristic(evaluateConnectFourDetailed(empty));
    setTotals({ nodes: 0, pruned: 0, timeMs: 0, maxDepth: 0, moves: 0 });
    recordedRef.current = false;
  }, [config.startingPlayer]);

  // Record finished match
  useEffect(() => {
    if (isGameOver && !recordedRef.current) {
      recordedRef.current = true;
      const winner =
        winResult.winner === 'R'
          ? 'human'
          : winResult.winner === 'Y'
          ? 'ai'
          : 'draw';

      let moveCount = 0;
      for (let r = 0; r < C4_ROWS; r++) {
        for (let c = 0; c < C4_COLS; c++) {
          if (board[r][c] !== null) moveCount++;
        }
      }

      recordCompletedGame({
        game: 'connect-four',
        algorithm: config.algorithm,
        difficulty: config.difficulty,
        winner,
        movesCount: moveCount,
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

  // AI Turn
  useEffect(() => {
    if (turn !== 'Y' || isGameOver) return;

    setAiThinking(true);
    const timer = window.setTimeout(() => {
      const decision = computeConnectFourAIMove(
        board,
        config.algorithm,
        config.difficulty,
        config.connectFourDepth
      );

      if (decision.column >= 0 && decision.row >= 0) {
        setBoard((prev) => {
          const next = cloneC4Board(prev);
          next[decision.row][decision.column] = 'Y';
          return next;
        });
        setLastDrop({ row: decision.row, col: decision.column });
        setLastMetrics(decision.metrics);
        setCandidates(decision.candidates);
        setHeuristic(decision.heuristic);
        setTotals((prev) => ({
          nodes: prev.nodes + decision.metrics.nodesEvaluated,
          pruned: prev.pruned + decision.metrics.branchesPruned,
          timeMs: prev.timeMs + decision.metrics.thinkingTimeMs,
          maxDepth: Math.max(prev.maxDepth, decision.metrics.searchDepth),
          moves: prev.moves + 1,
        }));
        recordMoveTelemetry({
          game: 'connect-four',
          algorithm: decision.metrics.algorithm,
          nodesEvaluated: decision.metrics.nodesEvaluated,
          branchesPruned: decision.metrics.branchesPruned,
          searchDepth: decision.metrics.searchDepth,
          thinkingTimeMs: decision.metrics.thinkingTimeMs,
        });
      }

      setTurn('R');
      setAiThinking(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [
    turn,
    isGameOver,
    board,
    config.algorithm,
    config.difficulty,
    config.connectFourDepth,
    recordMoveTelemetry,
  ]);

  const handleColumnClick = (col: number) => {
    if (isGameOver || aiThinking || turn !== 'R') return;
    const row = getAvailableRow(board, col);
    if (row < 0) return;

    const next = cloneC4Board(board);
    next[row][col] = 'R';
    setBoard(next);
    setLastDrop({ row, col });
    setHeuristic(evaluateConnectFourDetailed(next));
    setTurn('Y');
  };

  const isWinningCell = (r: number, c: number) =>
    winResult.cells?.some(([wr, wc]) => wr === r && wc === c) ?? false;

  const statusText = isGameOver
    ? winResult.winner === 'R'
      ? 'You Win! Four Red Tokens Connected'
      : winResult.winner === 'Y'
      ? 'AI Wins! Four Yellow Tokens Connected'
      : 'Draw — Board Full'
    : aiThinking
    ? `AI is searching depth ${config.connectFourDepth}...`
    : 'Your Turn — Drop a Red Token';

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Connect Four
          </h1>
          <p className="text-sm text-slate-400">
            7×6 Board · Human (Red) vs AI (Yellow) · Depth {config.connectFourDepth} search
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

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#0b1222] border border-indigo-500/25">
            <label htmlFor="inline-depth" className="text-xs text-slate-400">
              Depth
            </label>
            <select
              id="inline-depth"
              value={config.connectFourDepth}
              onChange={(e) =>
                updateConfig({ connectFourDepth: Number(e.target.value) })
              }
              className="bg-transparent text-xs font-mono text-cyan-300 focus:outline-none cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d} className="bg-[#0e1320] text-white">
                  {d} ply
                </option>
              ))}
            </select>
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

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Connect Four Board */}
        <div className="lg:col-span-7 glass-panel rounded-xl p-5 sm:p-6 space-y-5">
          <div
            className={`px-4 py-3 rounded-lg border text-center text-sm font-semibold ${
              isGameOver
                ? winResult.winner === 'R'
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : winResult.winner === 'Y'
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                  : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                : 'bg-[#0b1222]/85 border-indigo-500/25 text-slate-200'
            }`}
          >
            {statusText}
          </div>

          {/* Column Drop Preview Indicators */}
          <div className="max-w-[500px] mx-auto">
            <div className="grid grid-cols-7 gap-2 px-3 pb-2">
              {Array.from({ length: C4_COLS }, (_, col) => {
                const colOpen = getAvailableRow(board, col) >= 0 && !isGameOver && !aiThinking && turn === 'R';
                return (
                  <button
                    key={col}
                    type="button"
                    disabled={!colOpen}
                    onClick={() => handleColumnClick(col)}
                    onMouseEnter={() => setHoverCol(col)}
                    onMouseLeave={() => setHoverCol(null)}
                    className={`h-7 rounded flex items-center justify-center text-xs font-mono transition-colors ${
                      colOpen
                        ? hoverCol === col
                          ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50 cursor-pointer'
                          : 'bg-slate-900/60 text-slate-400 hover:text-white cursor-pointer'
                        : 'text-slate-600 cursor-default'
                    }`}
                  >
                    C{col + 1}
                  </button>
                );
              })}
            </div>

            {/* 7x6 Board Frame */}
            <div className="bg-[#0e1a38] border border-indigo-400/30 rounded-xl p-3 shadow-[inset_0_0_28px_rgba(8,13,26,0.9)]">
              <div className="grid grid-cols-7 gap-2">
                {board.map((rowArr, rIdx) =>
                  rowArr.map((cell, cIdx) => {
                    const isWin = isWinningCell(rIdx, cIdx);
                    const isLatest =
                      lastDrop?.row === rIdx && lastDrop?.col === cIdx;
                    const colValid =
                      getAvailableRow(board, cIdx) >= 0 &&
                      !isGameOver &&
                      !aiThinking &&
                      turn === 'R';

                    return (
                      <button
                        key={`${rIdx}-${cIdx}`}
                        type="button"
                        onClick={() => handleColumnClick(cIdx)}
                        onMouseEnter={() => setHoverCol(cIdx)}
                        onMouseLeave={() => setHoverCol(null)}
                        aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}${
                          cell === 'R'
                            ? ', Red token'
                            : cell === 'Y'
                            ? ', Yellow token'
                            : ', empty'
                        }`}
                        className={`aspect-square rounded-full flex items-center justify-center transition-colors p-1 ${
                          hoverCol === cIdx && colValid
                            ? 'bg-[#080e1f] ring-1 ring-cyan-400/40 cursor-pointer'
                            : 'bg-[#070c1a]'
                        } ${isWin ? 'ring-2 ring-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.65)]' : ''}`}
                      >
                        {cell && (
                          <motion.div
                            key={`${rIdx}-${cIdx}-${cell}`}
                            initial={
                              isLatest
                                ? { y: -(rIdx + 1) * 52, opacity: 0.7 }
                                : false
                            }
                            animate={{ y: 0, opacity: 1 }}
                            transition={{
                              type: 'spring',
                              stiffness: 380,
                              damping: 26,
                            }}
                            className={`w-full h-full rounded-full ${
                              cell === 'R'
                                ? 'bg-gradient-to-br from-rose-400 to-rose-600 shadow-[inset_0_2px_4px_rgba(255,255,255,0.35),0_0_10px_rgba(244,63,94,0.4)]'
                                : 'bg-gradient-to-br from-amber-300 to-amber-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.45),0_0_10px_rgba(245,158,11,0.4)]'
                            } ${isWin ? 'ring-2 ring-white' : ''}`}
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-3 px-1">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                  Human (Red)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                  AI Agent (Yellow)
                </span>
              </div>
              <span className="font-mono">
                {winResult.winner ? 'Match Complete' : 'Click column to drop'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis + Heuristic Evaluation Breakdown */}
        <div className="lg:col-span-5 space-y-5">
          <AIAnalysisPanel
            metrics={lastMetrics}
            totalNodes={totals.nodes}
            totalPruned={totals.pruned}
            totalThinkingMs={totals.timeMs}
            difficulty={config.difficulty}
            showThinking={config.showAIThinking}
            candidates={candidates}
          />

          {/* Heuristic Evaluation Breakdown */}
          <section className="glass-panel rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-indigo-500/20">
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Heuristic Board Evaluation
                </h3>
                <p className="text-xs text-slate-400">
                  AI utility perspective (+ favors Yellow, − favors Red)
                </p>
              </div>
              <span
                className={`font-mono text-base font-bold tabular-nums ${
                  heuristic.totalScore > 0
                    ? 'text-emerald-300'
                    : heuristic.totalScore < 0
                    ? 'text-rose-300'
                    : 'text-slate-300'
                }`}
              >
                {heuristic.totalScore > 0
                  ? `+${heuristic.totalScore}`
                  : heuristic.totalScore}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {[
                {
                  label: 'Center Control (Column 4)',
                  value: heuristic.centerControl,
                },
                { label: 'Two-in-a-Row Windows', value: heuristic.twoInRow },
                { label: 'Three-in-a-Row Threats', value: heuristic.threeInRow },
                { label: 'Four-in-a-Row Terminal', value: heuristic.fourInRow },
                {
                  label: 'Opponent Blocking & Threats',
                  value: heuristic.opponentBlocking,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-1.5 border-b border-indigo-500/10 last:border-b-0"
                >
                  <span className="text-slate-300">{row.label}</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      row.value > 0
                        ? 'text-emerald-300'
                        : row.value < 0
                        ? 'text-rose-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {row.value > 0 ? `+${row.value}` : row.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
