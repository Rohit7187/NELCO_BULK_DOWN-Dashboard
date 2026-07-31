import React from 'react';
import { 
  Bell, 
  ShieldAlert, 
  X, 
  Layers, 
  CheckCircle, 
  Trash2, 
  Search, 
  MessageSquare,
  Clock,
  ChevronRight,
  Lock
} from 'lucide-react';
import { IncidentReport, AuthUser } from '../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  reports: IncidentReport[];
  currentUser: AuthUser | null;
  onAcknowledge: (reportId: string) => void;
  onClear: (reportId: string) => void;
  onInvestigate: (report: IncidentReport) => void;
  onClearAll?: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  reports,
  currentUser,
  onAcknowledge,
  onClear,
  onInvestigate,
  onClearAll,
}) => {
  if (!isOpen) return null;

  const isAdmin = currentUser?.role === 'ADMIN';

  // Filter ONLY entries reported with > 1000 sites that have NOT been cleared
  const highImpactReports = reports.filter(
    (r) => (Number(r.noOfSites) || 0) > 1000 && !r.cleared
  );

  const unacknowledgedCount = highImpactReports.filter(r => !r.acknowledged).length;

  const handleAdminProtectedAction = (action: () => void, actionName: string) => {
    if (!isAdmin) {
      alert(`ADMIN ACCESS RESTRICTED: Only Admin level accounts can ${actionName} major outage alerts. Please switch to an Admin account.`);
      return;
    }
    action();
  };

  return (
    <div className="fixed top-16 right-4 sm:right-6 z-50 w-96 max-w-[calc(100vw-2rem)] bg-[#0e172a] border border-[#223252] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.7)] p-4 text-xs font-mono space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-950/90 border border-rose-600/50 flex items-center justify-center text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.3)]">
            <Bell className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-extrabold text-white uppercase flex items-center gap-1.5 tracking-tight text-xs">
              Major Outage Alerts
            </h3>
            <p className="text-[10px] text-rose-400 font-semibold">
              Entries &gt; 1,000 Sites Reported
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {highImpactReports.length > 0 && onClearAll && (
            <button
              onClick={() => handleAdminProtectedAction(onClearAll, 'clear all')}
              className="text-[10px] text-slate-400 hover:text-rose-300 hover:underline px-1.5 py-0.5 rounded transition-colors cursor-pointer"
              title={isAdmin ? "Clear all alerts" : "Admin access required to clear all alerts"}
            >
              Clear All
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#182642] transition-colors cursor-pointer"
            title="Close notification menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Admin Privilege Restriction Banner for Non-Admins */}
      {!isAdmin && (
        <div className="p-2.5 bg-amber-950/80 border border-amber-600/60 rounded-xl text-amber-300 text-[10px] font-mono flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span><strong>ADMIN ACCESS REQUIRED:</strong> Acknowledging and investigating alerts is restricted to Admin users.</span>
        </div>
      )}

      {/* Threshold filter indicator tag */}
      <div className="flex items-center justify-between bg-[#131d33] px-3 py-1.5 rounded-lg border border-[#223252] text-[10px]">
        <span className="text-slate-400 flex items-center gap-1">
          <Layers className="w-3 h-3 text-sky-400" />
          Threshold: <strong className="text-sky-300">&gt; 1,000 Sites</strong>
        </span>
        <div className="flex items-center gap-1">
          {unacknowledgedCount > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800/60">
              {unacknowledgedCount} Pending
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-[#1c2b48] text-slate-300 font-bold border border-[#2d4068]">
            {highImpactReports.length} Active
          </span>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
        {highImpactReports.length === 0 ? (
          <div className="py-8 px-4 text-center space-y-2 border border-dashed border-[#1e293b] rounded-xl bg-[#0b1222]">
            <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-slate-400 font-bold">No Major Outage Alerts</p>
            <p className="text-[10px] text-slate-500">
              All entries with &gt; 1,000 sites have been cleared or addressed.
            </p>
          </div>
        ) : (
          highImpactReports.map((report) => {
            const siteCount = Number(report.noOfSites) || 0;
            const commentsCount = report.outageComments?.length || 0;

            return (
              <div
                key={report.id}
                className={`group relative p-3 rounded-xl border transition-all space-y-2.5 ${
                  report.acknowledged 
                    ? 'bg-[#0e172a] border-emerald-900/40 hover:border-emerald-700/60' 
                    : 'bg-[#111b30] border-rose-900/40 hover:border-rose-500/60 shadow-md'
                }`}
              >
                {/* Card Top Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-xs group-hover:text-rose-300 transition-colors">
                        {report.customer || 'Customer N/A'}
                      </span>
                      {report.acknowledged && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 text-[9px] font-bold border border-emerald-800/80 flex items-center gap-1">
                          <CheckCircle className="w-2.5 h-2.5" /> Acked
                        </span>
                      )}
                    </div>
                    {report.subCustomer && (
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Sub: {report.subCustomer}
                      </span>
                    )}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 font-extrabold text-[11px] border border-rose-800/80 shadow-sm shrink-0">
                    ⚡ {siteCount.toLocaleString()} Sites
                  </span>
                </div>

                {/* Actual Reason / Info */}
                <p className="text-[11px] text-slate-300 line-clamp-2 bg-[#090f1d] p-2 rounded border border-[#1b2a48]">
                  {report.actualReason || report.informationSharedToCustomer || 'High impact site outage reported.'}
                </p>

                {/* Location & Comments badge */}
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="truncate max-w-[160px] font-semibold text-slate-300">
                    📍 {report.hubName || 'NOC Hub'}
                  </span>
                  {commentsCount > 0 && (
                    <span className="text-sky-400 font-bold flex items-center gap-1 bg-[#101e38] px-1.5 py-0.5 rounded border border-sky-800/50">
                      <MessageSquare className="w-3 h-3" />
                      {commentsCount} {commentsCount === 1 ? 'Note' : 'Notes'}
                    </span>
                  )}
                </div>

                {/* Action Toolbar: Acknowledge | Clear | Investigate */}
                <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#182642]/60">
                  
                  {/* 1. Acknowledge button */}
                  {report.acknowledged ? (
                    <button
                      disabled
                      className="flex items-center justify-center gap-1 px-2 py-1 rounded bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 text-[10px] font-bold cursor-default"
                      title={`Acknowledged by ${report.acknowledgedBy || 'NOC Lead'}`}
                    >
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      <span>Acked</span>
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdminProtectedAction(() => onAcknowledge(report.id), 'acknowledge');
                      }}
                      className={`flex items-center justify-center gap-1 px-2 py-1 rounded text-[10px] font-bold transition-all active:scale-95 cursor-pointer ${
                        isAdmin 
                          ? 'bg-emerald-900/40 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-700/50'
                          : 'bg-slate-800/50 text-slate-400 border border-slate-700 opacity-60'
                      }`}
                      title={isAdmin ? "Mark outage as acknowledged" : "Admin privilege required to acknowledge"}
                    >
                      {!isAdmin && <Lock className="w-2.5 h-2.5 text-amber-400" />}
                      <CheckCircle className="w-3 h-3" />
                      <span>Ack</span>
                    </button>
                  )}

                  {/* 2. Clear button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdminProtectedAction(() => onClear(report.id), 'clear');
                    }}
                    className={`flex items-center justify-center gap-1 px-2 py-1 rounded text-[10px] font-bold transition-all active:scale-95 cursor-pointer ${
                      isAdmin
                        ? 'bg-slate-800/80 hover:bg-rose-950 hover:text-rose-300 border border-[#223252] hover:border-rose-700/60 text-slate-300'
                        : 'bg-slate-800/50 text-slate-400 border border-slate-700 opacity-60'
                    }`}
                    title={isAdmin ? "Dismiss alert notification" : "Admin privilege required to clear alert"}
                  >
                    {!isAdmin && <Lock className="w-2.5 h-2.5 text-amber-400" />}
                    <Trash2 className="w-3 h-3 text-slate-400" />
                    <span>Clear</span>
                  </button>

                  {/* 3. Investigate button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdminProtectedAction(() => {
                        onInvestigate(report);
                        onClose();
                      }, 'investigate');
                    }}
                    className={`flex items-center justify-center gap-1 px-2 py-1 rounded text-[10px] font-bold shadow transition-all active:scale-95 cursor-pointer ${
                      isAdmin 
                        ? 'bg-sky-600 hover:bg-sky-500 text-white border border-sky-400' 
                        : 'bg-slate-800/50 text-slate-400 border border-slate-700 opacity-60'
                    }`}
                    title={isAdmin ? "Open investigation portal & outage comment box" : "Admin privilege required to investigate"}
                  >
                    {!isAdmin && <Lock className="w-2.5 h-2.5 text-amber-400" />}
                    <Search className="w-3 h-3" />
                    <span>Investigate</span>
                  </button>

                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Drawer Footer */}
      <div className="pt-2 text-center border-t border-[#1e293b]">
        <p className="text-[10px] text-slate-500">
          {isAdmin ? 'Acknowledge, Clear or Investigate entries reported with > 1,000 sites.' : 'View-Only Mode: Log in as Admin to manage major outage alerts.'}
        </p>
      </div>
    </div>
  );
};
