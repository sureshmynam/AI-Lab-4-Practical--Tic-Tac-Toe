import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { AlgorithmType, GameType } from '../types/ai';

export function GameHistoryPage() {
  const { history, clearHistory, setActivePage } = useArena();
  const [gameFilter, setGameFilter] = useState<'all' | GameType>('all');
  const [algoFilter, setAlgoFilter] = useState<'all' | AlgorithmType>('all');

  const filtered = history.filter((item) => {
    if (gameFilter !== 'all' && item.game !== gameFilter) return false;
    if (algoFilter !== 'all' && item.algorithm !== algoFilter) return false;
    return true;
  });

  const formatGame = (g: GameType) =>
    g === 'tic-tac-toe'
      ? 'Tic-Tac-Toe'
      : g === 'connect-four'
      ? 'Connect Four'
      : 'Nim';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Game History
          </h1>
          <p className="text-sm text-slate-400">
            Complete match log with algorithm configuration, winner, move counts, and execution times.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-500/10 border border-rose-500/35 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Game:</span>
          {(
            [
              { id: 'all', label: 'All Games' },
              { id: 'tic-tac-toe', label: 'Tic-Tac-Toe' },
              { id: 'connect-four', label: 'Connect Four' },
              { id: 'nim', label: 'Nim' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setGameFilter(f.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                gameFilter === f.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'bg-[#0b1222] text-slate-300 hover:text-white border border-indigo-500/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Algorithm:</span>
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'minimax', label: 'Minimax' },
              { id: 'alpha-beta', label: 'Alpha-Beta' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setAlgoFilter(f.id)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                algoFilter === f.id
                  ? 'bg-indigo-500 text-white'
                  : 'bg-[#0b1222] text-slate-300 hover:text-white border border-indigo-500/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-xl p-5">
        {filtered.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-slate-300">
              {history.length === 0
                ? 'No games have been completed yet. Play a match to log your results here.'
                : 'No games match the selected filter.'}
            </p>
            {history.length === 0 && (
              <button
                type="button"
                onClick={() => setActivePage('config')}
                className="px-4 py-2 rounded-md bg-indigo-500 text-xs font-semibold text-white hover:bg-indigo-400 cursor-pointer"
              >
                Configure &amp; Play a Game
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-indigo-500/20 text-xs text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Game</th>
                  <th className="py-2.5 px-3 font-medium">Algorithm</th>
                  <th className="py-2.5 px-3 font-medium">Difficulty</th>
                  <th className="py-2.5 px-3 font-medium">Winner</th>
                  <th className="py-2.5 px-3 font-medium text-right">Moves</th>
                  <th className="py-2.5 px-3 font-medium text-right">Nodes</th>
                  <th className="py-2.5 px-3 font-medium text-right">Pruned</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Execution Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-500/10">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/35">
                    <td className="py-3 pr-4 font-medium text-white">
                      <div>{formatGame(item.game)}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-200">
                      {item.algorithm === 'alpha-beta'
                        ? 'Alpha-Beta Pruning'
                        : 'Minimax'}
                    </td>
                    <td className="py-3 px-3 capitalize text-slate-300">
                      {item.difficulty}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-semibold ${
                          item.winner === 'human'
                            ? 'text-emerald-300'
                            : item.winner === 'ai'
                            ? 'text-indigo-300'
                            : 'text-cyan-300'
                        }`}
                      >
                        {item.winner === 'human'
                          ? 'Human'
                          : item.winner === 'ai'
                          ? 'AI'
                          : 'Draw'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-200 tabular-nums">
                      {item.movesCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-cyan-300 tabular-nums">
                      {item.totalNodesEvaluated.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-purple-300 tabular-nums">
                      {item.totalBranchesPruned.toLocaleString()}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-emerald-300 tabular-nums">
                      {item.totalThinkingTimeMs.toFixed(2)} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
