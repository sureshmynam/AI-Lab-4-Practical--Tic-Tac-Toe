import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GameConfig,
  GameRecord,
  GameType,
  MoveTelemetryRecord,
  PageId,
} from '../types/ai';

const HISTORY_STORAGE_KEY = 'ai_game_arena_history_v1';
const TELEMETRY_STORAGE_KEY = 'ai_game_arena_telemetry_v1';
const CONFIG_STORAGE_KEY = 'ai_game_arena_config_v1';

const DEFAULT_CONFIG: GameConfig = {
  game: 'tic-tac-toe',
  algorithm: 'alpha-beta',
  difficulty: 'hard',
  startingPlayer: 'human',
  connectFourDepth: 4,
  nimInitialStones: 15,
  showAIThinking: true,
};

interface ArenaContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  config: GameConfig;
  updateConfig: (patch: Partial<GameConfig>) => void;
  history: GameRecord[];
  moveTelemetry: MoveTelemetryRecord[];
  recordCompletedGame: (record: Omit<GameRecord, 'id' | 'timestamp'>) => void;
  recordMoveTelemetry: (entry: Omit<MoveTelemetryRecord, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  startConfiguredGame: (overrideGame?: GameType) => void;
}

const ArenaContext = createContext<ArenaContextValue | null>(null);

export function ArenaProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>('dashboard');

  const [config, setConfig] = useState<GameConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [history, setHistory] = useState<GameRecord[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [moveTelemetry, setMoveTelemetry] = useState<MoveTelemetryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(TELEMETRY_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(moveTelemetry));
    } catch {
      // ignore
    }
  }, [moveTelemetry]);

  const updateConfig = (patch: Partial<GameConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const recordCompletedGame = (record: Omit<GameRecord, 'id' | 'timestamp'>) => {
    const newEntry: GameRecord = {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    setHistory((prev) => [newEntry, ...prev].slice(0, 100));
  };

  const recordMoveTelemetry = (entry: Omit<MoveTelemetryRecord, 'id' | 'timestamp'>) => {
    const newEntry: MoveTelemetryRecord = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    setMoveTelemetry((prev) => [newEntry, ...prev].slice(0, 300));
  };

  const clearHistory = () => {
    setHistory([]);
    setMoveTelemetry([]);
  };

  const startConfiguredGame = (overrideGame?: GameType) => {
    const targetGame = overrideGame ?? config.game;
    if (overrideGame) {
      updateConfig({ game: overrideGame });
    }
    setActivePage(targetGame);
  };

  return (
    <ArenaContext.Provider
      value={{
        activePage,
        setActivePage,
        config,
        updateConfig,
        history,
        moveTelemetry,
        recordCompletedGame,
        recordMoveTelemetry,
        clearHistory,
        startConfiguredGame,
      }}
    >
      {children}
    </ArenaContext.Provider>
  );
}

export function useArena(): ArenaContextValue {
  const ctx = useContext(ArenaContext);
  if (!ctx) throw new Error('useArena must be used within ArenaProvider');
  return ctx;
}
