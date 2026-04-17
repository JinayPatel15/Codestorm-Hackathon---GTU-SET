import { AppState, HistoryEntry, RiskLabel } from '../types';

const STORAGE_KEY = 'cyber_awareness_app';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { score: 0, history: [] };
    return JSON.parse(raw) as AppState;
  } catch {
    return { score: 0, history: [] };
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable
  }
}

export function getScoreIncrement(label: RiskLabel): number {
  if (label === 'Phishing') return 10;
  if (label === 'Suspicious') return 5;
  return 2;
}

export function clearState(): AppState {
  const fresh: AppState = { score: 0, history: [] };
  saveState(fresh);
  return fresh;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function addEntry(state: AppState, entry: HistoryEntry): AppState {
  return {
    score: state.score + getScoreIncrement(entry.result.label),
    history: [entry, ...state.history].slice(0, 100),
  };
}
