import {
  AlgorithmType,
  TreeNodeDefinition,
  TreeNodeSnapshot,
  TreeStep,
} from '../types/ai';

export type TreeScenarioId = 'classic-ab' | 'nim-6' | 'ttt-endgame';

export interface TreeScenario {
  id: TreeScenarioId;
  title: string;
  description: string;
  nodes: Record<string, TreeNodeDefinition>;
  rootId: string;
}

function buildClassicScenario(): TreeScenario {
  const nodes: Record<string, TreeNodeDefinition> = {
    A: { id: 'A', label: 'A', role: 'MAX', depth: 0, parentId: null, childrenIds: ['B', 'C', 'D'], x: 450, y: 55 },
    B: { id: 'B', label: 'B', role: 'MIN', depth: 1, parentId: 'A', edgeLabel: 'Move 1', childrenIds: ['E', 'F'], x: 170, y: 165 },
    C: { id: 'C', label: 'C', role: 'MIN', depth: 1, parentId: 'A', edgeLabel: 'Move 2', childrenIds: ['G', 'H'], x: 450, y: 165 },
    D: { id: 'D', label: 'D', role: 'MIN', depth: 1, parentId: 'A', edgeLabel: 'Move 3', childrenIds: ['I', 'J'], x: 730, y: 165 },

    E: { id: 'E', label: 'E', role: 'MAX', depth: 2, parentId: 'B', edgeLabel: 'L', childrenIds: ['L1', 'L2'], x: 100, y: 275 },
    F: { id: 'F', label: 'F', role: 'MAX', depth: 2, parentId: 'B', edgeLabel: 'R', childrenIds: ['L3', 'L4'], x: 240, y: 275 },
    G: { id: 'G', label: 'G', role: 'MAX', depth: 2, parentId: 'C', edgeLabel: 'L', childrenIds: ['L5', 'L6'], x: 380, y: 275 },
    H: { id: 'H', label: 'H', role: 'MAX', depth: 2, parentId: 'C', edgeLabel: 'R', childrenIds: ['L7', 'L8'], x: 520, y: 275 },
    I: { id: 'I', label: 'I', role: 'MAX', depth: 2, parentId: 'D', edgeLabel: 'L', childrenIds: ['L9', 'L10'], x: 660, y: 275 },
    J: { id: 'J', label: 'J', role: 'MAX', depth: 2, parentId: 'D', edgeLabel: 'R', childrenIds: ['L11', 'L12'], x: 800, y: 275 },

    L1: { id: 'L1', label: '3', role: 'LEAF', depth: 3, parentId: 'E', staticValue: 3, childrenIds: [], x: 65, y: 385 },
    L2: { id: 'L2', label: '5', role: 'LEAF', depth: 3, parentId: 'E', staticValue: 5, childrenIds: [], x: 135, y: 385 },
    L3: { id: 'L3', label: '6', role: 'LEAF', depth: 3, parentId: 'F', staticValue: 6, childrenIds: [], x: 205, y: 385 },
    L4: { id: 'L4', label: '9', role: 'LEAF', depth: 3, parentId: 'F', staticValue: 9, childrenIds: [], x: 275, y: 385 },
    L5: { id: 'L5', label: '1', role: 'LEAF', depth: 3, parentId: 'G', staticValue: 1, childrenIds: [], x: 345, y: 385 },
    L6: { id: 'L6', label: '2', role: 'LEAF', depth: 3, parentId: 'G', staticValue: 2, childrenIds: [], x: 415, y: 385 },
    L7: { id: 'L7', label: '0', role: 'LEAF', depth: 3, parentId: 'H', staticValue: 0, childrenIds: [], x: 485, y: 385 },
    L8: { id: 'L8', label: '7', role: 'LEAF', depth: 3, parentId: 'H', staticValue: 7, childrenIds: [], x: 555, y: 385 },
    L9: { id: 'L9', label: '8', role: 'LEAF', depth: 3, parentId: 'I', staticValue: 8, childrenIds: [], x: 625, y: 385 },
    L10: { id: 'L10', label: '4', role: 'LEAF', depth: 3, parentId: 'I', staticValue: 4, childrenIds: [], x: 695, y: 385 },
    L11: { id: 'L11', label: '2', role: 'LEAF', depth: 3, parentId: 'J', staticValue: 2, childrenIds: [], x: 765, y: 385 },
    L12: { id: 'L12', label: '9', role: 'LEAF', depth: 3, parentId: 'J', staticValue: 9, childrenIds: [], x: 835, y: 385 },
  };
  return {
    id: 'classic-ab',
    title: 'Classic 3-Ply Adversarial Tree',
    description:
      'A textbook 3-level game tree illustrating how Alpha-Beta Pruning cuts off subtrees H, L4, and J once tighter bounds prove they cannot beat the best discovered line.',
    nodes,
    rootId: 'A',
  };
}

function buildNim6Scenario(): TreeScenario {
  // Nim starting at 6 stones: AI can take 1, 2, or 3 -> leaves 5, 4, or 3
  const nodes: Record<string, TreeNodeDefinition> = {
    N6: { id: 'N6', label: '6', role: 'MAX', depth: 0, parentId: null, childrenIds: ['N5', 'N4', 'N3'], subtitle: '6 stones', x: 450, y: 55 },
    N5: { id: 'N5', label: '5', role: 'MIN', depth: 1, parentId: 'N6', edgeLabel: '-1', childrenIds: ['N5_4', 'N5_3', 'N5_2'], subtitle: '5 left', x: 165, y: 165 },
    N4: { id: 'N4', label: '4', role: 'MIN', depth: 1, parentId: 'N6', edgeLabel: '-2', childrenIds: ['N4_3', 'N4_2', 'N4_1'], subtitle: '4 left', x: 450, y: 165 },
    N3: { id: 'N3', label: '3', role: 'MIN', depth: 1, parentId: 'N6', edgeLabel: '-3', childrenIds: ['N3_0'], subtitle: '3 left', x: 740, y: 165 },

    N5_4: { id: 'N5_4', label: '-1', role: 'LEAF', depth: 2, parentId: 'N5', edgeLabel: '-1', staticValue: -1, subtitle: '4 left', childrenIds: [], x: 75, y: 300 },
    N5_3: { id: 'N5_3', label: '+1', role: 'LEAF', depth: 2, parentId: 'N5', edgeLabel: '-2', staticValue: 1, subtitle: '3 left', childrenIds: [], x: 165, y: 300 },
    N5_2: { id: 'N5_2', label: '+1', role: 'LEAF', depth: 2, parentId: 'N5', edgeLabel: '-3', staticValue: 1, subtitle: '2 left', childrenIds: [], x: 255, y: 300 },

    N4_3: { id: 'N4_3', label: '+1', role: 'LEAF', depth: 2, parentId: 'N4', edgeLabel: '-1', staticValue: 1, subtitle: '3 left', childrenIds: [], x: 360, y: 300 },
    N4_2: { id: 'N4_2', label: '+1', role: 'LEAF', depth: 2, parentId: 'N4', edgeLabel: '-2', staticValue: 1, subtitle: '2 left', childrenIds: [], x: 450, y: 300 },
    N4_1: { id: 'N4_1', label: '+1', role: 'LEAF', depth: 2, parentId: 'N4', edgeLabel: '-3', staticValue: 1, subtitle: '1 left', childrenIds: [], x: 540, y: 300 },

    N3_0: { id: 'N3_0', label: '-1', role: 'LEAF', depth: 2, parentId: 'N3', edgeLabel: '-3', staticValue: -1, subtitle: '0 left (MIN wins)', childrenIds: [], x: 740, y: 300 },
  };
  return {
    id: 'nim-6',
    title: 'Nim (6 Stones) Strategy Tree',
    description:
      'From 6 stones, removing 2 leaves 4 stones (every MIN reply leaves 1–3 stones, guaranteeing AI wins +1). Alpha-Beta immediately discovers -2 is unbeatable and prunes redundant checks.',
    nodes,
    rootId: 'N6',
  };
}

function buildTTTEndgameScenario(): TreeScenario {
  // Tic-Tac-Toe with 3 cells open: X plays first (MAX), O responds (MIN)
  const nodes: Record<string, TreeNodeDefinition> = {
    R: { id: 'R', label: 'Root', role: 'MAX', depth: 0, parentId: null, childrenIds: ['M1', 'M2', 'M3'], subtitle: '3 empty', x: 450, y: 55 },
    M1: { id: 'M1', label: 'X@C3', role: 'MIN', depth: 1, parentId: 'R', edgeLabel: 'Cell 3', childrenIds: ['M1a', 'M1b'], x: 180, y: 170 },
    M2: { id: 'M2', label: 'X@C7', role: 'MIN', depth: 1, parentId: 'R', edgeLabel: 'Cell 7', childrenIds: ['M2a', 'M2b'], x: 450, y: 170 },
    M3: { id: 'M3', label: 'X@C9', role: 'MIN', depth: 1, parentId: 'R', edgeLabel: 'Cell 9', childrenIds: ['M3a', 'M3b'], x: 720, y: 170 },

    M1a: { id: 'M1a', label: '-10', role: 'LEAF', depth: 2, parentId: 'M1', edgeLabel: 'O@C7', staticValue: -10, subtitle: 'O wins', childrenIds: [], x: 110, y: 310 },
    M1b: { id: 'M1b', label: '0', role: 'LEAF', depth: 2, parentId: 'M1', edgeLabel: 'O@C9', staticValue: 0, subtitle: 'Draw', childrenIds: [], x: 250, y: 310 },

    M2a: { id: 'M2a', label: '+10', role: 'LEAF', depth: 2, parentId: 'M2', edgeLabel: 'O@C3', staticValue: 10, subtitle: 'X wins', childrenIds: [], x: 380, y: 310 },
    M2b: { id: 'M2b', label: '+10', role: 'LEAF', depth: 2, parentId: 'M2', edgeLabel: 'O@C9', staticValue: 10, subtitle: 'X fork win', childrenIds: [], x: 520, y: 310 },

    M3a: { id: 'M3a', label: '-10', role: 'LEAF', depth: 2, parentId: 'M3', edgeLabel: 'O@C3', staticValue: -10, subtitle: 'O blocks & wins', childrenIds: [], x: 650, y: 310 },
    M3b: { id: 'M3b', label: '0', role: 'LEAF', depth: 2, parentId: 'M3', edgeLabel: 'O@C7', staticValue: 0, subtitle: 'Draw', childrenIds: [], x: 790, y: 310 },
  };
  return {
    id: 'ttt-endgame',
    title: 'Tic-Tac-Toe Endgame Fork',
    description:
      'X evaluates three remaining squares. After finding a forced +10 fork at Cell 7, Alpha-Beta immediately prunes Cell 9’s second branch once O@C3 scores -10 (β ≤ α).',
    nodes,
    rootId: 'R',
  };
}

export const TREE_SCENARIOS: Record<TreeScenarioId, TreeScenario> = {
  'classic-ab': buildClassicScenario(),
  'nim-6': buildNim6Scenario(),
  'ttt-endgame': buildTTTEndgameScenario(),
};

export function generateTreeExecutionSteps(
  scenarioId: TreeScenarioId,
  algorithm: AlgorithmType
): TreeStep[] {
  const scenario = TREE_SCENARIOS[scenarioId];
  const steps: TreeStep[] = [];

  const state: Record<string, TreeNodeSnapshot> = {};
  for (const id of Object.keys(scenario.nodes)) {
    state[id] = {
      value: null,
      alpha: -Infinity,
      beta: Infinity,
      status: 'unvisited',
    };
  }

  const prunedSet = new Set<string>();
  const bestChildMap: Record<string, string> = {};

  const cloneState = (): Record<string, TreeNodeSnapshot> => {
    const out: Record<string, TreeNodeSnapshot> = {};
    for (const k of Object.keys(state)) {
      out[k] = { ...state[k] };
    }
    return out;
  };

  const pushStep = (
    action: TreeStep['action'],
    activeNodeId: string,
    description: string,
    optimalPathIds: string[] = []
  ) => {
    steps.push({
      stepIndex: steps.length,
      action,
      activeNodeId,
      prunedNodeIds: Array.from(prunedSet),
      optimalPathIds,
      description,
      nodeStates: cloneState(),
    });
  };

  function markSubtreePruned(nodeId: string) {
    prunedSet.add(nodeId);
    state[nodeId].status = 'pruned';
    for (const cid of scenario.nodes[nodeId].childrenIds) {
      markSubtreePruned(cid);
    }
  }

  function traverse(nodeId: string, alpha: number, beta: number): number {
    const node = scenario.nodes[nodeId];
    state[nodeId].alpha = alpha;
    state[nodeId].beta = beta;
    state[nodeId].status = 'active';

    if (node.role === 'LEAF') {
      const val = node.staticValue ?? 0;
      state[nodeId].value = val;
      state[nodeId].status = 'evaluated';
      pushStep(
        'evaluate_leaf',
        nodeId,
        `Evaluate leaf node ${node.label} (static utility = ${val}).`
      );
      return val;
    }

    pushStep(
      'visit',
      nodeId,
      `Visit ${node.role} node ${node.label} with bounds α = ${
        alpha === -Infinity ? '-∞' : alpha
      }, β = ${beta === Infinity ? '+∞' : beta}.`
    );

    if (node.role === 'MAX') {
      let bestVal = -Infinity;
      let localAlpha = alpha;

      for (let i = 0; i < node.childrenIds.length; i++) {
        const cid = node.childrenIds[i];
        const val = traverse(cid, localAlpha, beta);

        if (val > bestVal) {
          bestVal = val;
          bestChildMap[nodeId] = cid;
        }
        state[nodeId].value = bestVal;

        if (algorithm === 'alpha-beta' && bestVal > localAlpha) {
          localAlpha = bestVal;
          state[nodeId].alpha = localAlpha;
        }

        state[nodeId].status = 'active';
        pushStep(
          'update_value',
          nodeId,
          `Backtrack from ${scenario.nodes[cid].label} (${val}) to MAX node ${node.label}. Current best = ${bestVal}${
            algorithm === 'alpha-beta'
              ? `, α = ${localAlpha === -Infinity ? '-∞' : localAlpha}`
              : ''
          }.`
        );

        if (algorithm === 'alpha-beta' && beta <= localAlpha && i < node.childrenIds.length - 1) {
          const prunedLabels: string[] = [];
          for (let j = i + 1; j < node.childrenIds.length; j++) {
            const pid = node.childrenIds[j];
            markSubtreePruned(pid);
            prunedLabels.push(scenario.nodes[pid].label);
          }
          pushStep(
            'prune',
            nodeId,
            `Beta cutoff at MAX node ${node.label}: α (${localAlpha}) ≥ β (${beta}). Pruned remaining branch${
              prunedLabels.length > 1 ? 'es' : ''
            }: ${prunedLabels.join(', ')}.`
          );
          break;
        }
      }

      state[nodeId].status = 'evaluated';
      return bestVal;
    } else {
      // MIN node
      let bestVal = Infinity;
      let localBeta = beta;

      for (let i = 0; i < node.childrenIds.length; i++) {
        const cid = node.childrenIds[i];
        const val = traverse(cid, alpha, localBeta);

        if (val < bestVal) {
          bestVal = val;
          bestChildMap[nodeId] = cid;
        }
        state[nodeId].value = bestVal;

        if (algorithm === 'alpha-beta' && bestVal < localBeta) {
          localBeta = bestVal;
          state[nodeId].beta = localBeta;
        }

        state[nodeId].status = 'active';
        pushStep(
          'update_value',
          nodeId,
          `Backtrack from ${scenario.nodes[cid].label} (${val}) to MIN node ${node.label}. Current best = ${bestVal}${
            algorithm === 'alpha-beta'
              ? `, β = ${localBeta === Infinity ? '+∞' : localBeta}`
              : ''
          }.`
        );

        if (algorithm === 'alpha-beta' && localBeta <= alpha && i < node.childrenIds.length - 1) {
          const prunedLabels: string[] = [];
          for (let j = i + 1; j < node.childrenIds.length; j++) {
            const pid = node.childrenIds[j];
            markSubtreePruned(pid);
            prunedLabels.push(scenario.nodes[pid].label);
          }
          pushStep(
            'prune',
            nodeId,
            `Alpha cutoff at MIN node ${node.label}: α (${alpha}) ≥ β (${localBeta}). Pruned remaining branch${
              prunedLabels.length > 1 ? 'es' : ''
            }: ${prunedLabels.join(', ')}.`
          );
          break;
        }
      }

      state[nodeId].status = 'evaluated';
      return bestVal;
    }
  }

  const rootVal = traverse(scenario.rootId, -Infinity, Infinity);

  // Reconstruct optimal path from root down
  const optimalPath: string[] = [];
  let curr: string | undefined = scenario.rootId;
  while (curr) {
    optimalPath.push(curr);
    state[curr].status = 'optimal';
    curr = bestChildMap[curr];
  }

  pushStep(
    'complete',
    scenario.rootId,
    `Search complete using ${
      algorithm === 'alpha-beta' ? 'Alpha-Beta Pruning' : 'Minimax'
    }. Optimal root value = ${rootVal}. Optimal path: ${optimalPath
      .map((id) => scenario.nodes[id].label)
      .join(' → ')}.`,
    optimalPath
  );

  return steps;
}
