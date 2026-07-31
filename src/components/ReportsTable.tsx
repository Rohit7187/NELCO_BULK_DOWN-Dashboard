import React, { useState, useMemo, useEffect } from 'react';
import { 
  IncidentReport, 
  ReportStatus,
  TimeRange,
  ACTUAL_REASONS,
  AuthUser
} from '../types';
import { parseDateString, formatDateStandard } from '../utils/dateUtils';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight, 
  Eye, 
  Edit, 
  Trash2, 
  ArrowUpDown, 
  Filter, 
  CheckCircle, 
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Check,
  X,
  Clock, 
  AlertCircle,
  Calendar,
  Search,
  MessageSquare
} from 'lucide-react';

interface ReportsTableProps {
  reports: IncidentReport[];
  onInspectReport: (report: IncidentReport) => void;
  onEditReport: (report: IncidentReport) => void;
  onDeleteReport: (id: string) => void;
  onQuickStatusChange: (id: string, newStatus: ReportStatus) => void;
  onInvestigateReport?: (report: IncidentReport) => void;
  onUpdateApprovalStatus?: (reportId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => void;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  isLiveMode: boolean;
  setIsLiveMode: (live: boolean) => void;
  currentUser?: AuthUser | null;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
}

export const ReportsTable: React.FC<ReportsTableProps> = ({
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
  currentUser
}) => {
  // Pagination & Sorting state
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortColumn, setSortColumn] = useState<keyof IncidentReport>('reportDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Approval filter & Review Modal State
  const [approvalFilter, setApprovalFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [reviewingReport, setReviewingReport] = useState<IncidentReport | null>(null);
  const [adminReviewNotes, setAdminReviewNotes] = useState<string>('');

  // Calculate Approval Counts
  const approvalCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    reports.forEach(r => {
      const st = r.approvalStatus || 'PENDING';
      if (st === 'APPROVED') approved++;
      else if (st === 'REJECTED') rejected++;
      else pending++;
    });
    return { pending, approved, rejected, total: reports.length };
  }, [reports]);

  // Auto-jump to page 1 whenever new reports are added so the latest entry is immediately visible
  useEffect(() => {
    setCurrentPage(1);
  }, [reports.length]);

  // Adjust default sort direction and column based on selected time range:
  // 'ALL TIME': descending (latest entry reflects first at top)
  // '24h', 'week', 'month', 'year', 'custom': ascending dated order (past to present)
  useEffect(() => {
    setSortColumn('reportDate');
    if (timeRange === 'all') {
      setSortDirection('desc');
    } else {
      setSortDirection('asc');
    }
  }, [timeRange]);
  // Custom Date Range State
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [appliedStartDate, setAppliedStartDate] = useState<string>('');
  const [appliedEndDate, setAppliedEndDate] = useState<string>('');

  // Calculate Dataset Bounds
  const { datasetMinDateStr, datasetMaxDateStr, maxReportTimestamp } = useMemo(() => {
    let minTs = Infinity;
    let maxTs = 0;

    reports.forEach(item => {
      const parsed = parseDateString(item.reportDate);
      if (parsed) {
        const ts = parsed.getTime();
        if (ts < minTs) minTs = ts;
        if (ts > maxTs) maxTs = ts;
      }
    });

    if (maxTs === 0) {
      minTs = Date.now() - 30 * 24 * 60 * 60 * 1000;
      maxTs = Date.now();
    }

    const formatDateInput = (d: Date) => {
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const da = String(d.getDate()).padStart(2, '0');
      return `${yr}-${mo}-${da}`;
    };

    return {
      datasetMinDateStr: formatDateInput(new Date(minTs)),
      datasetMaxDateStr: formatDateInput(new Date(maxTs)),
      maxReportTimestamp: maxTs,
    };
  }, [reports]);

  const handleApplyCustomDate = () => {
    if (!startDate && !endDate) {
      setAppliedStartDate('');
      setAppliedEndDate('');
    } else {
      setAppliedStartDate(startDate);
      setAppliedEndDate(endDate);
    }
    setTimeRange('custom');
    setCurrentPage(1);
  };

  const handleClearCustomDate = () => {
    setStartDate('');
    setEndDate('');
    setAppliedStartDate('');
    setAppliedEndDate('');
    setTimeRange('custom');
    setCurrentPage(1);
  };

  // Reference End Timestamp for Relative Time Ranges (24h, Week, Month, Year)
  const referenceEndMs = useMemo(() => {
    const refDate = new Date(maxReportTimestamp);
    return new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate(), 23, 59, 59, 999).getTime();
  }, [maxReportTimestamp]);

  const getStartOfDayMs = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const yr = parseInt(parts[0], 10);
      const mo = parseInt(parts[1], 10) - 1;
      const da = parseInt(parts[2], 10);
      if (!isNaN(yr) && !isNaN(mo) && !isNaN(da)) {
        return new Date(yr, mo, da, 0, 0, 0, 0).getTime();
      }
    }
    const parsed = parseDateString(dateStr);
    return parsed ? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 0, 0, 0, 0).getTime() : null;
  };

  const getEndOfDayMs = (dateStr: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const yr = parseInt(parts[0], 10);
      const mo = parseInt(parts[1], 10) - 1;
      const da = parseInt(parts[2], 10);
      if (!isNaN(yr) && !isNaN(mo) && !isNaN(da)) {
        return new Date(yr, mo, da, 23, 59, 59, 999).getTime();
      }
    }
    const parsed = parseDateString(dateStr);
    return parsed ? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59, 999).getTime() : null;
  };

  // Filtered and sorted reports with Unified Date Engine
  const filteredReports = useMemo(() => {
    if (reports.length === 0) return [];

    const ONE_DAY_MS = 24 * 60 * 60 * 1000;

    return reports.filter((item) => {
      // Approval Status Filter
      if (approvalFilter !== 'ALL') {
        const itemApproval = item.approvalStatus || 'PENDING';
        if (approvalFilter === 'PENDING' && itemApproval !== 'PENDING') return false;
        if (approvalFilter === 'APPROVED' && itemApproval !== 'APPROVED') return false;
        if (approvalFilter === 'REJECTED' && itemApproval !== 'REJECTED') return false;
      }

      const parsedDate = parseDateString(item.reportDate);
      if (!parsedDate) return true;

      const itemTs = parsedDate.getTime();

      if (timeRange === 'custom') {
        // Must show 0 entries by default until user applies date range or after clearing
        if (!appliedStartDate && !appliedEndDate) {
          return false;
        }

        if (appliedStartDate) {
          const startMs = getStartOfDayMs(appliedStartDate);
          if (startMs !== null && itemTs < startMs) return false;
        }
        if (appliedEndDate) {
          const endMs = getEndOfDayMs(appliedEndDate);
          if (endMs !== null && itemTs > endMs) return false;
        }
        return true;
      }

      if (timeRange === 'all') return true;

      if (timeRange === '24h') {
        return itemTs >= (referenceEndMs - ONE_DAY_MS) && itemTs <= referenceEndMs;
      } else if (timeRange === 'week') {
        return itemTs >= (referenceEndMs - 7 * ONE_DAY_MS) && itemTs <= referenceEndMs;
      } else if (timeRange === 'month') {
        return itemTs >= (referenceEndMs - 30 * ONE_DAY_MS) && itemTs <= referenceEndMs;
      } else if (timeRange === 'year') {
        return itemTs >= (referenceEndMs - 365 * ONE_DAY_MS) && itemTs <= referenceEndMs;
      }

      return true;
    });
  }, [reports, timeRange, startDate, endDate, appliedStartDate, appliedEndDate, referenceEndMs, approvalFilter]);

  const sortedReports = useMemo(() => {
    return [...filteredReports].sort((a, b) => {
      if (sortColumn === 'reportDate') {
        const timeA = parseDateString(a.reportDate)?.getTime() || 0;
        const timeB = parseDateString(b.reportDate)?.getTime() || 0;
        if (timeA !== timeB) {
          if (timeA < timeB) return sortDirection === 'asc' ? -1 : 1;
          if (timeA > timeB) return sortDirection === 'asc' ? 1 : -1;
        }
        // Secondary sort by mail time so the exact latest timestamp is first
        const mailA = a.mailTime || '';
        const mailB = b.mailTime || '';
        if (mailA < mailB) return sortDirection === 'asc' ? -1 : 1;
        if (mailA > mailB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      }

      let valA = a[sortColumn] ?? '';
      let valB = b[sortColumn] ?? '';

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredReports, sortColumn, sortDirection]);

  // Pagination calculation
  const totalEntries = sortedReports.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedReports = sortedReports.slice(startIndex, startIndex + rowsPerPage);

  const totalSitesImpacted = useMemo(() => {
    return filteredReports.reduce((acc, r) => acc + (Number(r.noOfSites) || 0), 0);
  }, [filteredReports]);

  const handleSort = (column: keyof IncidentReport) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  return (
    <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl overflow-hidden shadow-2xl flex flex-col font-mono">
      
      {/* Total Number of Bulkdown Summary Banner */}
      <div className="bg-[#0d1629] px-5 py-3 border-b border-[#1e293b] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#121f38] px-3.5 py-1.5 rounded-lg border border-[#22365c]">
            <span className="text-slate-400 font-bold uppercase text-[11px]">Total Bulkdown Number:</span>
            <span className="text-sky-300 font-extrabold text-sm bg-sky-950 px-2.5 py-0.5 rounded border border-sky-800 shadow-sm">
              {filteredReports.length}
            </span>
          </div>

          <div className="flex items-center gap-2 bg-[#121f38] px-3.5 py-1.5 rounded-lg border border-[#22365c]">
            <span className="text-slate-400 font-bold uppercase text-[11px]">Total Sites Impacted:</span>
            <span className="text-rose-300 font-extrabold text-sm bg-rose-950 px-2.5 py-0.5 rounded border border-rose-800 shadow-sm">
              ⚡ {totalSitesImpacted.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 bg-[#101b30] px-3 py-1 rounded-md border border-[#1d2d4c]">
          <span>Showing Page <strong className="text-white">{currentPage}</strong> of <strong className="text-white">{totalPages}</strong></span>
          <span>•</span>
          <span className="text-sky-300 font-bold">{totalEntries} Filtered Entries</span>
        </div>
      </div>

      {/* Table Top Controls & Filters */}
      <div className="p-4 border-b border-[#1e293b] flex flex-wrap items-center justify-between gap-4 bg-[#0a1120]">
        <div className="flex flex-wrap items-center gap-3">
          {/* Live Status Toggle Pill */}
          <button
            id="btn-live-status-toggle"
            type="button"
            onClick={() => setIsLiveMode(!isLiveMode)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border cursor-pointer ${
              isLiveMode
                ? 'bg-sky-950/80 border-sky-500/60 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isLiveMode ? 'bg-sky-400 animate-pulse' : 'bg-slate-500'}`}></span>
            <span>LIVE STATUS</span>
          </button>

          {/* Approval Status Filter Tabs */}
          <div className="flex items-center bg-[#131d33] p-1 rounded-lg border border-[#1e293b] text-xs font-semibold overflow-x-auto max-w-full">
            <button
              id="filter-approval-all"
              type="button"
              onClick={() => { setApprovalFilter('ALL'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                approvalFilter === 'ALL' ? 'bg-[#223252] text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              ALL STATUS ({approvalCounts.total})
            </button>
            <button
              id="filter-approval-pending"
              type="button"
              onClick={() => { setApprovalFilter('PENDING'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                approvalFilter === 'PENDING'
                  ? 'bg-amber-950 text-amber-300 font-bold border border-amber-500/50 shadow-sm'
                  : 'text-amber-400 hover:text-amber-200'
              }`}
            >
              <Clock className="w-3 h-3 shrink-0" />
              <span>PENDING ({approvalCounts.pending})</span>
            </button>
            <button
              id="filter-approval-approved"
              type="button"
              onClick={() => { setApprovalFilter('APPROVED'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                approvalFilter === 'APPROVED'
                  ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-500/50 shadow-sm'
                  : 'text-emerald-400 hover:text-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 shrink-0" />
              <span>APPROVED ({approvalCounts.approved})</span>
            </button>
            <button
              id="filter-approval-rejected"
              type="button"
              onClick={() => { setApprovalFilter('REJECTED'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                approvalFilter === 'REJECTED'
                  ? 'bg-rose-950 text-rose-300 font-bold border border-rose-500/50 shadow-sm'
                  : 'text-rose-400 hover:text-rose-200'
              }`}
            >
              <XCircle className="w-3 h-3 shrink-0" />
              <span>REJECTED ({approvalCounts.rejected})</span>
            </button>
          </div>
          <div className="flex items-center bg-[#131d33] p-1 rounded-lg border border-[#1e293b] text-xs font-semibold overflow-x-auto max-w-full">
            <button
              id="time-range-24h"
              type="button"
              onClick={() => {
                setTimeRange('24h');
                setSortColumn('reportDate');
                setSortDirection('asc');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                timeRange === '24h' ? 'bg-[#223252] text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              24 HOURS
            </button>
            <button
              id="time-range-week"
              type="button"
              onClick={() => {
                setTimeRange('week');
                setSortColumn('reportDate');
                setSortDirection('asc');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                timeRange === 'week' ? 'bg-[#223252] text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              WEEK
            </button>
            <button
              id="time-range-month"
              type="button"
              onClick={() => {
                setTimeRange('month');
                setSortColumn('reportDate');
                setSortDirection('asc');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                timeRange === 'month' ? 'bg-[#223252] text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              MONTH
            </button>
            <button
              id="time-range-year"
              type="button"
              onClick={() => {
                setTimeRange('year');
                setSortColumn('reportDate');
                setSortDirection('asc');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                timeRange === 'year' ? 'bg-[#223252] text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              YEAR
            </button>
            <button
              id="time-range-all"
              type="button"
              onClick={() => {
                setTimeRange('all');
                setSortColumn('reportDate');
                setSortDirection('desc');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                timeRange === 'all' ? 'bg-[#223252] text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              ALL TIME
            </button>
            <button
              id="time-range-custom"
              type="button"
              onClick={() => {
                setTimeRange('custom');
                setSortColumn('reportDate');
                setSortDirection('asc');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                timeRange === 'custom' ? 'bg-[#223252] text-sky-300 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="w-3 h-3 text-sky-400" />
              <span>CUSTOM</span>
            </button>
          </div>

          {/* Custom Date Range Pickers */}
          {timeRange === 'custom' && (
            <div className="flex items-center gap-2 bg-[#131d33] px-3 py-1 rounded-lg border border-sky-500/40 text-xs text-slate-300 font-mono">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 uppercase font-sans font-bold">FROM:</span>
                <input
                  id="input-filter-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleApplyCustomDate(); }}
                  className="bg-[#0b1222] border border-[#1e293b] text-slate-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 uppercase font-sans font-bold">TO:</span>
                <input
                  id="input-filter-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleApplyCustomDate(); }}
                  className="bg-[#0b1222] border border-[#1e293b] text-slate-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>
              <div className="flex items-center gap-1.5 ml-1">
                <button
                  id="btn-apply-custom-date"
                  type="button"
                  onClick={handleApplyCustomDate}
                  className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white font-sans font-bold text-[10px] uppercase rounded transition-colors cursor-pointer shadow-sm shadow-sky-950 flex items-center gap-1"
                >
                  APPLY
                </button>
                <button
                  id="btn-clear-custom-date"
                  type="button"
                  onClick={handleClearCustomDate}
                  className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-sans font-bold text-[10px] uppercase rounded transition-colors cursor-pointer"
                >
                  CLEAR
                </button>
              </div>
            </div>
          )}


        </div>

        {/* Right Info: Showing count & quick prev/next */}
        <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
          <span>
            Showing <strong className="text-sky-300">{paginatedReports.length}</strong> of <strong className="text-white">{totalEntries}</strong> entries
          </span>
          <div className="flex items-center gap-1 border-l border-[#1e293b] pl-3">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="p-1 rounded bg-[#131d33] hover:bg-[#1a2847] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="p-1 rounded bg-[#131d33] hover:bg-[#1a2847] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Content - Exact 12 Columns from Screenshot */}
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left border-collapse min-w-[1400px]">
          <thead>
            <tr className="border-b border-[#1e293b] bg-[#0f182d] text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">
              {/* 1. Date */}
              <th 
                className="py-3.5 px-3 border-r border-[#1e293b] cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('reportDate')}
              >
                <div className="flex items-center gap-1">
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>

              {/* 2. Time */}
              <th 
                className="py-3.5 px-3 border-r border-[#1e293b] cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('mailTime')}
              >
                <div className="flex items-center gap-1">
                  <span>Time</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>

              {/* 3. HUB */}
              <th className="py-3.5 px-3 border-r border-[#1e293b]">HUB</th>

              {/* 4. Customer */}
              <th className="py-3.5 px-3 border-r border-[#1e293b]">Customer</th>

              {/* 5. SUB Customer */}
              <th className="py-3.5 px-3 border-r border-[#1e293b]">SUB Customer</th>

              {/* 6. Sent By(Customer mail ID) */}
              <th className="py-3.5 px-3 border-r border-[#1e293b] min-w-[180px]">
                Sent By(Customer mail ID)
              </th>

              {/* 7. Reverted By */}
              <th className="py-3.5 px-3 border-r border-[#1e293b]">Reverted By</th>

              {/* 8. Total Sites */}
              <th 
                className="py-3.5 px-3 border-r border-[#1e293b] text-center cursor-pointer hover:text-white transition-colors"
                onClick={() => handleSort('noOfSites')}
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Total Sites</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>

              {/* 9. Information shared to customer */}
              <th className="py-3.5 px-3 border-r border-[#1e293b] min-w-[220px]">
                Information shared to customer
              </th>

              {/* 10. Actual Reason Category */}
              <th className="py-3.5 px-3 border-r border-[#1e293b] min-w-[210px] text-center">
                ACTUAL REASON
              </th>

              {/* 11. MAIL CONTAINS [BRIEF INFORMATION] */}
              <th className="py-3.5 px-3 border-r border-[#1e293b] min-w-[220px]">
                MAIL CONTAINS [BRIEF INFORMATION]
              </th>

              {/* 11. RFO/RCA Shared */}
              <th className="py-3.5 px-3 border-r border-[#1e293b] text-center min-w-[120px]">
                RFO/RCA Shared
              </th>

              {/* 12. Approval Status */}
              <th className="py-3.5 px-3 border-r border-[#1e293b] text-center min-w-[140px]">
                APPROVAL STATUS
              </th>

              {/* Actions */}
              <th className="py-3.5 px-3 text-center min-w-[120px]">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#18243c] text-xs">
            {paginatedReports.length === 0 ? (
              <tr>
                <td colSpan={14} className="py-12 text-center text-slate-400 font-mono">
                  No outage reports found matching filter criteria.
                </td>
              </tr>
            ) : (
              paginatedReports.map((report) => (
                <tr 
                  key={report.id}
                  id={`report-row-${report.id}`}
                  className="hover:bg-[#131d33]/80 transition-colors group font-mono"
                >
                  {/* 1. Date */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] font-semibold text-slate-200 whitespace-nowrap">
                    {formatDateStandard(report.reportDate)}
                  </td>

                  {/* 2. Time */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-sky-300 font-semibold whitespace-nowrap">
                    {report.mailTime}
                  </td>

                  {/* 3. HUB */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-slate-200 font-bold whitespace-nowrap">
                    {report.hubName}
                  </td>

                  {/* 4. Customer */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] font-sans text-slate-200 font-semibold whitespace-nowrap">
                    {report.customer || 'Airtel Enterprise'}
                  </td>

                  {/* 5. SUB Customer */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] font-sans text-slate-300 whitespace-nowrap">
                    {report.subCustomer || 'HDFC Bank Corporate'}
                  </td>

                  {/* 6. Sent By(Customer mail ID) */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-slate-400 text-[11px] truncate max-w-[200px]" title={report.sentByCustomerMailId || 'noc-alerts@airtel.in'}>
                    {report.sentByCustomerMailId || 'noc-alerts@airtel.in'}
                  </td>

                  {/* 7. Reverted By */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-slate-200 whitespace-nowrap">
                    {report.revertedBy || report.nocEngineer?.name || 'John Doe'}
                  </td>

                  {/* 8. Total Sites */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-center font-extrabold text-white text-sm">
                    {report.noOfSites}
                  </td>

                  {/* 9. Information shared to customer */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] font-sans text-slate-300 italic text-[11px] leading-snug">
                    {report.informationSharedToCustomer || report.hubReply}
                  </td>

                  {/* 10. Actual Reason Category Badge */}
                  <td className="py-3 px-3 border-r border-[#18243c] text-center whitespace-nowrap">
                    {(() => {
                      const reason = (report.actualReason || report.resolutionNotes || report.rootCause || 'BACKHAUL FLAPPING ISSUE').trim().toUpperCase();
                      let badgeStyle = "bg-[#3a1b00]/90 text-[#ff9f1c] border-[#c75100]"; // default orange/amber

                      if (reason.includes('HARDWARE') || reason.includes('ROUTER') || reason.includes('FAULTY')) {
                        badgeStyle = "bg-[#062c1d]/90 text-[#2ec4b6] border-[#0f8b8d]"; // green
                      } else if (reason.includes('DOWN') || reason.includes('NO COMMON OUTAGE') || reason.includes('HUB END')) {
                        badgeStyle = "bg-[#3d0814]/90 text-[#ff4d6d] border-[#a31621]"; // red
                      } else if (reason.includes('FLAPPING')) {
                        badgeStyle = "bg-[#3a1b00]/90 text-[#ff9f1c] border-[#c75100]"; // orange/amber
                      }

                      return (
                        <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border font-mono inline-block shadow-sm ${badgeStyle}`}>
                          {reason}
                        </span>
                      );
                    })()}
                  </td>

                  {/* 11. MAIL CONTAINS [BRIEF INFORMATION] */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] font-sans text-slate-300 text-[11px] leading-snug">
                    {report.mailContainsBriefInfo || 'Brief info attached in NOC mail'}
                  </td>

                  {/* 11. RFO/RCA Shared */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-center whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      (report.rfoRcaShared || 'Yes').toLowerCase() === 'yes'
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                        : (report.rfoRcaShared || '').toLowerCase() === 'pending'
                        ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                        : 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                    }`}>
                      {report.rfoRcaShared || 'Yes'}
                    </span>
                  </td>

                  {/* 12. Approval Status Cell */}
                  <td className="py-3.5 px-3 border-r border-[#18243c] text-center whitespace-nowrap">
                    {(() => {
                      const status = report.approvalStatus || 'PENDING';
                      let badgeClass = "bg-amber-950/80 text-amber-300 border-amber-600/60 hover:border-amber-400";
                      let icon = <Clock className="w-3 h-3 text-amber-400 shrink-0" />;
                      let label = "PENDING";

                      if (status === 'APPROVED') {
                        badgeClass = "bg-emerald-950/80 text-emerald-300 border-emerald-600/60 hover:border-emerald-400";
                        icon = <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />;
                        label = "APPROVED";
                      } else if (status === 'REJECTED') {
                        badgeClass = "bg-rose-950/80 text-rose-300 border-rose-600/60 hover:border-rose-400";
                        icon = <XCircle className="w-3 h-3 text-rose-400 shrink-0" />;
                        label = "REJECTED";
                      }

                      return (
                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setReviewingReport(report);
                              setAdminReviewNotes(report.approvalNotes || '');
                            }}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border flex items-center gap-1 transition-all cursor-pointer ${badgeClass}`}
                            title={
                              currentUser?.role === 'ADMIN'
                                ? 'Click to Review & Approve/Reject Entry'
                                : `Approval Status: ${label}`
                            }
                          >
                            {icon}
                            <span>{label}</span>
                          </button>
                          {report.approvedBy && (
                            <span className="text-[9px] text-slate-400 font-sans truncate max-w-[110px]" title={`Reviewed by ${report.approvedBy}`}>
                              by {report.approvedBy.split(' ')[0]}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* Review & Approval Action Button */}
                      <button
                        id={`btn-review-${report.id}`}
                        type="button"
                        onClick={() => {
                          setReviewingReport(report);
                          setAdminReviewNotes(report.approvalNotes || '');
                        }}
                        className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                          (report.approvalStatus || 'PENDING') === 'PENDING'
                            ? 'bg-amber-950/90 text-amber-300 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.3)] animate-pulse'
                            : (report.approvalStatus || 'PENDING') === 'APPROVED'
                            ? 'bg-[#182642] text-emerald-400 hover:bg-emerald-500 hover:text-slate-950'
                            : 'bg-[#182642] text-rose-400 hover:bg-rose-500 hover:text-slate-950'
                        }`}
                        title="Admin Review & Approval/Rejection"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </button>

                      {onInvestigateReport && (
                        <button
                          id={`btn-investigate-${report.id}`}
                          type="button"
                          onClick={() => onInvestigateReport(report)}
                          className="p-1.5 rounded-md bg-[#182642] text-amber-400 hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer relative"
                          title="Investigate Outage & Add Information Comments"
                        >
                          <Search className="w-3.5 h-3.5" />
                          {(report.outageComments?.length || 0) > 0 && (
                            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-sky-400" />
                          )}
                        </button>
                      )}

                      <button
                        id={`btn-inspect-${report.id}`}
                        type="button"
                        onClick={() => onInspectReport(report)}
                        className="p-1.5 rounded-md bg-[#182642] text-sky-400 hover:bg-sky-500 hover:text-slate-950 transition-colors cursor-pointer"
                        title="Inspect Entry"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        id={`btn-edit-${report.id}`}
                        type="button"
                        onClick={() => onEditReport(report)}
                        className="p-1.5 rounded-md bg-[#182642] text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
                        title="Edit Entry"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        id={`btn-delete-${report.id}`}
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                          currentUser?.role === 'ADMIN'
                            ? 'bg-[#182642] text-slate-400 hover:bg-rose-500 hover:text-white'
                            : 'bg-[#111827] text-slate-600 hover:bg-rose-950 hover:text-rose-400'
                        }`}
                        title={
                          currentUser?.role === 'ADMIN'
                            ? 'Delete Entry (Admin Granted)'
                            : 'Delete Entry (Admin Credentials Required)'
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Pagination Controls */}
      <div className="p-4 border-t border-[#1e293b] bg-[#0d1629] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            id="select-rows-per-page"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-[#131d33] border border-[#223252] rounded px-2 py-1 text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div className="flex items-center gap-4">
          <span>
            {startIndex + 1}-{Math.min(startIndex + rowsPerPage, totalEntries)} of {totalEntries}
          </span>

          <div className="flex items-center gap-1">
            <button
              id="btn-page-first"
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="p-1.5 rounded bg-[#131d33] hover:bg-[#1a2847] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              id="btn-page-prev"
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="p-1.5 rounded bg-[#131d33] hover:bg-[#1a2847] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 rounded bg-[#182642] text-sky-400 font-bold border border-sky-500/30">
              {currentPage} / {totalPages}
            </span>

            <button
              id="btn-page-next"
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="p-1.5 rounded bg-[#131d33] hover:bg-[#1a2847] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              id="btn-page-last"
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="p-1.5 rounded bg-[#131d33] hover:bg-[#1a2847] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Admin Entry Approval & Review Modal */}
      {reviewingReport && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#0b1220] border border-[#1e2d4a] rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden font-mono text-slate-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#111c33] border-b border-[#1e2d4a] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold tracking-wide uppercase text-white">
                  ADMIN ENTRY REVIEW & APPROVAL
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReviewingReport(null);
                  setAdminReviewNotes('');
                }}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs">
              {/* Incident Summary Card */}
              <div className="p-4 bg-[#070d18] rounded-xl border border-[#182642] space-y-3 font-mono">
                <div className="flex items-center justify-between pb-2 border-b border-[#182642]">
                  <span className="font-bold text-sky-400 text-sm">{reviewingReport.id}</span>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                    (reviewingReport.approvalStatus || 'PENDING') === 'APPROVED'
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60'
                      : (reviewingReport.approvalStatus || 'PENDING') === 'REJECTED'
                      ? 'bg-rose-950/80 text-rose-300 border-rose-500/60'
                      : 'bg-amber-950/80 text-amber-300 border-amber-500/60'
                  }`}>
                    {(reviewingReport.approvalStatus || 'PENDING')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-slate-300 font-sans">
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block uppercase">HUB & CUSTOMER</span>
                    <p className="font-bold text-white">{reviewingReport.hubName} — {reviewingReport.customer}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block uppercase">DATE & TIME</span>
                    <p className="font-bold text-white">{formatDateStandard(reviewingReport.reportDate)} at {reviewingReport.mailTime}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block uppercase">SITES IMPACTED</span>
                    <p className="font-bold text-amber-400">{reviewingReport.noOfSites} Sites</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono block uppercase">REVERTED BY</span>
                    <p className="font-semibold text-slate-200">{reviewingReport.revertedBy || reviewingReport.nocEngineer?.name}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#182642]">
                  <span className="text-[10px] text-slate-400 font-mono block uppercase">INFORMATION SHARED TO CUSTOMER</span>
                  <p className="text-slate-300 font-sans mt-0.5 italic bg-[#0f192d] p-2.5 rounded-lg border border-[#1e2d4a]">
                    "{reviewingReport.informationSharedToCustomer || reviewingReport.hubReply}"
                  </p>
                </div>

                {reviewingReport.approvedBy && (
                  <div className="pt-2 border-t border-[#182642] text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Reviewed By: <strong className="text-slate-200">{reviewingReport.approvedBy}</strong></span>
                    {reviewingReport.reviewedAt && <span>{reviewingReport.reviewedAt}</span>}
                  </div>
                )}
              </div>

              {/* Admin Review Notes Input */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                  Approval / Rejection Notes & Justification
                </label>
                <textarea
                  value={adminReviewNotes}
                  onChange={(e) => setAdminReviewNotes(e.target.value)}
                  placeholder="Enter optional notes for the audit trail (e.g., 'Verified telemetry logs and confirmed outage source')..."
                  rows={3}
                  className="w-full bg-[#070d18] border border-[#1e2d4a] rounded-xl p-3 text-slate-200 text-xs focus:outline-none focus:border-sky-500 font-sans"
                />
              </div>

              {!currentUser || currentUser.role !== 'ADMIN' ? (
                <div className="p-3 bg-amber-950/60 border border-amber-500/40 text-amber-300 rounded-xl text-xs flex items-center gap-2 font-sans">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Only users with <strong>Admin Login</strong> role can approve or reject entries. Standard NOC users can view status.</span>
                </div>
              ) : null}
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 bg-[#0d1629] border-t border-[#1e2d4a] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setReviewingReport(null);
                  setAdminReviewNotes('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase cursor-pointer"
              >
                Close
              </button>

              {currentUser?.role === 'ADMIN' && (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (onUpdateApprovalStatus && reviewingReport) {
                        onUpdateApprovalStatus(
                          reviewingReport.id,
                          'REJECTED',
                          adminReviewNotes.trim() || 'Entry rejected by Admin'
                        );
                      }
                      setReviewingReport(null);
                      setAdminReviewNotes('');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Entry</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onUpdateApprovalStatus && reviewingReport) {
                        onUpdateApprovalStatus(
                          reviewingReport.id,
                          'APPROVED',
                          adminReviewNotes.trim() || 'Entry approved by Admin'
                        );
                      }
                      setReviewingReport(null);
                      setAdminReviewNotes('');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Entry</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
