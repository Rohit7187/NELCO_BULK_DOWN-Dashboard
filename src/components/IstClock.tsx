import React, { useState, useEffect } from 'react';
import { Clock, MapPin } from 'lucide-react';

interface IstClockProps {
  compact?: boolean;
  variant?: 'compact' | 'card' | 'sidebar';
  className?: string;
}

export const IstClock: React.FC<IstClockProps> = ({ compact = false, variant, className = '' }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format date and time for Asia/Kolkata (IST)
  const timeStr = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: true,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const dateStr = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const activeVariant = variant || (compact ? 'compact' : 'card');

  if (activeVariant === 'sidebar') {
    return (
      <div 
        className={`bg-[#0b1324] border border-[#1e2c48] hover:border-sky-500/40 p-2.5 rounded-xl text-xs font-mono shadow-inner transition-colors ${className}`}
        title="India Standard Time (IST) - New Delhi"
      >
        <div className="flex items-center justify-between gap-1 mb-1.5 border-b border-[#18253d] pb-1.5">
          <div className="flex items-center gap-1.5 text-slate-300 font-sans font-semibold text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">New Delhi, IN</span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/30 font-bold font-mono uppercase">
            IST (UTC+5:30)
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sky-300 font-extrabold font-mono text-sm tracking-wider">
            <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0 animate-pulse" />
            <span>{timeStr}</span>
          </div>
        </div>
        <div className="text-[10px] text-slate-400 mt-1 font-sans text-right">
          {dateStr}
        </div>
      </div>
    );
  }

  if (activeVariant === 'compact') {
    return (
      <div className={`flex items-center gap-2 bg-[#10192e] border border-[#223252] px-3 py-1.5 rounded-lg text-xs font-mono text-slate-200 ${className}`} title="India Standard Time (IST - New Delhi)">
        <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0 animate-pulse" />
        <div className="flex items-center gap-2">
          <span className="font-bold text-sky-300">{timeStr}</span>
          <span className="text-[10px] text-slate-400 border-l border-[#223252] pl-2 hidden sm:inline">{dateStr}</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/30 font-bold uppercase">IST</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 bg-[#0d1627] border border-[#1e2e4a] px-3.5 py-2 rounded-xl shadow-md ${className}`}>
      <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
        <Clock className="w-4 h-4 text-sky-400 animate-pulse" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-black font-mono text-white tracking-wider">{timeStr}</span>
          <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30 font-mono">
            IST
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-0.5">
          <span className="flex items-center gap-1 text-slate-300">
            <MapPin className="w-3 h-3 text-emerald-400" />
            New Delhi, India
          </span>
          <span>•</span>
          <span>{dateStr}</span>
        </div>
      </div>
    </div>
  );
};
