import { Shield } from 'lucide-react';
import { Page } from '../types';

interface NavbarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  score: number;
}

export default function Navbar({ currentPage, onNavigate, score }: NavbarProps) {
  const navItems: { id: Page; label: string }[] = [
    { id: 'home', label: 'Analyzer' },
    { id: 'simulation', label: 'Simulation' },
    { id: 'dashboard', label: 'Dashboard' },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield size={18} className="text-white" />
            </div>
            <span className="font-semibold text-gray-900 text-sm tracking-tight">
              AI Cybersecurity Awareness
            </span>
          </div>

          <div className="flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  currentPage === item.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Score</span>
            <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full min-w-[2.5rem] text-center">
              {score}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
