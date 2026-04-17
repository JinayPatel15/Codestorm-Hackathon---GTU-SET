import { useState } from 'react';
import { Search, AlertTriangle, Info, CheckCircle2, ChevronRight } from 'lucide-react';
import { analyzeInput } from '../utils/analyzer';
import { AppState, AnalysisResult, HistoryEntry } from '../types';
import { addEntry, saveState, generateId } from '../utils/storage';
import RiskBadge from '../components/RiskBadge';

interface HomeProps {
  appState: AppState;
  onStateChange: (state: AppState) => void;
}

const EXAMPLE_INPUTS = [
  'URGENT: Your account has been compromised. Click here to verify your identity immediately: http://secure-login-portal.net',
  'Hi, just a reminder that your subscription renews next month. No action required.',
  'Congratulations! You have been selected as our lucky winner. Act now to claim your free prize!',
];

export default function Home({ appState, onStateChange }: HomeProps) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const severityColor: Record<string, string> = {
    Low: 'text-emerald-600 bg-emerald-50',
    Medium: 'text-amber-600 bg-amber-50',
    High: 'text-red-600 bg-red-50',
  };

  const resultBorder: Record<string, string> = {
    Safe: 'border-l-emerald-500',
    Suspicious: 'border-l-amber-500',
    Phishing: 'border-l-red-500',
  };

  const handleAnalyze = () => {
    if (!input.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const analysis = analyzeInput(input);
      setResult(analysis);

      const entry: HistoryEntry = {
        id: generateId(),
        input: input.slice(0, 200),
        result: analysis,
        timestamp: Date.now(),
      };

      const updated = addEntry(appState, entry);
      onStateChange(updated);
      saveState(updated);
      setLoading(false);
    }, 600);
  };

  const handleExample = (text: string) => {
    setInput(text);
    setResult(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Threat Analyzer</h1>
        <p className="text-gray-500 text-sm">
          Paste a URL, email body, or message below to detect phishing and social engineering attempts.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-4">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Input Text
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a URL, email subject/body, or suspicious message here..."
          className="w-full h-36 resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-400 font-medium mr-1">Try:</span>
            {EXAMPLE_INPUTS.map((ex, i) => (
              <button
                key={i}
                onClick={() => handleExample(ex)}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-1 rounded-md transition-colors"
              >
                Example {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={handleAnalyze}
            disabled={!input.trim() || loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all duration-150 shadow-sm"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Analyzing...
              </span>
            ) : (
              <>
                <Search size={15} />
                Analyze
              </>
            )}
          </button>
        </div>
      </div>

      {result && (
        <div
          className={`bg-white rounded-2xl border border-gray-200 border-l-4 ${resultBorder[result.label]} shadow-sm p-6 animate-in`}
          style={{ animation: 'fadeSlideIn 0.3s ease-out' }}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Analysis Result</p>
              <div className="flex items-center gap-3">
                <RiskBadge label={result.label} size="lg" />
                <span className={`text-xs font-semibold px-2 py-1 rounded-md ${severityColor[result.severity]}`}>
                  {result.severity} Severity
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Score gained</p>
              <p className="text-xl font-bold text-blue-600">
                +{result.label === 'Phishing' ? 10 : result.label === 'Suspicious' ? 5 : 2}
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <div className="flex items-start gap-2">
              <Info size={15} className="text-gray-400 mt-0.5 shrink-0" />
              <p className="text-sm text-gray-700 leading-relaxed">{result.explanation}</p>
            </div>
          </div>

          {result.reasons.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Detected Patterns ({result.reasons.length})
              </p>
              <ul className="space-y-1.5">
                {result.reasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <AlertTriangle size={13} className="text-amber-500 mt-0.5 shrink-0" />
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.label === 'Safe' && result.reasons.length === 0 && (
            <div className="flex items-center gap-2 text-emerald-700 text-sm">
              <CheckCircle2 size={15} />
              No suspicious patterns detected.
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tips</p>
            {result.label === 'Phishing' && (
              <ul className="space-y-1">
                {[
                  'Do not click any links in this message.',
                  'Report it to your IT/security team.',
                  'Delete the email or message immediately.',
                  'Never provide personal information in response.',
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-sm text-gray-600">
                    <ChevronRight size={13} className="text-red-400 mt-0.5 shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            )}
            {result.label === 'Suspicious' && (
              <ul className="space-y-1">
                {[
                  'Verify the sender through an official channel.',
                  'Do not click links — navigate manually to the website.',
                  'Contact the organization directly if concerned.',
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-sm text-gray-600">
                    <ChevronRight size={13} className="text-amber-400 mt-0.5 shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            )}
            {result.label === 'Safe' && (
              <ul className="space-y-1">
                {[
                  'Always verify unexpected requests even from known sources.',
                  'Keep your software and antivirus up to date.',
                  'Enable two-factor authentication on important accounts.',
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-sm text-gray-600">
                    <ChevronRight size={13} className="text-emerald-400 mt-0.5 shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 bg-blue-50 rounded-2xl border border-blue-100 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-blue-500 uppercase tracking-wider">Awareness Score</p>
            <p className="text-3xl font-bold text-blue-700">{appState.score}</p>
            <p className="text-xs text-blue-400 mt-0.5">{appState.history.length} item(s) analyzed</p>
          </div>
          <div className="text-right text-xs text-blue-400 space-y-1">
            <p>Phishing detected = +10 pts</p>
            <p>Suspicious detected = +5 pts</p>
            <p>Safe content = +2 pts</p>
          </div>
        </div>
      </div>
    </div>
  );
}
