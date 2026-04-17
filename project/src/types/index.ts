export type RiskLabel = 'Safe' | 'Suspicious' | 'Phishing';
export type Severity = 'Low' | 'Medium' | 'High';
export type Page = 'home' | 'simulation' | 'dashboard';

export interface AnalysisResult {
  label: RiskLabel;
  severity: Severity;
  explanation: string;
  reasons: string[];
}

export interface HistoryEntry {
  id: string;
  input: string;
  result: AnalysisResult;
  timestamp: number;
}

export interface AppState {
  score: number;
  history: HistoryEntry[];
}

export interface Scenario {
  id: number;
  text: string;
  correctAnswer: RiskLabel;
  explanation: string;
}
