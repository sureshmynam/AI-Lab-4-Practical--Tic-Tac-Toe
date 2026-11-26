import { BenchmarkComparisonResult } from '../types/ai';
import { computeConnectFourAIMove, createEmptyC4Board } from './connectFourAI';
import { computeNimAIMove } from './nimAI';
import { TTTBoard, computeTicTacToeAIMove } from './ticTacToeAI';

export function runLiveComparisonBenchmarks(): BenchmarkComparisonResult[] {
  const results: BenchmarkComparisonResult[] = [];

  // 1. Tic-Tac-Toe Opening (1 move played: O at corner 0)
  const tttOpening: TTTBoard = ['O', null, null, null, null, null, null, null, null];
  const tttMM = computeTicTacToeAIMove(tttOpening, 'minimax', 'hard');
  const tttAB = computeTicTacToeAIMove(tttOpening, 'alpha-beta', 'hard');
  results.push(buildResult('ttt-open', 'Tic-Tac-Toe (Ply 2)', 'tic-tac-toe', tttMM.metrics.searchDepth, tttMM.metrics, tttAB.metrics));

  // 2. Tic-Tac-Toe Midgame (3 moves played)
  const tttMid: TTTBoard = ['O', null, 'X', null, 'O', null, null, null, null];
  const tttMidMM = computeTicTacToeAIMove(tttMid, 'minimax', 'hard');
  const tttMidAB = computeTicTacToeAIMove(tttMid, 'alpha-beta', 'hard');
  results.push(buildResult('ttt-mid', 'Tic-Tac-Toe (Midgame)', 'tic-tac-toe', tttMidMM.metrics.searchDepth, tttMidMM.metrics, tttMidAB.metrics));

  // 3. Connect Four Midgame Depth 3
  const c4Board = createEmptyC4Board();
  c4Board[5][3] = 'R';
  c4Board[5][2] = 'Y';
  c4Board[4][3] = 'R';
  c4Board[5][4] = 'Y';
  c4Board[3][3] = 'R';

  const c4D3MM = computeConnectFourAIMove(c4Board, 'minimax', 'hard', 3);
  const c4D3AB = computeConnectFourAIMove(c4Board, 'alpha-beta', 'hard', 3);
  results.push(buildResult('c4-d3', 'Connect Four (Depth 3)', 'connect-four', 3, c4D3MM.metrics, c4D3AB.metrics));

  // 4. Connect Four Midgame Depth 4
  const c4D4MM = computeConnectFourAIMove(c4Board, 'minimax', 'hard', 4);
  const c4D4AB = computeConnectFourAIMove(c4Board, 'alpha-beta', 'hard', 4);
  results.push(buildResult('c4-d4', 'Connect Four (Depth 4)', 'connect-four', 4, c4D4MM.metrics, c4D4AB.metrics));

  // 5. Nim (14 Stones)
  const nimMM = computeNimAIMove(14, 'minimax', 'hard');
  const nimAB = computeNimAIMove(14, 'alpha-beta', 'hard');
  results.push(buildResult('nim-14', 'Nim (14 Stones)', 'nim', nimMM.metrics.searchDepth, nimMM.metrics, nimAB.metrics));

  return results;
}

function buildResult(
  id: string,
  label: string,
  game: BenchmarkComparisonResult['game'],
  depth: number,
  minimax: BenchmarkComparisonResult['minimax'],
  alphaBeta: BenchmarkComparisonResult['alphaBeta']
): BenchmarkComparisonResult {
  const pruningEfficiencyPct =
    minimax.nodesEvaluated > 0
      ? Number(
          (
            ((minimax.nodesEvaluated - alphaBeta.nodesEvaluated) /
              minimax.nodesEvaluated) *
            100
          ).toFixed(1)
        )
      : 0;

  const speedupRatio =
    alphaBeta.thinkingTimeMs > 0
      ? Number((minimax.thinkingTimeMs / alphaBeta.thinkingTimeMs).toFixed(2))
      : 1;

  return {
    id,
    label,
    game,
    depth,
    minimax,
    alphaBeta,
    pruningEfficiencyPct: Math.max(0, pruningEfficiencyPct),
    speedupRatio: Math.max(0.1, speedupRatio),
  };
}
