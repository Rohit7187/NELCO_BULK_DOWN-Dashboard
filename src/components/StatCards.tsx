import React from 'react';
import { 
  BarChart2, 
  Radio, 
  Mail, 
  CheckCircle2, 
  TrendingUp, 
  AlertTriangle 
} from 'lucide-react';
import { IncidentReport, NocStats } from '../types';

interface StatCardsProps {
  stats?: NocStats;
  reports?: IncidentReport[];
  onCardClick?: (metricKey: string) => void;
}

export const StatCards: React.FC<StatCardsProps> = ({ stats, reports = [], onCardClick }) => {
  // Calculated live metrics from reports dataset
  const totalBulkdowns = reports.length;
  
  const sitesImpacted = reports.reduce((acc, r) => acc + (Number(r.noOfSites) || 0), 0);

  const mailsReceived = reports.filter(r => Boolean(r.sentByCustomerMailId && r.sentByCustomerMailId.trim().length > 0)).length;

  const rcaProvided = reports.filter(r => (r.rfoRcaShared || '').trim().toLowerCase() === 'yes').length;

  const rcaPercentage = totalBulkdowns > 0 ? Math.round((rcaProvided / totalBulkdowns) * 100) : 0;
  const mailPercentage = totalBulkdowns > 0 ? Math.round((mailsReceived / totalBulkdowns) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 font-mono">
      {/* Card 1: Total Bulkdown Number */}
      <div 
        id="stat-card-bulkdown-number"
        onClick={() => onCardClick?.('bulkdown')}
        className="bg-[#0f172a] border border-[#1e293b] hover:border-[#38bdf8]/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_4px_20px_rgba(15,23,42,0.8)] cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase font-sans">
            TOTAL BULKDOWN NUMBER
          </span>
          <div className="p-2 rounded-lg bg-blue-950/60 border border-blue-800/40 text-sky-400 group-hover:scale-105 transition-transform">
            <BarChart2 className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-3xl font-extrabold text-white font-mono tracking-tight">
            {totalBulkdowns}
          </span>
          <span className="flex items-center gap-1 text-[11px] font-bold text-sky-400 bg-sky-950/80 px-2 py-0.5 rounded border border-sky-800/50">
            <TrendingUp className="w-3 h-3" />
            Total Logged
          </span>
        </div>

        {/* Custom metric progress bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden mt-1">
          <div className="bg-sky-500 h-full rounded-full w-full shadow-[0_0_8px_rgba(56,189,248,0.8)]"></div>
        </div>
      </div>

      {/* Card 2: Sites Impacted */}
      <div 
        id="stat-card-sites-impacted"
        onClick={() => onCardClick?.('sites')}
        className="bg-[#0f172a] border border-[#1e293b] hover:border-rose-500/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_4px_20px_rgba(15,23,42,0.8)] cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase font-sans">
            SITES IMPACTED
          </span>
          <div className="p-2 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-400 group-hover:scale-105 transition-transform">
            <Radio className="w-4 h-4 animate-pulse" />
          </div>
        </div>

        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-3xl font-extrabold text-white font-mono tracking-tight">
            {sitesImpacted.toLocaleString()}
          </span>
          <span className="flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/50">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
            Outage Count
          </span>
        </div>

        {/* Custom metric progress bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden mt-1">
          <div className="bg-rose-500 h-full rounded-full w-[85%] shadow-[0_0_8px_rgba(244,63,94,0.8)]"></div>
        </div>
      </div>

      {/* Card 3: Mail Received by Customer */}
      <div 
        id="stat-card-mail-received"
        onClick={() => onCardClick?.('mail')}
        className="bg-[#0f172a] border border-[#1e293b] hover:border-amber-500/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_4px_20px_rgba(15,23,42,0.8)] cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase font-sans">
            MAIL RECEIVED BY CUSTOMER
          </span>
          <div className="p-2 rounded-lg bg-amber-950/60 border border-amber-800/40 text-amber-400 group-hover:scale-105 transition-transform">
            <Mail className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-3xl font-extrabold text-white font-mono tracking-tight">
            {mailsReceived}
          </span>
          <span className="text-[11px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800/50">
            {mailPercentage}% Logged
          </span>
        </div>

        {/* Custom metric progress bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden mt-1">
          <div className="bg-amber-400 h-full rounded-full w-[90%] shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
        </div>
      </div>

      {/* Card 4: How Many RCA Provided to Customer */}
      <div 
        id="stat-card-rca-provided"
        onClick={() => onCardClick?.('rca')}
        className="bg-[#0f172a] border border-[#1e293b] hover:border-emerald-500/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_4px_20px_rgba(15,23,42,0.8)] cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase font-sans">
            HOW MANY RCA PROVIDED TO CUSTOMER
          </span>
          <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 group-hover:scale-105 transition-transform">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-3xl font-extrabold text-white font-mono tracking-tight">
            {rcaProvided}
          </span>
          <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/50">
            {rcaPercentage}% Shared
          </span>
        </div>

        {/* Custom metric progress bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden mt-1">
          <div 
            className="bg-emerald-400 h-full rounded-full shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"
            style={{ width: `${Math.max(10, rcaPercentage)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

