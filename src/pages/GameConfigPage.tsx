import { CircleDot, Grid3X3, Layers, Play } from 'lucide-react';
import { useArena } from '../context/ArenaContext';
import { AlgorithmType, Difficulty, GameType, StartingPlayer } from '../types/ai';

export function GameConfigPage() {
  const { config, updateConfig, startConfiguredGame } = useArena();

  const gameOptions: {
    id: GameType;
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'tic-tac-toe',
      label: 'Tic-Tac-Toe',
      detail: '3×3 grid · Full search',
      icon: Grid3X3,
    },
    {
      id: 'connect-four',
      label: 'Connect Four',
      detail: '7×6 grid · Depth-limited',
      icon: CircleDot,
    },
    {
      id: 'nim',
      label: 'Nim Game',
      detail: 'Stone pile · Remove 1–3',
      icon: Layers,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Game Configuration
        </h1>
        <p className="text-sm text-slate-300">
          Configure the game environment, adversarial search algorithm, difficulty level, and inspection options before starting your match.
        </p>
      </div>

      <div className="glass-panel rounded-xl p-6 sm:p-8 space-y-8">
        {/* 1. Game Selection */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-white">
            1. Select Game
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {gameOptions.map((item) => {
              const Icon = item.icon;
              const active = config.game === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateConfig({ game: item.id })}
                  className={`p-4 rounded-lg text-left transition-all cursor-pointer border ${
                    active
                      ? 'bg-cyan-500/12 border-cyan-400/60 shadow-[0_0_20px_-6px_rgba(6,182,212,0.4)]'
                      : 'bg-[#0b1222]/80 border-indigo-500/20 hover:border-indigo-400/45'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-2 ${
                      active ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  />
                  <div className="font-display font-semibold text-sm text-white">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.detail}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Algorithm Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-indigo-500/15">
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-white">
              2. Search Algorithm
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'minimax', label: 'Minimax', sub: 'Exhaustive tree' },
                  {
                    id: 'alpha-beta',
                    label: 'Alpha-Beta Pruning',
                    sub: 'Cutoff optimization',
                  },
                ] as { id: AlgorithmType; label: string; sub: string }[]
              ).map((algo) => {
                const active = config.algorithm === algo.id;
                return (
                  <button
                    key={algo.id}
                    type="button"
                    onClick={() => updateConfig({ algorithm: algo.id })}
                    className={`p-3.5 rounded-lg text-left border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-500/18 border-indigo-400 text-white'
                        : 'bg-[#0b1222]/80 border-indigo-500/20 text-slate-300 hover:border-indigo-400/40'
                    }`}
                  >
                    <div className="text-sm font-semibold">{algo.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{algo.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Starting Player */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-white">
              3. Starting Player
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'human', label: 'Human First', sub: 'You make the opening move' },
                  { id: 'ai', label: 'AI First', sub: 'Agent opens the search' },
                ] as { id: StartingPlayer; label: string; sub: string }[]
              ).map((sp) => {
                const active = config.startingPlayer === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => updateConfig({ startingPlayer: sp.id })}
                    className={`p-3.5 rounded-lg text-left border transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-[#0b1222]/80 border-indigo-500/20 text-slate-300 hover:border-indigo-400/40'
                    }`}
                  >
                    <div className="text-sm font-semibold">{sp.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{sp.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Difficulty Level */}
        <div className="space-y-3 pt-4 border-t border-indigo-500/15">
          <label className="block text-sm font-semibold text-white">
            4. Difficulty Level
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'easy',
                  label: 'Easy',
                  desc: 'Shallow lookahead & occasional suboptimal picks',
                },
                {
                  id: 'medium',
                  label: 'Medium',
                  desc: 'Moderate search depth with tactical awareness',
                },
                {
                  id: 'hard',
                  label: 'Hard',
                  desc: 'Full configured depth & optimal minimax play',
                },
              ] as { id: Difficulty; label: string; desc: string }[]
            ).map((diff) => {
              const active = config.difficulty === diff.id;
              return (
                <button
                  key={diff.id}
                  type="button"
                  onClick={() => updateConfig({ difficulty: diff.id })}
                  className={`p-3.5 rounded-lg text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-500/15 border-purple-400 text-white'
                      : 'bg-[#0b1222]/80 border-indigo-500/20 text-slate-300 hover:border-indigo-400/40'
                  }`}
                >
                  <div className="text-sm font-semibold">{diff.label}</div>
                  <div className="text-xs text-slate-400 mt-1 leading-snug">
                    {diff.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Connect Four Search Depth & Nim Stones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-indigo-500/15">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="c4-depth-slider"
                className="text-sm font-semibold text-white"
              >
                5. Connect Four Search Depth
              </label>
              <span className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                {config.connectFourDepth} ply
              </span>
            </div>
            <input
              id="c4-depth-slider"
              type="range"
              min={1}
              max={6}
              step={1}
              value={config.connectFourDepth}
              onChange={(e) =>
                updateConfig({ connectFourDepth: Number(e.target.value) })
              }
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>1 (Fast)</span>
              <span>3</span>
              <span>4 (Balanced)</span>
              <span>6 (Deep)</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="nim-stones-slider"
                className="text-sm font-semibold text-white"
              >
                Nim Initial Stone Pile
              </label>
              <span className="font-mono text-sm font-semibold text-purple-300 tabular-nums">
                {config.nimInitialStones} stones
              </span>
            </div>
            <input
              id="nim-stones-slider"
              type="range"
              min={7}
              max={21}
              step={1}
              value={config.nimInitialStones}
              onChange={(e) =>
                updateConfig({ nimInitialStones: Number(e.target.value) })
              }
              className="w-full lab-slider"
            />
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>7</span>
              <span>15 (Standard)</span>
              <span>21</span>
            </div>
          </div>
        </div>

        {/* 6. Show AI Thinking Process Toggle */}
        <div className="pt-4 border-t border-indigo-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              Show AI Thinking Process
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Display candidate move evaluations, heuristic breakdowns, and decision reasoning alongside the game board.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.showAIThinking}
            onClick={() =>
              updateConfig({ showAIThinking: !config.showAIThinking })
            }
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors ${
              config.showAIThinking
                ? 'bg-cyan-500 border-cyan-300'
                : 'bg-slate-800 border-slate-600'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                config.showAIThinking ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Start Game CTA */}
        <div className="pt-4 border-t border-indigo-500/15 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => startConfiguredGame()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-gradient-to-r from-indigo-500 to-cyan-500 text-slate-950 font-semibold text-sm hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>Start Game</span>
          </button>
        </div>
      </div>
    </div>
  );
}
