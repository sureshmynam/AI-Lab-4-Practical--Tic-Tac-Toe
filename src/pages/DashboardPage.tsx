import { ArrowRight, CircleDot, GitBranch, Grid3X3, Layers, Play } from 'lucide-react';
import { ArenaLogo } from '../components/Layout';
import { useArena } from '../context/ArenaContext';
import { GameType } from '../types/ai';

export function DashboardPage() {
  const { history, setActivePage, startConfiguredGame } = useArena();

  const totalGames = history.length;
  const aiWins = history.filter((g) => g.winner === 'ai').length;
  const humanWins = history.filter((g) => g.winner === 'human').length;
  const draws = history.filter((g) => g.winner === 'draw').length;
  const recentGames = history.slice(0, 5);

  const games: {
    id: GameType;
    title: string;
    subtitle: string;
    description: string;
    complexity: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    {
      id: 'tic-tac-toe',
      title: 'Tic-Tac-Toe',
      subtitle: '3×3 Complete Search · Exact Evaluation',
      description:
        'Play against an exhaustive Minimax or Alpha-Beta agent on a 9-cell grid. Ideal for observing full game-tree search and zero-sum equilibrium.',
      complexity: 'Branching factor ≤ 9 · Depth ≤ 9',
      icon: Grid3X3,
      accent: 'text-cyan-400',
    },
    {
      id: 'connect-four',
      title: 'Connect Four',
      subtitle: '7×6 Depth-Limited Search · Heuristics',
      description:
        'Challenge a depth-limited adversarial agent with center-column move ordering and multi-feature heuristic board evaluation.',
      complexity: 'Branching factor ≤ 7 · Depth 1–6',
      icon: CircleDot,
      accent: 'text-indigo-400',
    },
    {
      id: 'nim',
      title: 'Nim Game',
      subtitle: 'Combinatorial Pile · Modulo-4 Strategy',
      description:
        'Take 1, 2, or 3 stones per turn in normal play. Inspect future state transitions and discover how Minimax uncovers winning P-positions.',
      complexity: 'Branching factor ≤ 3 · Exact Strategy',
      icon: Layers,
      accent: 'text-purple-400',
    },
  ];

  const formatGameName = (game: GameType) =>
    game === 'tic-tac-toe'
      ? 'Tic-Tac-Toe'
      : game === 'connect-four'
      ? 'Connect Four'
      : 'Nim';

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="glass-panel-elevated rounded-xl p-6 sm:p-8 lg:p-10">
        <div className="max-w-3xl space-y-5">
          <ArenaLogo />
          <h1
            className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            Challenge the AI. Understand Its Intelligence.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
            An interactive adversarial search laboratory for computer science students. Play real matches against Minimax and Alpha-Beta Pruning agents, inspect node evaluations in real time, and step through visual game trees.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setActivePage('config')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 font-semibold text-sm hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>Start Playing</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('explorer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-slate-900/80 border border-indigo-500/30 text-slate-200 hover:border-cyan-400/50 hover:text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <GitBranch className="w-4 h-4 text-cyan-400" />
              <span>Open Algorithm Explorer</span>
            </button>
          </div>
        </div>
      </section>

      {/* Real Session & Persisted Match Statistics */}
      <section aria-label="Match statistics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel rounded-lg p-5">
            <p className="text-xs font-medium text-slate-400">Total Games Played</p>
            <p className="font-mono text-3xl font-bold text-white tabular-nums mt-2">
              {totalGames}
            </p>
          </div>
          <div className="glass-panel rounded-lg p-5">
            <p className="text-xs font-medium text-slate-400">AI Wins</p>
            <p className="font-mono text-3xl font-bold text-indigo-300 tabular-nums mt-2">
              {aiWins}
            </p>
          </div>
          <div className="glass-panel rounded-lg p-5">
            <p className="text-xs font-medium text-slate-400">Human Wins</p>
            <p className="font-mono text-3xl font-bold text-emerald-300 tabular-nums mt-2">
              {humanWins}
            </p>
          </div>
          <div className="glass-panel rounded-lg p-5">
            <p className="text-xs font-medium text-slate-400">Draws</p>
            <p className="font-mono text-3xl font-bold text-cyan-300 tabular-nums mt-2">
              {draws}
            </p>
          </div>
        </div>
      </section>

      {/* Three Game Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">
            Select a Game Arena
          </h2>
          <button
            type="button"
            onClick={() => setActivePage('config')}
            className="text-sm text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            Custom configuration →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {games.map((game) => {
            const Icon = game.icon;
            return (
              <div
                key={game.id}
                className="glass-panel rounded-lg p-6 flex flex-col justify-between gap-5 hover:border-cyan-400/45 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Icon className={`w-6 h-6 ${game.accent}`} />
                    <span className="text-xs text-slate-400 font-mono">
                      {game.complexity}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {game.title}
                    </h3>
                    <p className="text-xs text-cyan-300/90 mt-0.5">
                      {game.subtitle}
                    </p>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {game.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => startConfiguredGame(game.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-slate-900/90 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-cyan-400/50 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Play {game.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Split: Recent Games + Algorithm Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Recent Games */}
        <div className="lg:col-span-7 glass-panel rounded-lg p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-indigo-500/15">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Games
            </h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setActivePage('history')}
                className="text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer whitespace-nowrap"
              >
                View all history
              </button>
            )}
          </div>

          {recentGames.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 space-y-3">
              <p className="text-sm text-slate-300 max-w-sm">
                No completed matches recorded yet. Play a game of Tic-Tac-Toe, Connect Four, or Nim to collect real execution telemetry.
              </p>
              <button
                type="button"
                onClick={() => startConfiguredGame('tic-tac-toe')}
                className="px-4 py-2 rounded-md bg-indigo-500/20 border border-indigo-400/40 text-xs font-medium text-indigo-200 hover:bg-indigo-500/30 cursor-pointer whitespace-nowrap"
              >
                Play First Match
              </button>
            </div>
          ) : (
            <div className="divide-y divide-indigo-500/15 mt-2">
              {recentGames.map((g) => (
                <div
                  key={g.id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-white truncate">
                      {formatGameName(g.game)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {g.algorithm === 'alpha-beta' ? 'Alpha-Beta' : 'Minimax'} ·{' '}
                      {g.difficulty} · {g.movesCount} moves
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`text-xs font-semibold ${
                        g.winner === 'human'
                          ? 'text-emerald-300'
                          : g.winner === 'ai'
                          ? 'text-indigo-300'
                          : 'text-cyan-300'
                      }`}
                    >
                      {g.winner === 'human'
                        ? 'Human Win'
                        : g.winner === 'ai'
                        ? 'AI Win'
                        : 'Draw'}
                    </div>
                    <div className="font-mono text-xs text-slate-400 tabular-nums">
                      {g.totalThinkingTimeMs.toFixed(1)} ms
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Algorithm Overview */}
        <div className="lg:col-span-5 glass-panel rounded-lg p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-white pb-3 border-b border-indigo-500/15">
              Algorithm Overview
            </h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-indigo-300">Minimax Search</span>
                <span className="font-mono text-xs text-slate-400">O(b^d)</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Explores every branch down to terminal states or depth limit, assuming the MAX player maximizes utility and MIN minimizes it.
              </p>
            </div>

            <div className="pt-3 border-t border-indigo-500/15 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-cyan-300">Alpha-Beta Pruning</span>
                <span className="font-mono text-xs text-slate-400">Best: O(b^(d/2))</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Maintains lower bound α and upper bound β along the path, severing branches whenever α ≥ β without changing the optimal move.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('analytics')}
            className="w-full py-2.5 px-4 rounded-md bg-slate-900/90 border border-indigo-500/25 hover:border-cyan-400/50 text-xs font-medium text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            Compare Performance Analytics →
          </button>
        </div>
      </section>
    </div>
  );
}
