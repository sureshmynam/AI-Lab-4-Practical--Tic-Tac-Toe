import { AIMetrics, AlgorithmType, Difficulty, MoveCandidate } from '../types/ai';

export interface NimFutureState {
  removeCount: 1 | 2 | 3;
  remainingAfter: number;
  isWinningForMover: boolean;
  minimaxScore: number;
  description: string;
}

export interface NimDecision {
  removeCount: 1 | 2 | 3;
  metrics: AIMetrics;
  candidates: MoveCandidate[];
  explanation: string;
}

export function analyzeNimFutureStates(stones: number): NimFutureState[] {
  const actions: (1 | 2 | 3)[] = [1, 2, 3];
  return actions
    .filter((k) => k <= stones)
    .map((k) => {
      const rem = stones - k;
      // In normal Nim (1..3 per turn), leaving a multiple of 4 is a P-position (losing for opponent)
      const isWinningForMover = rem % 4 === 0;
      return {
        removeCount: k,
        remainingAfter: rem,
        isWinningForMover,
        minimaxScore: rem === 0 ? 100 : isWinningForMover ? 10 : -10,
        description:
          rem === 0
            ? 'Takes the final stone — immediate victory.'
            : isWinningForMover
            ? `Leaves ${rem} stones (multiple of 4) — forces opponent into a losing P-position.`
            : `Leaves ${rem} stones (${rem} mod 4 = ${rem % 4}) — opponent can respond by taking ${rem % 4}.`,
      };
    });
}

export function computeNimAIMove(
  stones: number,
  algorithm: AlgorithmType,
  difficulty: Difficulty
): NimDecision {
  const startTime = performance.now();
  const legalActions = ([1, 2, 3] as const).filter((k) => k <= stones);

  if (legalActions.length === 0) {
    return {
      removeCount: 1,
      metrics: {
        nodesEvaluated: 0,
        searchDepth: 0,
        thinkingTimeMs: 0,
        algorithm,
        branchesPruned: 0,
      },
      candidates: [],
      explanation: 'No stones remain in the pile.',
    };
  }

  let nodesEvaluated = 0;
  let maxDepthReached = 0;
  let branchesPruned = 0;

  // Cap unmemoized tree search depth at 10 plies so larger piles execute in <10ms
  // while still evaluating thousands of real nodes and demonstrating real pruning.
  const depthLimit = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 5 : 10;

  function search(
    rem: number,
    depth: number,
    isMaximizing: boolean,
    alpha: number,
    beta: number
  ): number {
    nodesEvaluated++;
    if (depth > maxDepthReached) maxDepthReached = depth;

    if (rem === 0) {
      // Whoever just moved took the last stone
      return isMaximizing ? -100 + depth : 100 - depth;
    }

    if (depth >= depthLimit) {
      // Exact Sprague-Grundy / modulo-4 evaluation for bounded Nim search
      const isWinningForCurrentPlayer = rem % 4 !== 0;
      if (isMaximizing) {
        return isWinningForCurrentPlayer ? 20 - depth : -20 + depth;
      } else {
        return isWinningForCurrentPlayer ? -20 + depth : 20 - depth;
      }
    }

    const moves = ([1, 2, 3] as const).filter((k) => k <= rem);

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        const val = search(rem - moves[i], depth + 1, false, alpha, beta);
        if (val > best) best = val;
        if (algorithm === 'alpha-beta') {
          if (best > alpha) alpha = best;
          if (beta <= alpha) {
            branchesPruned += moves.length - 1 - i;
            break;
          }
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < moves.length; i++) {
        const val = search(rem - moves[i], depth + 1, true, alpha, beta);
        if (val < best) best = val;
        if (algorithm === 'alpha-beta') {
          if (best < beta) beta = best;
          if (beta <= alpha) {
            branchesPruned += moves.length - 1 - i;
            break;
          }
        }
      }
      return best;
    }
  }

  const scored: { k: 1 | 2 | 3; score: number }[] = [];
  let rootAlpha = -Infinity;

  // Order optimal modulo move first when available to showcase Alpha-Beta cutoffs
  const preferredMod = stones % 4;
  const orderedActions = [...legalActions].sort((a, b) => {
    if (a === preferredMod) return -1;
    if (b === preferredMod) return 1;
    return a - b;
  });

  for (const k of orderedActions) {
    const score = search(stones - k, 1, false, rootAlpha, Infinity);
    scored.push({ k, score });
    if (algorithm === 'alpha-beta' && score > rootAlpha) {
      rootAlpha = score;
    }
  }

  scored.sort((a, b) => b.score - a.score);
  let chosen = scored[0].k;

  if (difficulty === 'easy' && scored.length > 1 && Math.random() < 0.65) {
    chosen = scored[Math.floor(Math.random() * scored.length)].k;
  } else if (difficulty === 'medium' && scored.length > 1 && Math.random() < 0.3) {
    if (stones > 3) {
      chosen = scored[1].k;
    }
  }

  const endTime = performance.now();
  const thinkingTimeMs = Number((endTime - startTime).toFixed(3));

  const remAfter = stones - chosen;
  let explanation = '';
  if (remAfter === 0) {
    explanation = `With ${stones} stone${stones > 1 ? 's' : ''} left, removing ${chosen} claims the final stone and wins immediately.`;
  } else if (remAfter % 4 === 0) {
    explanation = `With ${stones} stones remaining (${stones} ≡ ${stones % 4} mod 4), the AI removes ${chosen} to leave ${remAfter} stones. Because ${remAfter} is divisible by 4, any response of 1, 2, or 3 lets the AI counter to the next multiple of 4.`;
  } else {
    explanation = `From ${stones} stones (a losing multiple of 4), every legal move leaves a non-multiple of 4. The AI removes ${chosen} (leaving ${remAfter} stones) and waits for an opening.`;
  }

  const candidates: MoveCandidate[] = scored
    .sort((a, b) => a.k - b.k)
    .map((m) => ({
      actionLabel: `Remove ${m.k} → ${stones - m.k} left`,
      moveIndex: m.k,
      score: m.score,
      selected: m.k === chosen,
      note: (stones - m.k) % 4 === 0 ? 'Optimal P-state' : 'Non-multiple of 4',
    }));

  return {
    removeCount: chosen,
    metrics: {
      nodesEvaluated,
      searchDepth: maxDepthReached,
      thinkingTimeMs,
      algorithm,
      branchesPruned,
    },
    candidates,
    explanation,
  };
}
