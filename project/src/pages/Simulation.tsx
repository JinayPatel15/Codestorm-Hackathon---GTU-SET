import { useState, useEffect } from 'react';
import { RotateCcw, ArrowRight, CheckCircle2, XCircle, BookOpen } from 'lucide-react';
import { scenarios } from '../data/scenarios';
import { AppState, RiskLabel, Scenario } from '../types';
import { addEntry, saveState, generateId } from '../utils/storage';
import RiskBadge from '../components/RiskBadge';

interface SimulationProps {
  appState: AppState;
  onStateChange: (state: AppState) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Simulation({ appState, onStateChange }: SimulationProps) {
  const [queue, setQueue] = useState<Scenario[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<RiskLabel | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setQueue(shuffleArray(scenarios));
  }, []);

  const current = queue[index];

  const options: RiskLabel[] = ['Safe', 'Suspicious', 'Phishing'];

  const optionStyle: Record<RiskLabel, { base: string; selected: string; correct: string; wrong: string }> = {
    Safe: {
      base: 'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 text-gray-700',
      selected: 'border-emerald-400 bg-emerald-50 text-emerald-700',
      correct: 'border-emerald-500 bg-emerald-100 text-emerald-800',
      wrong: 'border-red-300 bg-red-50 text-red-700',
    },
    Suspicious: {
      base: 'border-gray-200 hover:border-amber-300 hover:bg-amber-50 text-gray-700',
      selected: 'border-amber-400 bg-amber-50 text-amber-700',
      correct: 'border-amber-500 bg-amber-100 text-amber-800',
      wrong: 'border-red-300 bg-red-50 text-red-700',
    },
    Phishing: {
      base: 'border-gray-200 hover:border-red-300 hover:bg-red-50 text-gray-700',
      selected: 'border-red-400 bg-red-50 text-red-700',
      correct: 'border-red-500 bg-red-100 text-red-800',
      wrong: 'border-red-300 bg-red-50 text-red-700',
    },
  };

  const getButtonClass = (option: RiskLabel) => {
    const s = optionStyle[option];
    if (!selected) return `border ${s.base}`;
    if (option === current.correctAnswer) return `border-2 ${s.correct}`;
    if (option === selected && option !== current.correctAnswer) return `border-2 ${s.wrong}`;
    return `border border-gray-100 bg-gray-50 text-gray-400`;
  };

  const handleSelect = (option: RiskLabel) => {
    if (selected) return;
    setSelected(option);
    const isCorrect = option === current.correctAnswer;
    const scoreGain = isCorrect ? 10 : 0;
    setSessionScore((s) => s + scoreGain);
    setCorrect((c) => c + (isCorrect ? 1 : 0));
    setTotal((t) => t + 1);

    const entry = {
      id: generateId(),
      input: `[Simulation] ${current.text.slice(0, 100)}`,
      result: {
        label: current.correctAnswer,
        severity: current.correctAnswer === 'Phishing' ? 'High' as const : current.correctAnswer === 'Suspicious' ? 'Medium' as const : 'Low' as const,
        explanation: current.explanation,
        reasons: [],
      },
      timestamp: Date.now(),
    };

    const pts = isCorrect ? 10 : 2;
    const updated = { ...appState, score: appState.score + pts, history: [entry, ...appState.history].slice(0, 100) };
    onStateChange(updated);
    saveState(updated);
  };

  const handleNext = () => {
    const nextIndex = (index + 1) % queue.length;
    if (nextIndex === 0) {
      setQueue(shuffleArray(scenarios));
    }
    setIndex(nextIndex);
    setSelected(null);
  };

  const handleRestart = () => {
    setQueue(shuffleArray(scenarios));
    setIndex(0);
    setSelected(null);
    setSessionScore(0);
    setCorrect(0);
    setTotal(0);
  };

  if (!current) return null;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Phishing Simulation</h1>
          <p className="text-gray-500 text-sm">Read the message carefully and identify the threat level.</p>
        </div>
        <button
          onClick={handleRestart}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 px-3 py-2 rounded-xl hover:bg-gray-50 transition-all"
        >
          <RotateCcw size={13} />
          Restart
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Session Score', value: sessionScore, color: 'text-blue-600' },
          { label: 'Correct', value: `${correct}/${total}`, color: 'text-emerald-600' },
          { label: 'Accuracy', value: `${accuracy}%`, color: total === 0 ? 'text-gray-400' : accuracy >= 70 ? 'text-emerald-600' : 'text-red-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-xs text-gray-400 font-medium mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm mb-4">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100">
          <BookOpen size={14} className="text-gray-400" />
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Scenario {(index % scenarios.length) + 1} of {scenarios.length}
          </span>
        </div>
        <div className="px-6 py-5">
          <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap font-mono bg-gray-50 rounded-xl p-4 border border-gray-200">
            {current.text}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Your Assessment</p>
        <div className="grid grid-cols-3 gap-3">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={!!selected}
              className={`relative py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-150 ${getButtonClass(option)}`}
            >
              <div className="flex items-center justify-center gap-2">
                {selected && option === current.correctAnswer && (
                  <CheckCircle2 size={14} className="text-emerald-500" />
                )}
                {selected && option === selected && option !== current.correctAnswer && (
                  <XCircle size={14} className="text-red-500" />
                )}
                {option}
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Correct Answer</p>
              <RiskBadge label={current.correctAnswer} size="md" />
            </div>
            {selected === current.correctAnswer ? (
              <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl text-sm font-semibold">
                <CheckCircle2 size={15} />
                Correct! +10 pts
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-2 rounded-xl text-sm font-semibold">
                <XCircle size={15} />
                Incorrect
              </div>
            )}
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">{current.explanation}</p>
        </div>
      )}

      {selected && (
        <button
          onClick={handleNext}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-150 shadow-sm text-sm"
        >
          Next Scenario
          <ArrowRight size={15} />
        </button>
      )}

      {!selected && (
        <div className="text-center text-xs text-gray-400 py-2">
          Select your answer above to continue
        </div>
      )}
    </div>
  );
}
