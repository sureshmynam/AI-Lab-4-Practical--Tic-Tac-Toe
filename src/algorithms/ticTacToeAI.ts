import { AIMetrics, AlgorithmType, Difficulty, MoveCandidate } from '../types/ai';

export type TTTCell = 'X' | 'O' | null;
export type TTTBoard = TTTCell[];

export const WINNING_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export interface TTTWinResult {
  winner: 'X' | 'O' | 'draw' | null;
  line: [number, number, number] | null;
}

export function checkTTTWinner(board: TTTBoard): TTTWinResult {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: null };
  }
  return { winner: null, line: null };
}

export interface TTTDecision {
  move: number;
  metrics: AIMetrics;
  candidates: MoveCandidate[];
}

export function computeTicTacToeAIMove(
  board: TTTBoard,
  algorithm: AlgorithmType,
  difficulty: Difficulty
): TTTDecision {
  const startTime = performance.now();
  const legalMoves: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) legalMoves.push(i);
  }

  if (legalMoves.length === 0) {
    return {
      move: -1,
      metrics: {
        nodesEvaluated: 0,
        searchDepth: 0,
        thinkingTimeMs: 0,
        algorithm,
        branchesPruned: 0,
      },
      candidates: [],
    };
  }

  let nodesEvaluated = 0;
  let maxDepthReached = 0;
  let branchesPruned = 0;

  const depthLimit =
    difficulty === 'easy' ? 1 : difficulty === 'medium' ? 3 : 9;

  function evaluateHeuristic(b: TTTBoard): number {
    let score = 0;
    for (const [a, c1, c2] of WINNING_LINES) {
      const vals = [b[a], b[c1], b[c2]];
      const xCount = vals.filter((v) => v === 'X').length;
      const oCount = vals.filter((v) => v === 'O').length;
      if (xCount > 0 && oCount === 0) score += xCount === 2 ? 3 : 1;
      if (oCount > 0 && xCount === 0) score -= oCount === 2 ? 3 : 1;
    }
    if (b[4] === 'X') score += 1;
    if (b[4] === 'O') score -= 1;
    return score;
  }

  function search(
    b: TTTBoard,
    depth: number,
    isMaximizing: boolean,
    alpha: number,
    beta: number
  ): number {
    nodesEvaluated++;
    if (depth > maxDepthReached) maxDepthReached = depth;

    const result = checkTTTWinner(b);
    if (result.winner === 'X') return 10 - depth;
    if (result.winner === 'O') return depth - 10;
    if (result.winner === 'draw') return 0;

    if (depth >= depthLimit) {
      return evaluateHeuristic(b);
    }

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (b[i] !== null) continue;
        b[i] = 'X';
        const val = search(b, depth + 1, false, alpha, beta);
        b[i] = null;
        if (val > best) best = val;
        if (algorithm === 'alpha-beta') {
          if (best > alpha) alpha = best;
          if (beta <= alpha) {
            // Count remaining unexplored siblings pruned at this node
            let remaining = 0;
            for (let j = i + 1; j < 9; j++) {
              if (b[j] === null) remaining++;
            }
            if (remaining > 0) branchesPruned += remaining;
            break;
          }
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (b[i] !== null) continue;
        b[i] = 'O';
        const val = search(b, depth + 1, true, alpha, beta);
        b[i] = null;
        if (val < best) best = val;
        if (algorithm === 'alpha-beta') {
          if (best < beta) beta = best;
          if (beta <= alpha) {
            let remaining = 0;
            for (let j = i + 1; j < 9; j++) {
              if (b[j] === null) remaining++;
            }
            if (remaining > 0) branchesPruned += remaining;
            break;
          }
        }
      }
      return best;
    }
  }

  const workingBoard = [...board];
  const scoredMoves: { move: number; score: number }[] = [];
  let rootAlpha = -Infinity;
  const rootBeta = Infinity;

  // Order center first, then corners, then edges for natural pruning efficiency
  const orderedMoves = [...legalMoves].sort((a, b) => {
    const priority = (idx: number) => (idx === 4 ? 0 : idx % 2 === 0 ? 1 : 2);
    return priority(a) - priority(b);
  });

  for (const idx of orderedMoves) {
    workingBoard[idx] = 'X';
    const score = search(workingBoard, 1, false, rootAlpha, rootBeta);
    workingBoard[idx] = null;
    scoredMoves.push({ move: idx, score });
    if (algorithm === 'alpha-beta' && score > rootAlpha) {
      rootAlpha = score;
    }
  }

  // Sort candidates by score descending
  scoredMoves.sort((a, b) => b.score - a.score);

  let chosenMove = scoredMoves[0].move;
  if (difficulty === 'easy' && scoredMoves.length > 1 && Math.random() < 0.6) {
    chosenMove = scoredMoves[Math.floor(Math.random() * scoredMoves.length)].move;
  } else if (difficulty === 'medium' && scoredMoves.length > 1 && Math.random() < 0.28) {
    // Only deviate if not throwing away an immediate winning move
    if (scoredMoves[0].score < 8) {
      chosenMove = scoredMoves[1].move;
    }
  }

  const endTime = performance.now();
  const thinkingTimeMs = Number((endTime - startTime).toFixed(3));

  const rowColLabel = (idx: number) => `R${Math.floor(idx / 3) + 1}C${(idx % 3) + 1}`;

  const candidates: MoveCandidate[] = scoredMoves
    .sort((a, b) => a.move - b.move)
    .map((m) => ({
      actionLabel: `Cell ${m.move + 1} (${rowColLabel(m.move)})`,
      moveIndex: m.move,
      score: m.score,
      selected: m.move === chosenMove,
      note:
        m.score >= 7
          ? 'Winning line'
          : m.score <= -7
          ? 'Losing line'
          : m.score === 0
          ? 'Draw equilibrium'
          : m.score > 0
          ? 'Favorable'
          : 'Unfavorable',
    }));

  return {
    move: chosenMove,
    metrics: {
      nodesEvaluated,
      searchDepth: maxDepthReached,
      thinkingTimeMs,
      algorithm,
      branchesPruned,
    },
    candidates,
  };
}
