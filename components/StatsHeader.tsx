
import React from 'react';

interface StatsHeaderProps {
  playerName: string;
  level: number;
  xp: number;
  lives: number;
}

const StatsHeader: React.FC<StatsHeaderProps> = ({ playerName, level, xp, lives }) => {
  const xpInCurrentLevel = xp % 30;
  const progressPercent = (xpInCurrentLevel / 30) * 100;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
      {/* Player Identity & Level */}
      <div className="glass px-5 py-2 rounded-2xl flex items-center gap-4 shadow-xl">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{playerName || 'Explorer'}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">LVL</span>
            <span className="text-xl font-black text-white">{level}</span>
          </div>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div className="flex flex-col flex-1 min-w-[100px]">
          <div className="flex justify-between items-end mb-1">
            <span className="text-[8px] font-bold text-slate-500 uppercase">XP</span>
            <span className="text-[8px] font-black text-blue-300">{xpInCurrentLevel}/30</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Lives */}
      <div className="glass px-4 py-3 rounded-2xl flex items-center gap-2 shadow-xl">
        {[...Array(3)].map((_, i) => (
          <svg
            key={i}
            className={`w-5 h-5 transition-all duration-500 ${i < lives ? 'text-rose-500 fill-current' : 'text-slate-800 fill-current opacity-30'}`}
            viewBox="0 0 24 24"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        ))}
      </div>
    </div>
  );
};

export default StatsHeader;
