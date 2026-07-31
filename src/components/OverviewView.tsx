import React from 'react';
import { IncidentReport, NocStats, TimeRange, AuthUser } from '../types';
import { StatCards } from './StatCards';
import { ReportsTable } from './ReportsTable';
import { Shield, Activity, Radio, Cpu, Server } from 'lucide-react';

interface OverviewViewProps {
  stats: NocStats;
  reports: IncidentReport[];
  onInspectReport: (report: IncidentReport) => void;
  onEditReport: (report: IncidentReport) => void;
  onDeleteReport: (id: string) => void;
  onQuickStatusChange: (id: string, newStatus: any) => void;
  onInvestigateReport?: (report: IncidentReport) => void;
  onUpdateApprovalStatus?: (reportId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => void;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  isLiveMode: boolean;
  setIsLiveMode: (live: boolean) => void;
  onOpenNewEntry: () => void;
  currentUser?: AuthUser | null;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  stats,
  reports,
  onInspectReport,
  onEditReport,
  onDeleteReport,
  onQuickStatusChange,
  onInvestigateReport,
  onUpdateApprovalStatus,
  timeRange,
  setTimeRange,
  isLiveMode,
  setIsLiveMode,
  onOpenNewEntry,
  currentUser
}) => {
  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white font-mono tracking-tight uppercase flex items-center gap-3">
            <span>NELCO Ltd — NOC Operations Center</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-sky-950 border border-sky-500/40 text-sky-400 font-bold">
              LIVE TELEMETRY
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time entry & tracking dashboard for regional network breakdown outages and telemetry.
          </p>
        </div>
      </div>

      {/* 4 Stat KPI Cards */}
      <StatCards stats={stats} reports={reports} />

      {/* Main Reports Breakdown Table */}
      <ReportsTable
        reports={reports}
        onInspectReport={onInspectReport}
        onEditReport={onEditReport}
        onDeleteReport={onDeleteReport}
        onQuickStatusChange={onQuickStatusChange}
        onInvestigateReport={onInvestigateReport}
        onUpdateApprovalStatus={onUpdateApprovalStatus}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        isLiveMode={isLiveMode}
        setIsLiveMode={setIsLiveMode}
        currentUser={currentUser}
      />
    </div>
  );
};
