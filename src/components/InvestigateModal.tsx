import React, { useState } from 'react';
import { 
  X, 
  Search, 
  CheckCircle, 
  AlertTriangle, 
  MessageSquare, 
  Send, 
  Clock, 
  User, 
  Building, 
  MapPin, 
  Layers, 
  ShieldAlert, 
  FileText,
  Trash2,
  Tag,
  Activity
} from 'lucide-react';
import { IncidentReport, AuthUser, ReportStatus, OutageComment } from '../types';

interface InvestigateModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: IncidentReport | null;
  currentUser: AuthUser | null;
  onAcknowledge: (reportId: string) => void;
  onClear: (reportId: string) => void;
  onAddComment: (reportId: string, commentText: string) => void;
  onUpdateStatus: (reportId: string, status: ReportStatus) => void;
}

export const InvestigateModal: React.FC<InvestigateModalProps> = ({
  isOpen,
  onClose,
  report,
  currentUser,
  onAcknowledge,
  onClear,
  onAddComment,
  onUpdateStatus,
}) => {
  const [commentText, setCommentText] = useState('');
  const [quickTag, setQuickTag] = useState<string>('');

  if (!isOpen || !report) return null;

  const siteCount = Number(report.noOfSites) || 0;
  const isHighImpact = siteCount > 1000;
  const comments = report.outageComments || [];

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const fullComment = quickTag 
      ? `[${quickTag.toUpperCase()}] ${commentText.trim()}` 
      : commentText.trim();

    onAddComment(report.id, fullComment);
    setCommentText('');
    setQuickTag('');
  };

  const QUICK_SUGGESTIONS = [
    'OTDR field splicing team dispatched',
    'Hub power supply backup online',
    'Backhaul link flapping under test',
    'Root cause confirmed with fiber vendor',
    'Customer informed of ETR (30 mins)'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#0e172a] border border-[#223252] rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden font-mono text-xs flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#111c35] border-b border-[#1e293b] shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
              isHighImpact 
                ? 'bg-rose-950/90 text-rose-400 border-rose-700/60 shadow-[0_0_15px_rgba(244,63,94,0.3)]' 
                : 'bg-sky-950/90 text-sky-400 border-sky-700/60'
            }`}>
              <Search className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white tracking-tight">
                  Outage Investigation Portal
                </h2>
                <span className="px-2 py-0.5 rounded bg-[#1e293b] text-sky-300 text-[10px] font-bold border border-[#2d3e60]">
                  {report.id}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                <span>{report.customer || 'Unknown Customer'}</span>
                <span>•</span>
                <span className="text-slate-300">{report.hubName || 'NOC Hub'}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1e2d4a] transition-colors"
            title="Close investigation view"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Header Ribbon: Acknowledge | Clear | Status */}
        <div className="bg-[#0b1222] px-6 py-3 border-b border-[#1e293b] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {/* Acknowledge Button */}
            {report.acknowledged ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-600/50 text-emerald-300 font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Acknowledged</span>
                {report.acknowledgedBy && (
                  <span className="text-[10px] text-emerald-400/80 font-normal ml-1">
                    by {report.acknowledgedBy} ({report.acknowledgedAt || 'Today'})
                  </span>
                )}
              </div>
            ) : (
              <button
                onClick={() => onAcknowledge(report.id)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-900/30 transition-all active:scale-95"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Acknowledge Outage</span>
              </button>
            )}

            {/* Clear Button */}
            <button
              onClick={() => {
                onClear(report.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/80 hover:text-rose-300 hover:border-rose-700/60 border border-[#223252] text-slate-300 font-bold transition-all active:scale-95"
              title="Clear notification alert from drawer"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-400" />
              <span>Clear Alert</span>
            </button>
          </div>

          {/* Status Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">Status:</span>
            <div className="inline-flex rounded-lg bg-[#111c33] p-1 border border-[#223252]">
              {(['OPEN', 'INVESTIGATING', 'RESOLVED'] as ReportStatus[]).map((st) => {
                const isActive = report.status === st;
                return (
                  <button
                    key={st}
                    onClick={() => onUpdateStatus(report.id, st)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold transition-all ${
                      isActive
                        ? st === 'RESOLVED'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : st === 'INVESTIGATING'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2948]'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
          
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#131e36] p-3 rounded-xl border border-[#223252] space-y-1">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 uppercase font-bold">
                <Layers className="w-3 h-3 text-rose-400" /> Total Sites Impacted
              </span>
              <p className="text-lg font-black text-rose-300">
                ⚡ {siteCount.toLocaleString()} Sites
                {isHighImpact && (
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-rose-950 text-rose-400 border border-rose-700/60 font-bold">
                    CRITICAL &gt;1000
                  </span>
                )}
              </p>
            </div>

            <div className="bg-[#131e36] p-3 rounded-xl border border-[#223252] space-y-1">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 uppercase font-bold">
                <Building className="w-3 h-3 text-sky-400" /> Customer / Sub
              </span>
              <p className="text-xs font-bold text-white truncate">
                {report.customer || 'N/A'}
              </p>
              {report.subCustomer && (
                <p className="text-[10px] text-slate-400 truncate">
                  Sub: {report.subCustomer}
                </p>
              )}
            </div>

            <div className="bg-[#131e36] p-3 rounded-xl border border-[#223252] space-y-1">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 uppercase font-bold">
                <MapPin className="w-3 h-3 text-amber-400" /> Hub & Location
              </span>
              <p className="text-xs font-bold text-white truncate">
                {report.hubName || 'NOC Substation'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                Region: {report.region || 'Regional Corridor'}
              </p>
            </div>
          </div>

          {/* Outage Details Box */}
          <div className="bg-[#111a2f] rounded-xl border border-[#1e2d4a] p-4 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Reported Outage Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px]">Actual Reason / Root Cause:</span>
                <span className="font-bold text-amber-300">
                  {report.actualReason || report.rootCause || 'Under investigation'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Sent By Customer Mail ID:</span>
                <span className="font-semibold text-sky-300">{report.sentByCustomerMailId || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Reverted / Handled By:</span>
                <span className="font-semibold text-slate-200">{report.revertedBy || report.nocEngineer?.name || 'NOC Engineer'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">RFO / RCA Status:</span>
                <span className="font-semibold text-emerald-400">{report.rfoRcaShared || 'Shared'}</span>
              </div>
            </div>

            {report.informationSharedToCustomer && (
              <div className="mt-2 bg-[#0a1120] p-3 rounded-lg border border-[#1b2a48]">
                <span className="text-[10px] text-slate-400 block font-bold uppercase mb-1">
                  Information Shared to Customer:
                </span>
                <p className="text-slate-200 leading-relaxed text-xs">
                  {report.informationSharedToCustomer}
                </p>
              </div>
            )}
          </div>

          {/* SECTION: COMMENT BOX FOR OUTAGE INFORMATION */}
          <div className="bg-[#10192e] rounded-2xl border border-[#203154] p-4 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#1b2b4b] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-sky-950 text-sky-400 border border-sky-700/50 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">
                    Outage Information &amp; Investigation Log
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Record live field updates, splicing updates, and customer communications
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#192744] text-sky-300 text-[10px] font-bold border border-[#263a63]">
                {comments.length} {comments.length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>

            {/* Input Form for New Comment */}
            <form onSubmit={handlePostComment} className="space-y-3">
              {/* Quick Tags selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                <span className="text-[10px] text-slate-400 font-bold shrink-0 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-slate-500" /> Quick Tag:
                </span>
                {['Field Update', 'OTDR Test', 'Power Issue', 'Vendor Escated', 'ETR Updated'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuickTag(quickTag === tag ? '' : tag)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 border transition-colors ${
                      quickTag === tag
                        ? 'bg-sky-600 text-white border-sky-400'
                        : 'bg-[#15233e] text-slate-300 border-[#22355b] hover:bg-[#1d2d50]'
                    }`}
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              {/* Textarea comment box */}
              <div className="relative">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Type live outage information or investigation comments here... (e.g. Splicing team arrived at site; ETR set for 45 mins)"
                  rows={3}
                  className="w-full bg-[#0a1120] text-slate-100 placeholder-slate-500 text-xs p-3 rounded-xl border border-[#24375d] focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all resize-none font-mono"
                />
              </div>

              {/* Quick Suggestions Chips */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 uppercase font-bold">Quick suggestions:</span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SUGGESTIONS.map((sug, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCommentText(prev => prev ? `${prev} - ${sug}` : sug)}
                      className="text-[10px] bg-[#14213a] text-sky-300 hover:bg-[#1d2e50] hover:text-sky-200 px-2 py-1 rounded-md border border-[#203358] transition-colors text-left"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:hover:bg-sky-600 text-white font-bold shadow-md shadow-sky-900/40 transition-all active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Outage Information Comment</span>
                </button>
              </div>
            </form>

            {/* List of Previous Outage Comments */}
            <div className="space-y-2.5 pt-2 border-t border-[#1a2845]">
              {comments.length === 0 ? (
                <div className="text-center py-6 text-slate-500 border border-dashed border-[#1a2845] rounded-xl bg-[#0b1222]">
                  <Activity className="w-6 h-6 mx-auto mb-1 text-slate-600" />
                  <p className="text-slate-400 font-bold">No Outage Comments Logged Yet</p>
                  <p className="text-[10px] text-slate-500">
                    Use the comment box above to add outage updates and field investigation logs.
                  </p>
                </div>
              ) : (
                comments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="p-3 rounded-xl bg-[#0a1120] border border-[#1e2e4f] space-y-1.5 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-sky-900 text-sky-300 font-extrabold flex items-center justify-center text-[9px]">
                          {cmt.author ? cmt.author.split(' ').map(n=>n[0]).join('') : 'RN'}
                        </div>
                        <span className="font-bold text-white">{cmt.author}</span>
                      </div>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {cmt.timestamp}
                      </span>
                    </div>

                    <p className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap pl-7">
                      {cmt.text}
                    </p>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-[#0b1222] border-t border-[#1e293b] flex items-center justify-between text-slate-400 text-[11px] shrink-0">
          <span>
            Logged in as: <strong className="text-slate-200">{currentUser?.name || 'Rohit Nakhrekar'}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#192742] hover:bg-[#223559] text-white font-bold transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
