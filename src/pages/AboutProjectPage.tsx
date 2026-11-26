import { useArena } from '../context/ArenaContext';

export function AboutProjectPage() {
  const { setActivePage } = useArena();

  return (
    <div className="max-w-4xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          About AI Game Arena
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          An educational Artificial Intelligence laboratory built for university computer science students to bridge theoretical game-tree search concepts with live, instrumented gameplay.
        </p>
      </div>

      {/* 01. Project Objectives */}
      <section className="glass-panel rounded-xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">
          01. Project Objectives
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Adversarial search algorithms are foundational to classical AI, yet textbook pseudocode rarely conveys how rapidly game trees expand or how pruning alters runtime performance. AI Game Arena provides hands-on experimentation across three progressively complex environments—Tic-Tac-Toe, Connect Four, and Nim—while capturing authentic node counts, search depths, pruning cutoffs, and millisecond execution timings.
        </p>
      </section>

      {/* 02. Game-Tree Search */}
      <section className="glass-panel rounded-xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">
          02. Game-Tree Search
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          In two-player deterministic zero-sum games with perfect information, possible future game states form a tree where nodes represent board configurations and edges represent legal actions. Two key parameters govern computational cost:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#0b1222]/85 border border-indigo-500/20 rounded-lg p-4">
            <div className="font-mono text-xs text-cyan-300">Branching Factor (b)</div>
            <p className="text-sm text-slate-300 mt-1">
              Average number of legal actions per state (e.g., ≤ 9 in Tic-Tac-Toe, ≤ 7 in Connect Four, ≤ 3 in Nim).
            </p>
          </div>
          <div className="bg-[#0b1222]/85 border border-indigo-500/20 rounded-lg p-4">
            <div className="font-mono text-xs text-purple-300">Search Depth (d)</div>
            <p className="text-sm text-slate-300 mt-1">
              Number of half-moves (plies) explored ahead from the current state before reaching a terminal node or heuristic cutoff.
            </p>
          </div>
        </div>
      </section>

      {/* 03. Minimax Algorithm */}
      <section className="glass-panel rounded-xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            03. Minimax Algorithm
          </h2>
          <span className="font-mono text-xs text-indigo-300">
            Time: O(b^d) · Space: O(bd)
          </span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Minimax computes the optimal strategy assuming the opponent always plays optimally. The maximizing player (MAX, the AI) selects moves that maximize the minimum payoff achievable after the minimizing player (MIN, the human) responds:
        </p>
        <pre className="bg-[#080d1a] border border-indigo-500/20 rounded-lg p-4 font-mono text-xs text-cyan-200 overflow-x-auto">
{`minimax(state, depth, isMax):
  if terminal(state) or depth == 0:
    return evaluate(state)
  if isMax:
    return max(minimax(child, depth - 1, false) for child in children)
  else:
    return min(minimax(child, depth - 1, true) for child in children)`}
        </pre>
      </section>

      {/* 04. Alpha-Beta Pruning */}
      <section className="glass-panel rounded-xl p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            04. Alpha-Beta Pruning
          </h2>
          <span className="font-mono text-xs text-cyan-300">
            Best-case Time: O(b^(d/2))
          </span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Alpha-Beta Pruning returns the exact same optimal move as Minimax while avoiding subtrees that cannot possibly influence the final decision. It tracks two bounds along the search path:
        </p>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>
            <strong className="text-cyan-300 font-mono">α (Alpha)</strong>: Highest utility value MAX has guaranteed so far along the path to root (initialized to −∞).
          </li>
          <li>
            <strong className="text-purple-300 font-mono">β (Beta)</strong>: Lowest utility value MIN has guaranteed so far along the path to root (initialized to +∞).
          </li>
          <li>
            <strong className="text-rose-300 font-mono">Cutoff Condition (α ≥ β)</strong>: Once a node proves worse than an already guaranteed alternative higher in the tree, remaining sibling branches are severed immediately.
          </li>
        </ul>
      </section>

      {/* 05. Heuristic Evaluation Functions */}
      <section className="glass-panel rounded-xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">
          05. Heuristic Evaluation (Connect Four)
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          Connect Four has roughly 4.5 × 10¹² reachable board positions, making exhaustive search infeasible during interactive play. Instead, the agent performs depth-limited search (1–6 plies) and evaluates non-terminal boards using a weighted linear heuristic combining:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-[#0b1222]/85 border border-indigo-500/15 rounded-md p-3">
            <span className="font-semibold text-white">Center Column Control</span>
            <p className="text-slate-400 mt-0.5">
              Rewards pieces in Column 4, which participate in the highest number of horizontal and diagonal 4-cell windows.
            </p>
          </div>
          <div className="bg-[#0b1222]/85 border border-indigo-500/15 rounded-md p-3">
            <span className="font-semibold text-white">2 / 3 / 4-in-a-Row Windows</span>
            <p className="text-slate-400 mt-0.5">
              Scores unblocked consecutive alignments (+3 for two-in-a-row, +12 for three-in-a-row, +10,000 for four-in-a-row).
            </p>
          </div>
          <div className="bg-[#0b1222]/85 border border-indigo-500/15 rounded-md p-3 sm:col-span-2">
            <span className="font-semibold text-white">Opponent Threat Blocking</span>
            <p className="text-slate-400 mt-0.5">
              Heavily penalizes unblocked opponent 3-in-a-row threats (−18) and rewards AI placements that intercept active opponent windows (+14).
            </p>
          </div>
        </div>

        <div className="pt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActivePage('explorer')}
            className="px-4 py-2 rounded-md bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white cursor-pointer"
          >
            Inspect Visual Tree Explorer
          </button>
          <button
            type="button"
            onClick={() => setActivePage('analytics')}
            className="px-4 py-2 rounded-md bg-[#0b1222] border border-indigo-500/30 text-xs font-medium text-cyan-300 hover:border-cyan-400 cursor-pointer"
          >
            View Live Benchmark Analytics
          </button>
        </div>
      </section>
    </div>
  );
}
