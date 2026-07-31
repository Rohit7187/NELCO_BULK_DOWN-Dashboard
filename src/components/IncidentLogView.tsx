import React, { useState } from 'react';
import { IncidentReport, AuthUser } from '../types';
import { parseDateString, formatDateStandard } from '../utils/dateUtils';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  BarChart3, 
  PieChartIcon, 
  FileSpreadsheet,
  Layers,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Activity,
  Grid,
  Filter,
  TrendingUp,
  Download,
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  MessageSquare,
  Search,
  Lock,
  FileText,
  User,
  Calendar,
  Clock,
  Radio,
  History,
  UserCheck,
  Tag
} from 'lucide-react';

interface IncidentLogViewProps {
  reports: IncidentReport[];
  currentUser?: AuthUser | null;
  initialViewMode?: 'ACTUAL_REASON' | 'RFO_RCA_SHARED' | 'CROSS_MATRIX' | 'MAJOR_INCIDENT_REPORT';
}

// 1. ACTUAL REASON CATEGORIES
export const ACTUAL_REASON_CATEGORIES = [
  'NO COMMON OUTAGE FROM HUB END',
  'OUTAGE FROM HUB END',
  'BACKHAUL FLAPPING ISSUE',
  'BACKHAUL DOWN',
  'HARDWARE-ROUTER FAULTY/DOWN'
] as const;

export type ActualReasonCat = typeof ACTUAL_REASON_CATEGORIES[number];

// Legacy export compatibility
export const RFO_RCA_SHARED_CATEGORIES = ACTUAL_REASON_CATEGORIES;
export type RfoRcaCategory = ActualReasonCat;

export function getActualReasonCategory(report: IncidentReport): ActualReasonCat {
  const val = (report.actualReason || report.resolutionNotes || report.rootCause || '').trim().toLowerCase();
  if (val.includes('no common outage') || val.includes('no common')) return 'NO COMMON OUTAGE FROM HUB END';
  if (val.includes('outage from hub') || val.includes('outage at hub')) return 'OUTAGE FROM HUB END';
  if (val.includes('flapping')) return 'BACKHAUL FLAPPING ISSUE';
  if (val.includes('backhaul down') || val.includes('backhaul link')) return 'BACKHAUL DOWN';
  if (val.includes('hardware') || val.includes('router') || val.includes('faulty')) return 'HARDWARE-ROUTER FAULTY/DOWN';
  
  return 'NO COMMON OUTAGE FROM HUB END';
}

// Legacy alias function
export const getRfoRcaCategory = getActualReasonCategory;

// 2. RFO/RCA SHARED STATUS CATEGORIES
export const RFO_RCA_STATUS_CATEGORIES = [
  'RFO/RCA SHARED (YES)',
  'RFO/RCA PENDING (NO)'
] as const;

export function getRfoRcaSharedStatus(report: IncidentReport): string {
  const val = (report.rfoRcaShared || '').trim().toLowerCase();
  if (val === 'yes' || val.includes('yes') || val.includes('shared')) return 'RFO/RCA SHARED (YES)';
  return 'RFO/RCA PENDING (NO)';
}

const ACTUAL_REASON_COLORS: Record<string, string> = {
  'NO COMMON OUTAGE FROM HUB END': '#38bdf8', // Sky
  'OUTAGE FROM HUB END': '#ef4444',          // Red
  'BACKHAUL FLAPPING ISSUE': '#f59e0b',      // Amber/Orange
  'BACKHAUL DOWN': '#a855f7',                // Purple
  'HARDWARE-ROUTER FAULTY/DOWN': '#10b981'   // Emerald Green
};

const RFO_RCA_STATUS_COLORS: Record<string, string> = {
  'RFO/RCA SHARED (YES)': '#10b981',        // Emerald Green
  'RFO/RCA PENDING (NO)': '#ef4444'          // Red
};

export const IncidentLogView: React.FC<IncidentLogViewProps> = ({ 
  reports,
  currentUser,
  initialViewMode = 'ACTUAL_REASON'
}) => {
  // Main Analytics View Mode: 'ACTUAL_REASON' | 'RFO_RCA_SHARED' | 'CROSS_MATRIX' | 'MAJOR_INCIDENT_REPORT'
  const [viewMode, setViewMode] = useState<'ACTUAL_REASON' | 'RFO_RCA_SHARED' | 'CROSS_MATRIX' | 'MAJOR_INCIDENT_REPORT'>(initialViewMode);
  
  // Specific category sub-filters
  const [selectedActualReason, setSelectedActualReason] = useState<string>('ALL');
  const [selectedRcaStatus, setSelectedRcaStatus] = useState<string>('ALL');
  
  // Major Incident Report specific filter & search states
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [majorAckFilter, setMajorAckFilter] = useState<'ALL' | 'ACKED' | 'PENDING'>('ALL');

  const totalLogs = reports.length || 1;

  // Derive the latest / last logged bulkdown entry
  const sortedReportsDesc = React.useMemo(() => {
    if (!reports || reports.length === 0) return [];
    return [...reports].sort((a, b) => {
      const timeA = parseDateString(a.reportDate)?.getTime() || 0;
      const timeB = parseDateString(b.reportDate)?.getTime() || 0;
      if (timeB !== timeA) return timeB - timeA;
      return (b.id || '').localeCompare(a.id || '');
    });
  }, [reports]);

  const lastBulkdownEntry = sortedReportsDesc.length > 0 ? sortedReportsDesc[0] : null;

  // Filter ONLY Major Incident Reports (> 1000 sites)
  const majorIncidentReports = reports.filter(r => (Number(r.noOfSites) || 0) > 1000);
  const majorTotalSites = majorIncidentReports.reduce((sum, r) => sum + (Number(r.noOfSites) || 0), 0);
  const majorAckedCount = majorIncidentReports.filter(r => r.acknowledged).length;
  const majorPendingCount = majorIncidentReports.length - majorAckedCount;
  const majorRcaSharedCount = majorIncidentReports.filter(r => getRfoRcaSharedStatus(r) === 'RFO/RCA SHARED (YES)').length;

  // Filtered Major Incidents based on search & ack filter
  const filteredMajorIncidents = majorIncidentReports.filter(r => {
    if (majorAckFilter === 'ACKED' && !r.acknowledged) return false;
    if (majorAckFilter === 'PENDING' && r.acknowledged) return false;

    if (majorSearchQuery.trim()) {
      const q = majorSearchQuery.toLowerCase();
      const matchId = (r.id || '').toLowerCase().includes(q);
      const matchCust = (r.customer || '').toLowerCase().includes(q);
      const matchSub = (r.subCustomer || '').toLowerCase().includes(q);
      const matchHub = (r.hubName || '').toLowerCase().includes(q);
      const matchReason = (r.actualReason || '').toLowerCase().includes(q);
      return matchId || matchCust || matchSub || matchHub || matchReason;
    }
    return true;
  });

  // Export CSV specifically for Major Incident Report
  const exportMajorIncidentReportCsv = () => {
    const headers = [
      'Incident ID',
      'Report Date',
      'Mail Time',
      'Customer',
      'Sub Customer',
      'Hub Location',
      'Impacted Sites (>1000)',
      'Actual Reason',
      'Information Shared / Outage Remarks',
      'RFO/RCA Shared',
      'Acknowledged Status',
      'Acknowledged By',
      'Acknowledged At',
      'Outage Investigation Comments'
    ];

    const rows = filteredMajorIncidents.map(r => [
      `"${r.id}"`,
      `"${r.reportDate}"`,
      `"${r.mailTime}"`,
      `"${(r.customer || '').replace(/"/g, '""')}"`,
      `"${(r.subCustomer || '').replace(/"/g, '""')}"`,
      `"${(r.hubName || '').replace(/"/g, '""')}"`,
      r.noOfSites,
      `"${(r.actualReason || '').replace(/"/g, '""')}"`,
      `"${(r.informationSharedToCustomer || '').replace(/"/g, '""')}"`,
      `"${(r.rfoRcaShared || '').replace(/"/g, '""')}"`,
      r.acknowledged ? 'ACKNOWLEDGED' : 'PENDING ACK',
      `"${(r.acknowledgedBy || 'N/A').replace(/"/g, '""')}"`,
      `"${(r.acknowledgedAt || 'N/A').replace(/"/g, '""')}"`,
      `"${((r.outageComments || []).map(c => `${c.author} (${c.timestamp}): ${c.text}`).join('; ')).replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Major_Incident_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- CALCULATIONS FOR ACTUAL REASON ---
  const actualReasonCounts: Record<string, { count: number; sites: number; rcaYes: number }> = {};
  ACTUAL_REASON_CATEGORIES.forEach(cat => {
    actualReasonCounts[cat] = { count: 0, sites: 0, rcaYes: 0 };
  });

  reports.forEach(r => {
    const cat = getActualReasonCategory(r);
    if (!actualReasonCounts[cat]) actualReasonCounts[cat] = { count: 0, sites: 0, rcaYes: 0 };
    actualReasonCounts[cat].count += 1;
    actualReasonCounts[cat].sites += (r.noOfSites || 0);
    if (getRfoRcaSharedStatus(r) === 'RFO/RCA SHARED (YES)') {
      actualReasonCounts[cat].rcaYes += 1;
    }
  });

  const actualReasonPieData = ACTUAL_REASON_CATEGORIES.map(cat => ({
    name: cat,
    value: actualReasonCounts[cat].count,
    sites: actualReasonCounts[cat].sites
  }));

  const actualReasonBarData = ACTUAL_REASON_CATEGORIES.map(cat => ({
    category: cat.length > 20 ? cat.substring(0, 18) + '...' : cat,
    fullName: cat,
    sites: actualReasonCounts[cat].sites,
    logs: actualReasonCounts[cat].count
  }));

  // --- CALCULATIONS FOR RFO/RCA SHARED ---
  const rcaStatusCounts: Record<string, { count: number; sites: number }> = {
    'RFO/RCA SHARED (YES)': { count: 0, sites: 0 },
    'RFO/RCA PENDING (NO)': { count: 0, sites: 0 }
  };

  reports.forEach(r => {
    const status = getRfoRcaSharedStatus(r);
    if (!rcaStatusCounts[status]) rcaStatusCounts[status] = { count: 0, sites: 0 };
    rcaStatusCounts[status].count += 1;
    rcaStatusCounts[status].sites += (r.noOfSites || 0);
  });

  const rcaStatusPieData = RFO_RCA_STATUS_CATEGORIES.map(cat => ({
    name: cat,
    value: rcaStatusCounts[cat].count,
    sites: rcaStatusCounts[cat].sites
  }));

  const totalRcaYes = rcaStatusCounts['RFO/RCA SHARED (YES)'].count;
  const totalRcaNo = rcaStatusCounts['RFO/RCA PENDING (NO)'].count;
  const rcaSharePercentage = totalLogs > 0 ? Math.round((totalRcaYes / totalLogs) * 100) : 0;

  // Filtered reports for standard analytics tables
  const filteredReports = reports.filter(r => {
    if (viewMode === 'ACTUAL_REASON') {
      if (selectedActualReason !== 'ALL' && getActualReasonCategory(r) !== selectedActualReason) return false;
    } else if (viewMode === 'RFO_RCA_SHARED') {
      if (selectedRcaStatus !== 'ALL' && getRfoRcaSharedStatus(r) !== selectedRcaStatus) return false;
    } else {
      if (selectedActualReason !== 'ALL' && getActualReasonCategory(r) !== selectedActualReason) return false;
      if (selectedRcaStatus !== 'ALL' && getRfoRcaSharedStatus(r) !== selectedRcaStatus) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 font-mono">
      {/* Short Entry Card: Last Bulkdown Marked By, Time & Date */}
      {lastBulkdownEntry && (
        <div id="history-last-bulkdown-short-entry" className="bg-[#0b1428] border-2 border-sky-500/50 rounded-xl p-4.5 shadow-[0_0_25px_rgba(56,189,248,0.2)] relative overflow-hidden font-mono">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1c2c4d]">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-500"></span>
              </span>
              <h3 className="text-xs font-black text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
                <History className="w-4 h-4 text-sky-400" />
                LAST BULKDOWN ENTRY (SHORT LOG)
              </h3>
              <span className="bg-sky-950/90 text-sky-300 border border-sky-600/80 text-[10px] font-extrabold px-2.5 py-0.5 rounded shadow-sm">
                {lastBulkdownEntry.id}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 text-[10px] font-bold uppercase">OUTAGE STATUS:</span>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                lastBulkdownEntry.status === 'RESOLVED' 
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-600/80'
                  : 'bg-rose-950 text-rose-300 border-rose-600/80 animate-pulse'
              }`}>
                {lastBulkdownEntry.status}
              </span>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {/* 1. Marked By / Reverted By */}
            <div className="bg-[#060c18] p-3 rounded-xl border border-[#182642] flex flex-col justify-between shadow-inner">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5 tracking-wider">
                <UserCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                MARKED BY
              </span>
              <span className="font-extrabold text-sky-300 text-sm truncate mt-1.5" title={lastBulkdownEntry.revertedBy || lastBulkdownEntry.nocEngineer?.name || 'Rohit Nakhrekar (NOC)'}>
                {lastBulkdownEntry.revertedBy || lastBulkdownEntry.nocEngineer?.name || 'Rohit Nakhrekar (NOC)'}
              </span>
            </div>

            {/* 2. Date */}
            <div className="bg-[#060c18] p-3 rounded-xl border border-[#182642] flex flex-col justify-between shadow-inner">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5 tracking-wider">
                <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                DATE
              </span>
              <span className="font-extrabold text-white text-sm mt-1.5">
                {formatDateStandard(lastBulkdownEntry.reportDate)}
              </span>
            </div>

            {/* 3. Time */}
            <div className="bg-[#060c18] p-3 rounded-xl border border-[#182642] flex flex-col justify-between shadow-inner">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5 tracking-wider">
                <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                TIME
              </span>
              <span className="font-extrabold text-amber-300 text-sm mt-1.5">
                {lastBulkdownEntry.mailTime}
              </span>
            </div>

            {/* 4. Hub & Customer */}
            <div className="bg-[#060c18] p-3 rounded-xl border border-[#182642] flex flex-col justify-between shadow-inner">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5 tracking-wider">
                <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                HUB & CUSTOMER
              </span>
              <span className="font-extrabold text-slate-200 text-xs truncate mt-1.5" title={`${lastBulkdownEntry.hubName} — ${lastBulkdownEntry.customer}`}>
                {lastBulkdownEntry.hubName} — {lastBulkdownEntry.customer}
              </span>
            </div>

            {/* 5. Sites Impacted & Reason */}
            <div className="bg-[#060c18] p-3 rounded-xl border border-[#182642] flex flex-col justify-between shadow-inner">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1.5 tracking-wider">
                <Radio className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                SITES & REASON
              </span>
              <div className="flex items-center justify-between gap-1 mt-1.5">
                <span className="font-extrabold text-rose-300 text-sm">
                  {lastBulkdownEntry.noOfSites} Sites
                </span>
                <span className="text-[10px] font-bold text-slate-300 truncate max-w-[90px]" title={lastBulkdownEntry.actualReason}>
                  {lastBulkdownEntry.actualReason || 'Hub Outage'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Main Header & Mode Selector */}
      <div className="bg-[#0b1222] border border-[#1e293b] p-5 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">
              NELCO NOC Telemetry & Incident Log Center
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Categorized analysis for <strong className="text-sky-300">ACTUAL REASON</strong>, <strong className="text-emerald-300">RFO/RCA SHARED</strong>, and <strong className="text-rose-400">MAJOR INCIDENT REPORT (&gt;1,000 SITES)</strong>
          </p>
        </div>

        {/* 4-Way Mode Switcher Tabs */}
        <div className="flex items-center bg-[#131d33] p-1 rounded-xl border border-[#223252] text-xs flex-wrap gap-1">
          <button
            type="button"
            onClick={() => {
              setViewMode('ACTUAL_REASON');
              setSelectedActualReason('ALL');
            }}
            className={`px-3 py-2 rounded-lg font-bold uppercase transition-all cursor-pointer flex items-center gap-2 ${
              viewMode === 'ACTUAL_REASON'
                ? 'bg-sky-500 text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <PieChartIcon className="w-4 h-4" />
            <span>1. Actual Reason</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode('RFO_RCA_SHARED');
              setSelectedRcaStatus('ALL');
            }}
            className={`px-3 py-2 rounded-lg font-bold uppercase transition-all cursor-pointer flex items-center gap-2 ${
              viewMode === 'RFO_RCA_SHARED'
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>2. RFO/RCA Shared</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('CROSS_MATRIX')}
            className={`px-3 py-2 rounded-lg font-bold uppercase transition-all cursor-pointer flex items-center gap-2 ${
              viewMode === 'CROSS_MATRIX'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>3. Cross Matrix</span>
          </button>

          {/* 4. MAJOR INCIDENT REPORT SEPARATE LOG TAB */}
          <button
            type="button"
            onClick={() => setViewMode('MAJOR_INCIDENT_REPORT')}
            className={`px-3 py-2 rounded-lg font-bold uppercase transition-all cursor-pointer flex items-center gap-2 ${
              viewMode === 'MAJOR_INCIDENT_REPORT'
                ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.5)] ring-1 ring-rose-400'
                : 'text-rose-300 hover:text-white hover:bg-rose-950/60'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-300" />
            <span>4. Major Incident Report</span>
            {majorIncidentReports.length > 0 && (
              <span className="bg-rose-950 text-rose-200 text-[10px] px-1.5 py-0.2 rounded-full border border-rose-700 font-extrabold">
                {majorIncidentReports.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* VIEW 4: SEPARATE MAJOR INCIDENT REPORT LOG SECTION */}
      {viewMode === 'MAJOR_INCIDENT_REPORT' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Executive Header Banner */}
          <div className="p-5 rounded-xl bg-gradient-to-r from-[#170a14] via-[#0b1222] to-[#120a17] border border-rose-900/60 shadow-[0_0_25px_rgba(225,29,72,0.15)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-rose-500 animate-pulse" />
                <h2 className="text-base font-extrabold text-white uppercase tracking-tight font-mono">
                  MAJOR INCIDENT REPORT — NOC OUTAGE LOGS (&gt; 1,000 SITES)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-700 font-bold text-[10px]">
                  SEPARATE LOG REPORT
                </span>
              </div>
              <p className="text-xs text-slate-300 max-w-2xl font-sans">
                Dedicated operational summary of all critical outages exceeding 1,000 affected sites. Contains investigation history, acknowledgment status, and customer impact notes.
              </p>
            </div>

            {/* Standalone Export Button for Major Incident Report */}
            <button
              type="button"
              onClick={exportMajorIncidentReportCsv}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>Export Major Incident Report (CSV)</span>
            </button>
          </div>

          {/* Major Incident Executive KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Major Outages */}
            <div className="p-4 rounded-xl bg-[#0b1222] border border-rose-900/50 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>TOTAL MAJOR OUTAGES</span>
                <ShieldAlert className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-3xl font-extrabold text-white">
                {majorIncidentReports.length}
              </div>
              <p className="text-[11px] text-rose-400 font-semibold">
                Critical Threshold &gt; 1,000 Sites
              </p>
            </div>

            {/* Card 2: Total Impacted Sites */}
            <div className="p-4 rounded-xl bg-[#0b1222] border border-amber-900/50 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>TOTAL SITES IMPACTED</span>
                <Activity className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-extrabold text-amber-300">
                {majorTotalSites.toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-400">
                Sum of sites across major incidents
              </p>
            </div>

            {/* Card 3: Acknowledged Alerts */}
            <div className="p-4 rounded-xl bg-[#0b1222] border border-emerald-900/50 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>ACKNOWLEDGED ALERTS</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-extrabold text-emerald-400">
                {majorAckedCount} <span className="text-xs font-normal text-slate-400">/ {majorIncidentReports.length}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {majorPendingCount > 0 ? `${majorPendingCount} pending acknowledgment` : 'All major alerts acknowledged'}
              </p>
            </div>

            {/* Card 4: RCA Shared Rate */}
            <div className="p-4 rounded-xl bg-[#0b1222] border border-sky-900/50 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>RCA COMPLIANCE RATE</span>
                <FileText className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-3xl font-extrabold text-sky-300">
                {majorIncidentReports.length > 0 ? Math.round((majorRcaSharedCount / majorIncidentReports.length) * 100) : 0}%
              </div>
              <p className="text-[11px] text-slate-400">
                {majorRcaSharedCount} RCAs shared with customers
              </p>
            </div>
          </div>

          {/* Search & Filter Toolbar for Major Incidents */}
          <div className="bg-[#0b1222] border border-[#1e293b] p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[260px]">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={majorSearchQuery}
                onChange={(e) => setMajorSearchQuery(e.target.value)}
                placeholder="Search major incident report by ID, customer, hub, or reason..."
                className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>

            {/* Ack Status Filter */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-bold">Ack Status:</span>
              <div className="flex items-center bg-[#131d33] p-1 rounded-lg border border-[#223252]">
                <button
                  type="button"
                  onClick={() => setMajorAckFilter('ALL')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                    majorAckFilter === 'ALL' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All ({majorIncidentReports.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMajorAckFilter('ACKED')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                    majorAckFilter === 'ACKED' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Acked ({majorAckedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setMajorAckFilter('PENDING')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase transition-all cursor-pointer ${
                    majorAckFilter === 'PENDING' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Pending ({majorPendingCount})
                </button>
              </div>
            </div>
          </div>

          {/* MAJOR INCIDENT REPORT LOG TABLE */}
          <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-white uppercase flex items-center gap-2 tracking-wider">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                MAJOR INCIDENT LOG RECORDS ({filteredMajorIncidents.length} ENTRIES)
              </h3>
              <span className="text-[10px] text-rose-400 font-mono">
                Only showing incidents with &gt; 1,000 sites
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1e293b] text-[11px] text-slate-400 uppercase bg-[#0f172a]">
                    <th className="p-3 border-r border-[#1e293b]">INCIDENT ID</th>
                    <th className="p-3 border-r border-[#1e293b]">CUSTOMER / SUB</th>
                    <th className="p-3 border-r border-[#1e293b]">HUB LOCATION</th>
                    <th className="p-3 border-r border-[#1e293b] text-center">SITES IMPACTED</th>
                    <th className="p-3 border-r border-[#1e293b]">ACTUAL REASON / RCA</th>
                    <th className="p-3 border-r border-[#1e293b] text-center">ACKNOWLEDGEMENT</th>
                    <th className="p-3 border-r border-[#1e293b]">OUTAGE REMARKS / INVESTIGATION NOTES</th>
                    <th className="p-3 whitespace-nowrap">DATE & TIME</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b] text-xs">
                  {filteredMajorIncidents.map((report) => {
                    const siteCount = Number(report.noOfSites) || 0;
                    const comments = report.outageComments || [];

                    return (
                      <tr key={report.id} className="hover:bg-[#131d33]/80 transition-colors">
                        <td className="p-3 border-r border-[#1e293b] font-bold text-sky-300 font-mono">
                          {report.id}
                        </td>

                        {/* Customer & Sub customer */}
                        <td className="p-3 border-r border-[#1e293b]">
                          <span className="font-bold text-white block">{report.customer || 'Customer N/A'}</span>
                          {report.subCustomer && (
                            <span className="text-[10px] text-slate-400 block font-sans">{report.subCustomer}</span>
                          )}
                        </td>

                        {/* Hub */}
                        <td className="p-3 border-r border-[#1e293b] text-slate-200 font-semibold">
                          📍 {report.hubName || 'NOC Hub'}
                        </td>

                        {/* Impacted Sites Pill */}
                        <td className="p-3 border-r border-[#1e293b] text-center whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-full bg-rose-950 text-rose-300 border border-rose-800 font-extrabold text-xs inline-block shadow">
                            ⚡ {siteCount.toLocaleString()} Sites
                          </span>
                        </td>

                        {/* Reason & RCA */}
                        <td className="p-3 border-r border-[#1e293b] space-y-1">
                          <span className="text-slate-200 font-semibold block leading-snug">
                            {report.actualReason || 'Under NOC Investigation'}
                          </span>
                          <span className={`px-2 py-0.2 rounded text-[9px] font-bold uppercase inline-block border ${
                            getRfoRcaSharedStatus(report) === 'RFO/RCA SHARED (YES)'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                              : 'bg-rose-950 text-rose-300 border-rose-700'
                          }`}>
                            RCA: {report.rfoRcaShared || 'NO'}
                          </span>
                        </td>

                        {/* Acknowledgement Status */}
                        <td className="p-3 border-r border-[#1e293b] text-center whitespace-nowrap">
                          {report.acknowledged ? (
                            <div className="space-y-0.5">
                              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold text-[10px] inline-flex items-center gap-1">
                                <CheckCircle className="w-3 h-3 text-emerald-400" />
                                ACKNOWLEDGED
                              </span>
                              <span className="text-[9px] text-slate-400 block font-mono">
                                By {report.acknowledgedBy || 'Admin'} {report.acknowledgedAt && `(${report.acknowledgedAt})`}
                              </span>
                            </div>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold text-[10px] inline-block animate-pulse">
                              PENDING ACK
                            </span>
                          )}
                        </td>

                        {/* Outage Remarks / Investigation Notes */}
                        <td className="p-3 border-r border-[#1e293b] max-w-xs space-y-1.5">
                          <p className="text-[11px] text-slate-300 bg-[#090f1d] p-2 rounded border border-[#1e2d4a] line-clamp-2">
                            {report.informationSharedToCustomer || report.hubReply || 'No customer brief logged yet.'}
                          </p>
                          {comments.length > 0 && (
                            <div className="text-[10px] text-sky-400 bg-sky-950/60 p-1.5 rounded border border-sky-800/60 flex items-start gap-1">
                              <MessageSquare className="w-3 h-3 text-sky-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">
                                <strong>Latest Note:</strong> {comments[comments.length - 1].text}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Date & Time */}
                        <td className="p-3 text-slate-400 whitespace-nowrap text-[11px]">
                          <div>{report.reportDate}</div>
                          <div className="text-[10px] text-slate-500">{report.mailTime}</div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredMajorIncidents.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-slate-500 space-y-2">
                        <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto" />
                        <p className="text-slate-300 font-bold text-sm">No Major Incidents Found</p>
                        <p className="text-xs text-slate-500">
                          {majorSearchQuery ? 'No records match your active search terms.' : 'No outage entries currently exceed the 1,000 sites threshold.'}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: ACTUAL REASON ANALYTICS */}
      {viewMode === 'ACTUAL_REASON' && (
        <div className="space-y-6">
          {/* Top 5 Actual Reason Category Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ACTUAL_REASON_CATEGORIES.map((cat) => {
              const stats = actualReasonCounts[cat] || { count: 0, sites: 0, rcaYes: 0 };
              const isSelected = selectedActualReason === cat;
              const color = ACTUAL_REASON_COLORS[cat] || '#38bdf8';
              const percent = ((stats.count / totalLogs) * 100).toFixed(0);

              return (
                <div
                  key={cat}
                  onClick={() => setSelectedActualReason(isSelected ? 'ALL' : cat)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                    isSelected 
                      ? 'bg-[#131f38] border-sky-400 ring-2 ring-sky-400/30 shadow-[0_0_20px_rgba(56,189,248,0.2)]' 
                      : 'bg-[#0b1222] border-[#1e293b] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: color }}></span>
                    <span className="text-xs text-sky-400 font-extrabold bg-sky-950/80 px-2 py-0.5 rounded border border-sky-800/60">
                      {percent}%
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-100 uppercase leading-snug line-clamp-2 h-8">
                    {cat}
                  </p>
                  <div className="mt-3 pt-2 border-t border-[#1e293b]/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Logs: <strong className="text-white">{stats.count}</strong></span>
                    <span className="text-slate-400">Sites: <strong className="text-sky-300">{stats.sites.toLocaleString()}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts Row for Actual Reason */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Actual Reason Distribution Pie */}
            <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                  <PieChartIcon className="w-4 h-4 text-sky-400" />
                  ACTUAL REASON DISTRIBUTION (LOGS)
                </h3>
                <span className="text-[10px] text-slate-400">
                  Total: {reports.length} Incidents
                </span>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={actualReasonPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {actualReasonPieData.map((entry) => (
                        <Cell key={entry.name} fill={ACTUAL_REASON_COLORS[entry.name] || '#38bdf8'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any, name: any) => [`${val} Incident Logs`, `${name}`]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#1e293b]">
                {ACTUAL_REASON_CATEGORIES.map(cat => (
                  <div key={cat} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACTUAL_REASON_COLORS[cat] }}></span>
                      <span className="text-slate-300 uppercase">{cat}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400">{actualReasonCounts[cat]?.count || 0} logs</span>
                      <span className="text-sky-400 font-bold">{actualReasonCounts[cat]?.sites || 0} sites</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Impacted Sites Bar Chart by Actual Reason */}
            <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-rose-400" />
                  IMPACTED SITES BY ACTUAL REASON
                </h3>
                <span className="text-[10px] text-rose-400 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                  Site Volume Analysis
                </span>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={actualReasonBarData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="category" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any) => [`${val} Sites Impacted`, 'Impacted Sites']}
                    />
                    <Bar dataKey="sites" fill="#38bdf8" radius={[4, 4, 0, 0]}>
                      {actualReasonBarData.map((entry) => (
                        <Cell key={entry.fullName} fill={ACTUAL_REASON_COLORS[entry.fullName] || '#38bdf8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-[#131d33] border border-[#1e293b] p-3 rounded-lg text-xs space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Selected Reason Filter:</span>
                  <span className="font-bold text-sky-400">{selectedActualReason}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Filtered Outage Logs:</span>
                  <span className="font-bold text-white">{filteredReports.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: RFO/RCA SHARED ANALYTICS */}
      {viewMode === 'RFO_RCA_SHARED' && (
        <div className="space-y-6">
          {/* RFO/RCA Shared KPI Summary Banner Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1: RCA Shared YES */}
            <div 
              onClick={() => setSelectedRcaStatus(selectedRcaStatus === 'RFO/RCA SHARED (YES)' ? 'ALL' : 'RFO/RCA SHARED (YES)')}
              className={`p-5 rounded-xl border transition-all cursor-pointer ${
                selectedRcaStatus === 'RFO/RCA SHARED (YES)'
                  ? 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/30'
                  : 'bg-[#0b1222] border-[#1e293b] hover:border-emerald-600/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300 uppercase">RFO/RCA SHARED (YES)</span>
                <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-3xl font-extrabold text-white">{totalRcaYes}</span>
                <span className="text-xs font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  {rcaSharePercentage}% Compliance Rate
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Total Sites Impacted: <strong className="text-emerald-300">{rcaStatusCounts['RFO/RCA SHARED (YES)'].sites.toLocaleString()}</strong>
              </p>
            </div>

            {/* Card 2: RCA Pending NO */}
            <div 
              onClick={() => setSelectedRcaStatus(selectedRcaStatus === 'RFO/RCA PENDING (NO)' ? 'ALL' : 'RFO/RCA PENDING (NO)')}
              className={`p-5 rounded-xl border transition-all cursor-pointer ${
                selectedRcaStatus === 'RFO/RCA PENDING (NO)'
                  ? 'bg-rose-950/40 border-rose-500 ring-2 ring-rose-500/30'
                  : 'bg-[#0b1222] border-[#1e293b] hover:border-rose-600/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300 uppercase">RFO/RCA PENDING (NO)</span>
                <div className="p-2 rounded-lg bg-rose-950 border border-rose-800 text-rose-400">
                  <XCircle className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-3xl font-extrabold text-white">{totalRcaNo}</span>
                <span className="text-xs font-bold text-rose-300 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                  {100 - rcaSharePercentage}% Pending
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pending Sites: <strong className="text-rose-300">{rcaStatusCounts['RFO/RCA PENDING (NO)'].sites.toLocaleString()}</strong>
              </p>
            </div>

            {/* Card 3: Overall RCA Compliance Metric */}
            <div className="p-5 rounded-xl border border-[#1e293b] bg-[#0b1222] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300 uppercase">OVERALL RCA SLA METRIC</span>
                <div className="p-2 rounded-lg bg-sky-950 border border-sky-800 text-sky-400">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Customer SLA Progress:</span>
                  <span className="text-emerald-400 font-bold">{rcaSharePercentage}% Achieved</span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-400 h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(52,211,153,0.8)]"
                    style={{ width: `${rcaSharePercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* RFO/RCA Shared Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* RFO/RCA Shared Ratio Donut */}
            <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                  <PieChartIcon className="w-4 h-4 text-emerald-400" />
                  RFO/RCA SHARED RATIO (YES VS NO)
                </h3>
                <span className="text-[10px] text-slate-400">
                  {totalLogs} Outage Logs
                </span>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={rcaStatusPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {rcaStatusPieData.map((entry) => (
                        <Cell key={entry.name} fill={RFO_RCA_STATUS_COLORS[entry.name] || '#38bdf8'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any, name: any) => [`${val} Incident Logs`, `${name}`]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#1e293b]">
                {RFO_RCA_STATUS_CATEGORIES.map(cat => (
                  <div key={cat} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: RFO_RCA_STATUS_COLORS[cat] }}></span>
                      <span className="text-slate-300 uppercase">{cat}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400">{rcaStatusCounts[cat]?.count || 0} logs</span>
                      <span className="text-sky-400 font-bold">{rcaStatusCounts[cat]?.sites.toLocaleString() || 0} sites</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Impacted Sites per RFO/RCA Status */}
            <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  SITES IMPACTED BY RFO/RCA STATUS
                </h3>
                <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  SLA Coverage
                </span>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rcaStatusPieData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any) => [`${val.toLocaleString()} Sites`, 'Impacted Sites']}
                    />
                    <Bar dataKey="sites" radius={[4, 4, 0, 0]}>
                      {rcaStatusPieData.map((entry) => (
                        <Cell key={entry.name} fill={RFO_RCA_STATUS_COLORS[entry.name] || '#38bdf8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-[#131d33] border border-[#1e293b] p-3 rounded-lg text-xs space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Selected RCA Filter:</span>
                  <span className="font-bold text-emerald-400">{selectedRcaStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Filtered Outages Count:</span>
                  <span className="font-bold text-white">{filteredReports.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: CROSS MATRIX ANALYSIS (ACTUAL REASON × RFO/RCA SHARED) */}
      {viewMode === 'CROSS_MATRIX' && (
        <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1e293b] pb-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Grid className="w-4 h-4 text-amber-400" />
                Cross-Matrix Table: Actual Reason vs RFO/RCA Shared SLA
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Analytical breakdown showing how many RCAs have been shared for each specific Actual Reason category.
              </p>
            </div>
            <span className="text-xs font-bold text-amber-300 bg-amber-950 px-3 py-1 rounded-lg border border-amber-800">
              Executive NOC Overview
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e293b] text-xs text-slate-400 uppercase bg-[#0f172a]">
                  <th className="p-3.5 border-r border-[#1e293b]">ACTUAL REASON CATEGORY</th>
                  <th className="p-3.5 border-r border-[#1e293b] text-center text-emerald-400">RCA SHARED (YES)</th>
                  <th className="p-3.5 border-r border-[#1e293b] text-center text-rose-400">RCA PENDING (NO)</th>
                  <th className="p-3.5 border-r border-[#1e293b] text-center">TOTAL LOGS</th>
                  <th className="p-3.5 border-r border-[#1e293b] text-center">TOTAL SITES</th>
                  <th className="p-3.5 text-center">RCA SHARE RATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b] text-xs">
                {ACTUAL_REASON_CATEGORIES.map((reasonCat) => {
                  const stat = actualReasonCounts[reasonCat];
                  const yesCount = stat.rcaYes;
                  const noCount = stat.count - yesCount;
                  const sharePct = stat.count > 0 ? Math.round((yesCount / stat.count) * 100) : 0;

                  return (
                    <tr key={reasonCat} className="hover:bg-[#131d33] transition-colors">
                      <td className="p-3.5 border-r border-[#1e293b] font-bold text-slate-100 uppercase flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACTUAL_REASON_COLORS[reasonCat] }}></span>
                        <span>{reasonCat}</span>
                      </td>
                      <td className="p-3.5 border-r border-[#1e293b] text-center font-bold text-emerald-400 bg-emerald-950/20">
                        {yesCount}
                      </td>
                      <td className="p-3.5 border-r border-[#1e293b] text-center font-bold text-rose-400 bg-rose-950/20">
                        {noCount}
                      </td>
                      <td className="p-3.5 border-r border-[#1e293b] text-center font-bold text-white">
                        {stat.count}
                      </td>
                      <td className="p-3.5 border-r border-[#1e293b] text-center font-bold text-sky-300">
                        {stat.sites.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                          sharePct >= 80 
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
                            : sharePct >= 40 
                            ? 'bg-amber-950 text-amber-300 border-amber-700' 
                            : 'bg-rose-950 text-rose-300 border-rose-700'
                        }`}>
                          {sharePct}% SHARED
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAILED FILTERED INCIDENT LOGS TABLE (FOR MODES 1-3) */}
      {viewMode !== 'MAJOR_INCIDENT_REPORT' && (
        <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold text-slate-200 uppercase">
                Filtered Incident Log Records ({filteredReports.length})
              </h3>
            </div>

            <div className="flex items-center gap-3 text-xs">
              {(selectedActualReason !== 'ALL' || selectedRcaStatus !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedActualReason('ALL');
                    setSelectedRcaStatus('ALL');
                  }}
                  className="text-sky-400 hover:underline uppercase text-[11px] font-bold cursor-pointer"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e293b] text-[11px] text-slate-400 uppercase bg-[#0f172a]">
                  <th className="p-3 border-r border-[#1e293b]">INCIDENT ID</th>
                  <th className="p-3 border-r border-[#1e293b]">HUB NAME</th>
                  <th className="p-3 border-r border-[#1e293b] text-center">ACTUAL REASON</th>
                  <th className="p-3 border-r border-[#1e293b] text-center">RFO/RCA SHARED</th>
                  <th className="p-3 border-r border-[#1e293b]">CUSTOMER</th>
                  <th className="p-3 border-r border-[#1e293b] text-center">SITES</th>
                  <th className="p-3">DATE / TIME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b] text-xs">
                {filteredReports.map((report) => {
                  const reasonCat = getActualReasonCategory(report);
                  const rcaStatus = getRfoRcaSharedStatus(report);
                  const isRcaShared = rcaStatus === 'RFO/RCA SHARED (YES)';

                  return (
                    <tr key={report.id} className="hover:bg-[#131d33]/60 transition-colors">
                      <td className="p-3 border-r border-[#1e293b] font-bold text-sky-300">{report.id}</td>
                      <td className="p-3 border-r border-[#1e293b] text-slate-200">{report.hubName}</td>
                      
                      {/* Actual Reason Badge */}
                      <td className="p-3 border-r border-[#1e293b] text-center whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border inline-block shadow-sm ${
                          reasonCat === 'HARDWARE-ROUTER FAULTY/DOWN'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            : reasonCat === 'BACKHAUL FLAPPING ISSUE'
                            ? 'bg-amber-950 text-amber-300 border-amber-700'
                            : 'bg-sky-950 text-sky-300 border-sky-700'
                        }`}>
                          {reasonCat}
                        </span>
                      </td>

                      {/* RFO/RCA Shared Badge */}
                      <td className="p-3 border-r border-[#1e293b] text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          isRcaShared
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            : 'bg-rose-950 text-rose-300 border-rose-700'
                        }`}>
                          {isRcaShared ? 'YES (SHARED)' : 'NO (PENDING)'}
                        </span>
                      </td>

                      <td className="p-3 border-r border-[#1e293b] text-slate-300">{report.customer || '—'}</td>
                      <td className="p-3 border-r border-[#1e293b] text-center text-amber-300 font-bold">{report.noOfSites}</td>
                      <td className="p-3 text-slate-400">{report.reportDate} {report.mailTime}</td>
                    </tr>
                  );
                })}
                {filteredReports.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      No incident records match the active Actual Reason and RFO/RCA Shared filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};


