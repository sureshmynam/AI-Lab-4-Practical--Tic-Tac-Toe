import {
  AIMetrics,
  AlgorithmType,
  ConnectFourHeuristicBreakdown,
  Difficulty,
  MoveCandidate,
} from '../types/ai';

export const C4_ROWS = 6;
export const C4_COLS = 7;

export type C4Cell = 'R' | 'Y' | null; // R = Human (Red), Y = AI (Yellow)
export type C4Board = C4Cell[][];

export function createEmptyC4Board(): C4Board {
  return Array.from({ length: C4_ROWS }, () => Array<C4Cell>(C4_COLS).fill(null));
}

export function cloneC4Board(board: C4Board): C4Board {
  return board.map((row) => [...row]);
}

export function getAvailableRow(board: C4Board, col: number): number {
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (board[r][col] === null) return r;
  }
  return -1;
}

export function getValidColumns(board: C4Board): number[] {
  // Center-outward move ordering drastically improves Alpha-Beta pruning efficiency
  const order = [3, 2, 4, 1, 5, 0, 6];
  return order.filter((c) => board[0][c] === null);
}

export interface C4WinResult {
  winner: 'R' | 'Y' | 'draw' | null;
  cells: [number, number][] | null;
}

export function checkC4Winner(board: C4Board): C4WinResult {
  // Horizontal
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      const p = board[r][c];
      if (p && p === board[r][c + 1] && p === board[r][c + 2] && p === board[r][c + 3]) {
        return {
          winner: p,
          cells: [
            [r, c],
            [r, c + 1],
            [r, c + 2],
            [r, c + 3],
          ],
        };
      }
    }
  }
  // Vertical
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const p = board[r][c];
      if (p && p === board[r + 1][c] && p === board[r + 2][c] && p === board[r + 3][c]) {
        return {
          winner: p,
          cells: [
            [r, c],
            [r + 1, c],
            [r + 2, c],
            [r + 3, c],
          ],
        };
      }
    }
  }
  // Diagonal down-right
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      const p = board[r][c];
      if (p && p === board[r + 1][c + 1] && p === board[r + 2][c + 2] && p === board[r + 3][c + 3]) {
        return {
          winner: p,
          cells: [
            [r, c],
            [r + 1, c + 1],
            [r + 2, c + 2],
            [r + 3, c + 3],
          ],
        };
      }
    }
  }
  // Diagonal down-left
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 3; c < C4_COLS; c++) {
      const p = board[r][c];
      if (p && p === board[r + 1][c - 1] && p === board[r + 2][c - 2] && p === board[r + 3][c - 3]) {
        return {
          winner: p,
          cells: [
            [r, c],
            [r + 1, c - 1],
            [r + 2, c - 2],
            [r + 3, c - 3],
          ],
        };
      }
    }
  }

  // Check draw
  let isFull = true;
  for (let c = 0; c < C4_COLS; c++) {
    if (board[0][c] === null) {
      isFull = false;
      break;
    }
  }
  if (isFull) return { winner: 'draw', cells: null };
  return { winner: null, cells: null };
}

export function evaluateConnectFourDetailed(board: C4Board): ConnectFourHeuristicBreakdown {
  let centerControl = 0;
  let twoInRow = 0;
  let threeInRow = 0;
  let fourInRow = 0;
  let opponentBlocking = 0;

  // Center column (col 3) control
  let aiCenter = 0;
  let oppCenter = 0;
  for (let r = 0; r < C4_ROWS; r++) {
    if (board[r][3] === 'Y') aiCenter++;
    else if (board[r][3] === 'R') oppCenter++;
  }
  centerControl = aiCenter * 4 - oppCenter * 3;

  const scoreWindow = (w0: C4Cell, w1: C4Cell, w2: C4Cell, w3: C4Cell) => {
    let aiCount = 0;
    let oppCount = 0;
    let emptyCount = 0;
    if (w0 === 'Y') aiCount++;
    else if (w0 === 'R') oppCount++;
    else emptyCount++;
    if (w1 === 'Y') aiCount++;
    else if (w1 === 'R') oppCount++;
    else emptyCount++;
    if (w2 === 'Y') aiCount++;
    else if (w2 === 'R') oppCount++;
    else emptyCount++;
    if (w3 === 'Y') aiCount++;
    else if (w3 === 'R') oppCount++;
    else emptyCount++;

    if (aiCount === 4) fourInRow += 10000;
    else if (aiCount === 3 && emptyCount === 1) threeInRow += 12;
    else if (aiCount === 2 && emptyCount === 2) twoInRow += 3;

    if (oppCount === 4) opponentBlocking -= 10000;
    else if (oppCount === 3 && emptyCount === 1) opponentBlocking -= 18;
    else if (oppCount === 2 && emptyCount === 2) opponentBlocking -= 2;

    // Bonus when AI occupies a cell that breaks an opponent's 2-in-a-row or 3-in-a-row window
    if (aiCount >= 1 && oppCount === 3) opponentBlocking += 14;
    else if (aiCount >= 1 && oppCount === 2) opponentBlocking += 3;
  };

  // Horizontal windows
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      scoreWindow(board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]);
    }
  }
  // Vertical windows
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      scoreWindow(board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]);
    }
  }
  // Diagonal down-right
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      scoreWindow(board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]);
    }
  }
  // Diagonal down-left
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 3; c < C4_COLS; c++) {
      scoreWindow(board[r][c], board[r + 1][c - 1], board[r + 2][c - 2], board[r + 3][c - 3]);
    }
  }

  const totalScore = centerControl + twoInRow + threeInRow + fourInRow + opponentBlocking;
  return {
    centerControl,
    twoInRow,
    threeInRow,
    fourInRow,
    opponentBlocking,
    totalScore,
  };
}

function fastEvaluateBoard(board: C4Board): number {
  let score = 0;
  for (let r = 0; r < C4_ROWS; r++) {
    if (board[r][3] === 'Y') score += 4;
    else if (board[r][3] === 'R') score -= 3;
  }

  const evalWin = (w0: C4Cell, w1: C4Cell, w2: C4Cell, w3: C4Cell) => {
    let ai = 0;
    let opp = 0;
    let emp = 0;
    if (w0 === 'Y') ai++; else if (w0 === 'R') opp++; else emp++;
    if (w1 === 'Y') ai++; else if (w1 === 'R') opp++; else emp++;
    if (w2 === 'Y') ai++; else if (w2 === 'R') opp++; else emp++;
    if (w3 === 'Y') ai++; else if (w3 === 'R') opp++; else emp++;

    if (ai === 4) score += 10000;
    else if (ai === 3 && emp === 1) score += 12;
    else if (ai === 2 && emp === 2) score += 3;

    if (opp === 4) score -= 10000;
    else if (opp === 3 && emp === 1) score -= 18;
    else if (opp === 2 && emp === 2) score -= 2;

    if (ai >= 1 && opp === 3) score += 14;
    else if (ai >= 1 && opp === 2) score += 3;
  };

  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      evalWin(board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]);
    }
  }
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      evalWin(board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]);
    }
  }
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      evalWin(board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]);
    }
  }
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 3; c < C4_COLS; c++) {
      evalWin(board[r][c], board[r + 1][c - 1], board[r + 2][c - 2], board[r + 3][c - 3]);
    }
  }

  return score;
}

export interface ConnectFourDecision {
  column: number;
  row: number;
  metrics: AIMetrics;
  heuristic: ConnectFourHeuristicBreakdown;
  candidates: MoveCandidate[];
}

export function computeConnectFourAIMove(
  board: C4Board,
  algorithm: AlgorithmType,
  difficulty: Difficulty,
  configuredDepth: number
): ConnectFourDecision {
  const startTime = performance.now();
  const validCols = getValidColumns(board);

  if (validCols.length === 0) {
    return {
      column: -1,
      row: -1,
      metrics: {
        nodesEvaluated: 0,
        searchDepth: 0,
        thinkingTimeMs: 0,
        algorithm,
        branchesPruned: 0,
      },
      heuristic: evaluateConnectFourDetailed(board),
      candidates: [],
    };
  }

  const effectiveDepth =
    difficulty === 'easy'
      ? 1
      : difficulty === 'medium'
      ? Math.min(2, configuredDepth)
      : Math.max(1, Math.min(6, configuredDepth));

  let nodesEvaluated = 0;
  let maxDepthReached = 0;
  let branchesPruned = 0;

  const work = cloneC4Board(board);

  function search(
    depth: number,
    isMaximizing: boolean,
    alpha: number,
    beta: number
  ): number {
    nodesEvaluated++;
    if (depth > maxDepthReached) maxDepthReached = depth;

    const win = checkC4Winner(work);
    if (win.winner === 'Y') return 100000 - depth * 100;
    if (win.winner === 'R') return -100000 + depth * 100;
    if (win.winner === 'draw') return 0;

    if (depth >= effectiveDepth) {
      return fastEvaluateBoard(work);
    }

    const cols = getValidColumns(work);

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        const r = getAvailableRow(work, c);
        work[r][c] = 'Y';
        const val = search(depth + 1, false, alpha, beta);
        work[r][c] = null;
        if (val > best) best = val;
        if (algorithm === 'alpha-beta') {
          if (best > alpha) alpha = best;
          if (beta <= alpha) {
            branchesPruned += cols.length - 1 - i;
            break;
          }
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        const r = getAvailableRow(work, c);
        work[r][c] = 'R';
        const val = search(depth + 1, true, alpha, beta);
        work[r][c] = null;
        if (val < best) best = val;
        if (algorithm === 'alpha-beta') {
          if (best < beta) beta = best;
          if (beta <= alpha) {
            branchesPruned += cols.length - 1 - i;
            break;
          }
        }
      }
      return best;
    }
  }

  const scoredCols: { col: number; score: number }[] = [];
  let rootAlpha = -Infinity;

  for (const col of validCols) {
    const row = getAvailableRow(work, col);
    work[row][col] = 'Y';
    const score = search(1, false, rootAlpha, Infinity);
    work[row][col] = null;
    scoredCols.push({ col, score });
    if (algorithm === 'alpha-beta' && score > rootAlpha) {
      rootAlpha = score;
    }
  }

  scoredCols.sort((a, b) => b.score - a.score);
  let chosenCol = scoredCols[0].col;

  if (difficulty === 'easy' && scoredCols.length > 1 && Math.random() < 0.55) {
    chosenCol = scoredCols[Math.floor(Math.random() * scoredCols.length)].col;
  } else if (difficulty === 'medium' && scoredCols.length > 1 && Math.random() < 0.25) {
    if (scoredCols[0].score < 50000) {
      chosenCol = scoredCols[1].col;
    }
  }

  const chosenRow = getAvailableRow(board, chosenCol);
  const afterBoard = cloneC4Board(board);
  if (chosenRow >= 0) afterBoard[chosenRow][chosenCol] = 'Y';
  const heuristic = evaluateConnectFourDetailed(afterBoard);

  const endTime = performance.now();
  const thinkingTimeMs = Number((endTime - startTime).toFixed(3));

  const candidates: MoveCandidate[] = scoredCols
    .sort((a, b) => a.col - b.col)
    .map((m) => ({
      actionLabel: `Column ${m.col + 1}`,
      moveIndex: m.col,
      score: m.score,
      selected: m.col === chosenCol,
      note:
        m.score >= 50000
          ? 'Forced win'
          : m.score <= -50000
          ? 'Opponent win threat'
          : m.col === 3
          ? 'Center column'
          : 'Heuristic eval',
    }));

  return {
    column: chosenCol,
    row: chosenRow,
    metrics: {
      nodesEvaluated,
      searchDepth: maxDepthReached,
      thinkingTimeMs,
      algorithm,
      branchesPruned,
    },
    heuristic,
    candidates,
  };
}
