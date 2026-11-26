/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Layout } from './components/Layout';
import { ArenaProvider, useArena } from './context/ArenaContext';
import { AboutProjectPage } from './pages/AboutProjectPage';
import { AlgorithmExplorerPage } from './pages/AlgorithmExplorerPage';
import { ConnectFourPage } from './pages/ConnectFourPage';
import { DashboardPage } from './pages/DashboardPage';
import { GameConfigPage } from './pages/GameConfigPage';
import { GameHistoryPage } from './pages/GameHistoryPage';
import { NimPage } from './pages/NimPage';
import { PerformanceAnalyticsPage } from './pages/PerformanceAnalyticsPage';
import { TicTacToePage } from './pages/TicTacToePage';

function ArenaRouter() {
  const { activePage } = useArena();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'config':
      return <GameConfigPage />;
    case 'tic-tac-toe':
      return <TicTacToePage />;
    case 'connect-four':
      return <ConnectFourPage />;
    case 'nim':
      return <NimPage />;
    case 'explorer':
      return <AlgorithmExplorerPage />;
    case 'analytics':
      return <PerformanceAnalyticsPage />;
    case 'history':
      return <GameHistoryPage />;
    case 'about':
      return <AboutProjectPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <ArenaProvider>
      <Layout>
        <ArenaRouter />
      </Layout>
    </ArenaProvider>
  );
}
