import { Download, Trash2, TrendingUp, Activity, Target, Clock } from 'lucide-react';
import { AppState } from '../types';
import { clearState } from '../utils/storage';
import RiskBadge from '../components/RiskBadge';

interface DashboardProps {
  appState: AppState;
  onStateChange: (state: AppState) => void;
}

function formatDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

export default function Dashboard({ appState, onStateChange }: DashboardProps) {
  const { score, history } = appState;

  const phishingCount = history.filter((h) => h.result.label === 'Phishing').length;
  const suspiciousCount = history.filter((h) => h.result.label === 'Suspicious').length;
  const safeCount = history.filter((h) => h.result.label === 'Safe').length;
  const total = history.length;

  const maxScore = total * 10;
  const progressPercent = maxScore > 0 ? Math.min((score / maxScore) * 100, 100) : 0;
  const levelScore = Math.min(score, 100);
  const levelLabel = score >= 80 ? 'Expert' : score >= 50 ? 'Advanced' : score >= 20 ? 'Intermediate' : 'Beginner';
  const levelColor = score >= 80 ? 'text-emerald-600' : score >= 50 ? 'text-blue-600' : score >= 20 ? 'text-amber-600' : 'text-gray-500';

  const handleDownload = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const historyRows = history
      .map(
        (h, i) => `
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <td style="padding: 10px 12px; font-size: 12px; color: #6b7280;">${i + 1}</td>
          <td style="padding: 10px 12px; font-size: 12px; max-width: 300px; word-break: break-word;">${h.input}</td>
          <td style="padding: 10px 12px; font-size: 12px; font-weight: 600; color: ${h.result.label === 'Phishing' ? '#dc2626' : h.result.label === 'Suspicious' ? '#d97706' : '#059669'};">${h.result.label}</td>
          <td style="padding: 10px 12px; font-size: 12px; color: #6b7280;">${formatDate(h.timestamp)}</td>
        </tr>
      `
      )
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Cybersecurity Awareness Report</title>
        <style>
          body { font-family: system-ui, sans-serif; margin: 40px; color: #111827; }
          h1 { font-size: 24px; font-weight: 700; margin-bottom: 4px; }
          .subtitle { font-size: 14px; color: #6b7280; margin-bottom: 32px; }
          .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
          .stat-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; text-align: center; }
          .stat-value { font-size: 28px; font-weight: 700; color: #1d4ed8; }
          .stat-label { font-size: 12px; color: #9ca3af; margin-top: 4px; }
          .progress-bar { background: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden; margin-bottom: 4px; }
          .progress-fill { background: #2563eb; height: 100%; border-radius: 4px; }
          table { width: 100%; border-collapse: collapse; font-family: system-ui, sans-serif; }
          th { background: #f3f4f6; text-align: left; padding: 10px 12px; font-size: 11px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em; }
          tr:hover { background: #f9fafb; }
          @media print { body { margin: 20px; } }
        </style>
      </head>
      <body>
        <h1>Cybersecurity Awareness Report</h1>
        <p class="subtitle">Generated on ${new Date().toLocaleString()} &nbsp;|&nbsp; AI Cybersecurity Awareness Tool</p>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${score}</div>
            <div class="stat-label">Awareness Score</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${total}</div>
            <div class="stat-label">Total Analyses</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color: #dc2626;">${phishingCount}</div>
            <div class="stat-label">Phishing Detected</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color: #059669;">${safeCount}</div>
            <div class="stat-label">Safe Items</div>
          </div>
        </div>

        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 16px; margin-bottom: 32px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="font-size: 13px; font-weight: 600; color: #1e40af;">Progress</span>
            <span style="font-size: 13px; font-weight: 600; color: #1d4ed8;">${levelLabel} — ${score} pts</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${levelScore}%;"></div>
          </div>
        </div>

        <h2 style="font-size: 16px; font-weight: 600; margin-bottom: 12px;">Analysis History</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Input</th>
              <th>Result</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${historyRows || '<tr><td colspan="4" style="text-align:center; padding: 20px; color: #9ca3af;">No history yet.</td></tr>'}
          </tbody>
        </table>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 250);
  };

  const handleClear = () => {
    if (!window.confirm('Clear all history and reset score? This cannot be undone.')) return;
    onStateChange(clearState());
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
          <p className="text-gray-500 text-sm">Track your awareness progress and review past analyses.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm"
          >
            <Download size={14} />
            Download Report
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 border border-gray-200 hover:border-red-200 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: TrendingUp, label: 'Awareness Score', value: score, color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: Activity, label: 'Total Analyses', value: total, color: 'text-gray-700', bg: 'bg-gray-50' },
          { icon: Target, label: 'Phishing Found', value: phishingCount, color: 'text-red-600', bg: 'bg-red-50' },
          { icon: Clock, label: 'Suspicious Found', value: suspiciousCount, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className={`w-8 h-8 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon size={15} className={stat.color} />
              </div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Awareness Level</p>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${levelColor}`}>{levelLabel}</span>
              <span className="text-gray-400 text-sm">{score} points</span>
            </div>
          </div>
          <div className="text-right text-xs text-gray-400 space-y-0.5">
            <p>Beginner: 0–19</p>
            <p>Intermediate: 20–49</p>
            <p>Advanced: 50–79</p>
            <p>Expert: 80+</p>
          </div>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${levelScore}%`,
              background: score >= 80 ? '#10b981' : score >= 50 ? '#2563eb' : score >= 20 ? '#f59e0b' : '#9ca3af',
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-300 mt-1">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>

      {total > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Result Breakdown</p>
          <div className="space-y-3">
            {[
              { label: 'Safe', count: safeCount, color: 'bg-emerald-500' },
              { label: 'Suspicious', count: suspiciousCount, color: 'bg-amber-500' },
              { label: 'Phishing', count: phishingCount, color: 'bg-red-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="text-xs font-medium text-gray-600 w-20">{item.label}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: total > 0 ? `${(item.count / total) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-xs text-gray-400 w-8 text-right">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Analysis History</p>
          <span className="text-xs text-gray-300">{total} entries</span>
        </div>
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <Activity size={20} className="text-gray-300" />
            </div>
            <p className="text-sm text-gray-400 font-medium">No analyses yet</p>
            <p className="text-xs text-gray-300 mt-1">Head to the Analyzer page to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {history.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0 pr-4">
                  <p className="text-sm text-gray-800 truncate">{entry.input}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(entry.timestamp)}</p>
                </div>
                <RiskBadge label={entry.result.label} size="sm" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
