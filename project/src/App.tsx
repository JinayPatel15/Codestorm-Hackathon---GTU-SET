import { useState, useEffect } from 'react';
import { AppState, Page } from './types';
import { loadState, saveState } from './utils/storage';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Simulation from './pages/Simulation';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [appState, setAppState] = useState<AppState>({ score: 0, history: [] });

  useEffect(() => {
    setAppState(loadState());
  }, []);

  const handleStateChange = (newState: AppState) => {
    setAppState(newState);
    saveState(newState);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar currentPage={page} onNavigate={setPage} score={appState.score} />
      <main>
        {page === 'home' && <Home appState={appState} onStateChange={handleStateChange} />}
        {page === 'simulation' && <Simulation appState={appState} onStateChange={handleStateChange} />}
        {page === 'dashboard' && <Dashboard appState={appState} onStateChange={handleStateChange} />}
      </main>
    </div>
  );
}
