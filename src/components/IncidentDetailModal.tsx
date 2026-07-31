import React, { useState } from 'react';
import { IncidentReport, ReportStatus } from '../types';
import { 
  X, 
  AlertOctagon, 
  Radio, 
  UserCheck, 
  Clock, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  PhoneCall, 
  ShieldAlert, 
  Send,
  Building2,
  Mail,
  FileText
} from 'lucide-react';

interface IncidentDetailModalProps {
  report: IncidentReport | null;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: ReportStatus) => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  report,
  onClose,
  onUpdateStatus
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [newLogNote, setNewLogNote] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  if (!report) return null;

  const handleGenerateAiDiagnostics = () => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      let promptSuggestion = '';
      if (report.rootCause === 'PHYSICAL LAYER') {
        promptSuggestion = `AI DIAGNOSTIC RECOMMENDATION:\n• High confidence fiber continuity loss detected on trunk line leading to ${report.hubName}.\n• Recommendation: Dispatch OTDR testing team to measure optical attenuation at 1550nm wavelength.\n• Contact regional utility board to confirm local trenching authorization.`;
      } else if (report.rootCause === 'POWER FAILURE') {
        promptSuggestion = `AI DIAGNOSTIC RECOMMENDATION:\n• Mains power failure flagged at site sub-station.\n• Recommendation: Confirm ATS (Automatic Transfer Switch) engage status.\n• Monitor battery temperature and current drain on secondary inverter racks.`;
      } else if (report.rootCause === 'MAINTENANCE') {
        promptSuggestion = `AI DIAGNOSTIC RECOMMENDATION:\n• Scheduled maintenance duration exceeded SLA threshold.\n• Recommendation: Issue automated status query to field engineer (${report.revertedBy || report.nocEngineer?.name}) to re-verify config sync before forced failover.`;
      } else {
        promptSuggestion = `AI DIAGNOSTIC RECOMMENDATION:\n• Telemetry anomaly detected on ${report.noOfSites} downstream sites.\n• Recommendation: Initiate automated ping sweep across regional edge routers and request optical power levels from SFP modules.`;
      }
      setAiAnalysis(promptSuggestion);
      setIsGeneratingAi(false);
    }, 900);
  };

  const handleAddLogNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogNote.trim()) return;
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${report.nocEngineer?.initials || 'NOC'}: ${newLogNote.trim()}`, ...prev]);
    setNewLogNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-[#0e172a] border border-[#223252] rounded-2xl w-full max-w-3xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#1e293b] flex items-center justify-between bg-[#111c33]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertOctagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-extrabold text-sky-400">
                  {report.id}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-800/50">
                  {report.severity || 'CRITICAL'}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  RFO/RCA: {report.rfoRcaShared || 'Yes'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white font-mono">
                {report.hubName || 'Hub Breakdown Telemetry'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Detailed 12 Table View Columns Breakdown */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto font-mono">
          {/* Grid 1: Basic 12 Column Attributes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#131d33] p-4 rounded-xl border border-[#223252]">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                1. Date
              </span>
              <span className="text-sm font-bold text-white">
                {report.reportDate}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                2. Time
              </span>
              <span className="text-sm font-bold text-sky-300">
                {report.mailTime}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                3. HUB
              </span>
              <span className="text-xs font-bold text-slate-200 truncate block">
                {report.hubName}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                8. Total Sites
              </span>
              <span className="text-base font-extrabold text-rose-400">
                {report.noOfSites}
              </span>
            </div>
          </div>

          {/* Grid 2: Customer & Mail Attributes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#131d33] p-4 rounded-xl border border-[#223252]">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                4. Customer
              </span>
              <span className="text-xs font-bold text-white block font-sans">
                {report.customer || 'Airtel Enterprise'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                5. SUB Customer
              </span>
              <span className="text-xs font-bold text-slate-200 block font-sans">
                {report.subCustomer || 'HDFC Bank Corporate'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                6. Sent By (Mail ID)
              </span>
              <span className="text-xs text-sky-300 block truncate" title={report.sentByCustomerMailId}>
                {report.sentByCustomerMailId || 'noc-alerts@airtel.in'}
              </span>
            </div>
          </div>

          {/* Grid 3: Reverted By & RCA Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#131d33] p-4 rounded-xl border border-[#223252]">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                7. Reverted By
              </span>
              <span className="text-xs font-bold text-white block">
                {report.revertedBy || report.nocEngineer?.name || 'John Doe'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                12. RFO/RCA Shared
              </span>
              <span className="text-xs font-bold text-emerald-400 block">
                {report.rfoRcaShared || 'Yes'}
              </span>
            </div>
          </div>

          {/* Grid 4: Info Shared & Mail Contains */}
          <div className="space-y-3 bg-[#10192e] border-l-4 border-sky-400 p-4 rounded-r-xl">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                9. Information shared to customer
              </span>
              <p className="text-xs italic text-sky-200 font-medium font-sans">
                {report.informationSharedToCustomer || report.hubReply}
              </p>
            </div>

            <div className="pt-2 border-t border-[#1e293b]">
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                10. Actual reason
              </span>
              <p className="text-xs text-amber-300 font-semibold font-sans">
                {report.actualReason || report.resolutionNotes || report.rootCause || 'BACKHAUL FLAPPING ISSUE'}
              </p>
            </div>

            <div className="pt-2 border-t border-[#1e293b]">
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                11. MAIL CONTAINS [BRIEF INFORMATION]
              </span>
              <p className="text-xs text-slate-300 font-sans">
                {report.mailContainsBriefInfo || 'Brief information attached in NOC mail dispatch.'}
              </p>
            </div>
          </div>

          {/* AI Root Cause Diagnostic Helper */}
          <div className="bg-[#0f1b33] border border-sky-500/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
                <span className="text-xs font-bold text-sky-300 uppercase font-mono tracking-wider">
                  NOC AI Root Cause Assistant
                </span>
              </div>
              <button
                type="button"
                onClick={handleGenerateAiDiagnostics}
                disabled={isGeneratingAi}
                className="px-3 py-1 rounded-md bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[11px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isGeneratingAi ? 'Analyzing Telemetry...' : 'Run Diagnostics'}
              </button>
            </div>

            {aiAnalysis ? (
              <div className="bg-[#091022] p-3 rounded-lg border border-sky-900/60 font-mono text-xs text-sky-100 whitespace-pre-line leading-relaxed">
                {aiAnalysis}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic font-sans">
                Click "Run Diagnostics" to generate AI root cause suggestions and field technician guidance.
              </p>
            )}
          </div>

          {/* Activity Logs */}
          <div className="space-y-3 font-sans">
            <h3 className="text-xs font-bold text-slate-300 uppercase font-mono">
              Field Activity Logbook
            </h3>
            
            {/* Add Log Form */}
            <form onSubmit={handleAddLogNote} className="flex gap-2">
              <input
                type="text"
                value={newLogNote}
                onChange={(e) => setNewLogNote(e.target.value)}
                placeholder="Type real-time field log note..."
                className="flex-1 bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-sans"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-950 border border-sky-700 text-sky-300 hover:bg-sky-900 text-xs font-bold uppercase transition-colors flex items-center gap-1.5 cursor-pointer font-mono"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Log</span>
              </button>
            </form>

            {logs.length > 0 && (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {logs.map((log, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-[#0b1222] border border-[#1e293b] font-mono text-[11px] text-sky-200">
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer & Quick Actions */}
        <div className="p-5 border-t border-[#1e293b] bg-[#111c33] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Set Ticket Status:</span>
            <button
              type="button"
              onClick={() => onUpdateStatus(report.id, 'RESOLVED')}
              className="px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-900 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer font-mono"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase transition-colors cursor-pointer font-mono"
          >
            Close Telemetry
          </button>
        </div>
      </div>
    </div>
  );
};
