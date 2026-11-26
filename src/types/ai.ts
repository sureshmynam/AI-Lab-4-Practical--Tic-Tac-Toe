export type PageId =
  | 'dashboard'
  | 'config'
  | 'tic-tac-toe'
  | 'connect-four'
  | 'nim'
  | 'explorer'
  | 'analytics'
  | 'history'
  | 'about';

export type GameType = 'tic-tac-toe' | 'connect-four' | 'nim';
export type AlgorithmType = 'minimax' | 'alpha-beta';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type StartingPlayer = 'human' | 'ai';
export type WinnerType = 'human' | 'ai' | 'draw';

export interface GameConfig {
  game: GameType;
  algorithm: AlgorithmType;
  difficulty: Difficulty;
  startingPlayer: StartingPlayer;
  connectFourDepth: number;
  nimInitialStones: number;
  showAIThinking: boolean;
}

export interface AIMetrics {
  nodesEvaluated: number;
  searchDepth: number;
  thinkingTimeMs: number;
  algorithm: AlgorithmType;
  branchesPruned: number;
}

export interface MoveCandidate {
  actionLabel: string;
  moveIndex: number;
  score: number;
  selected: boolean;
  note?: string;
}

export interface ConnectFourHeuristicBreakdown {
  centerControl: number;
  twoInRow: number;
  threeInRow: number;
  fourInRow: number;
  opponentBlocking: number;
  totalScore: number;
}

export interface GameRecord {
  id: string;
  timestamp: number;
  game: GameType;
  algorithm: AlgorithmType;
  difficulty: Difficulty;
  winner: WinnerType;
  movesCount: number;
  totalThinkingTimeMs: number;
  totalNodesEvaluated: number;
  totalBranchesPruned: number;
  maxDepthReached: number;
}

export interface MoveTelemetryRecord {
  id: string;
  timestamp: number;
  game: GameType;
  algorithm: AlgorithmType;
  nodesEvaluated: number;
  branchesPruned: number;
  searchDepth: number;
  thinkingTimeMs: number;
}

export type TreeNodeRole = 'MAX' | 'MIN' | 'LEAF';

export interface TreeNodeDefinition {
  id: string;
  label: string;
  role: TreeNodeRole;
  depth: number;
  parentId: string | null;
  edgeLabel?: string;
  childrenIds: string[];
  staticValue?: number;
  subtitle?: string;
  x: number;
  y: number;
}

export type TreeStepAction =
  | 'visit'
  | 'evaluate_leaf'
  | 'update_value'
  | 'prune'
  | 'backtrack'
  | 'complete';

export interface TreeNodeSnapshot {
  value: number | null;
  alpha: number;
  beta: number;
  status: 'unvisited' | 'active' | 'evaluated' | 'pruned' | 'optimal';
}

export interface TreeStep {
  stepIndex: number;
  action: TreeStepAction;
  activeNodeId: string;
  prunedNodeIds: string[];
  optimalPathIds: string[];
  description: string;
  nodeStates: Record<string, TreeNodeSnapshot>;
}

export interface BenchmarkComparisonResult {
  id: string;
  label: string;
  game: GameType;
  depth: number;
  minimax: AIMetrics;
  alphaBeta: AIMetrics;
  pruningEfficiencyPct: number;
  speedupRatio: number;
}
