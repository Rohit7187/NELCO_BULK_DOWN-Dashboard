import React, { useState } from 'react';
import { IncidentReport, AuthUser, ACTUAL_REASONS } from '../types';
import { X, Upload, Download, FileSpreadsheet, RefreshCw, FileText, CheckCircle, Trash2, Lock } from 'lucide-react';
import { RAW_CSV_DATA, parseCsvTextToReports, PARSED_CSV_REPORTS } from '../data/importedCsvData';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reports: IncidentReport[];
  onImportReports: (imported: IncidentReport[]) => void;
  mode: 'import' | 'export';
  currentUser?: AuthUser | null;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  reports,
  onImportReports,
  mode,
  currentUser
}) => {
  const [rawInput, setRawInput] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const generateCsv = () => {
    const headers = [
      'Date',
      'Time',
      'HUB',
      'Customer',
      'SUB Customer',
      'Sent By(Customer mail ID)',
      'Reverted By',
      'Total Sites',
      'Information shared to customer',
      'Actual reason',
      'MAIL CONTAINS [BRIEF INFORMATION]',
      'RFO/RCA Shared'
    ];

    const rows = reports.map(r => [
      r.reportDate,
      r.mailTime,
      `"${(r.hubName || '').replace(/"/g, '""')}"`,
      `"${(r.customer || 'Airtel Enterprise').replace(/"/g, '""')}"`,
      `"${(r.subCustomer || 'HDFC Bank Corporate').replace(/"/g, '""')}"`,
      `"${(r.sentByCustomerMailId || 'noc-alerts@airtel.in').replace(/"/g, '""')}"`,
      `"${(r.revertedBy || r.nocEngineer?.name || 'John Doe').replace(/"/g, '""')}"`,
      r.noOfSites,
      `"${(r.informationSharedToCustomer || r.hubReply || '').replace(/"/g, '""')}"`,
      `"${(r.actualReason || r.resolutionNotes || r.rootCause).replace(/"/g, '""')}"`,
      `"${(r.mailContainsBriefInfo || 'Brief info attached in NOC mail').replace(/"/g, '""')}"`,
      `"${(r.rfoRcaShared || 'Yes').replace(/"/g, '""')}"`
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  };

  const handleDownloadCsv = () => {
    const csvContent = generateCsv();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NELCO_NOC_Reports_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const processImport = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      alert('Please paste CSV or JSON data to import.');
      return;
    }

    // Attempt JSON parse first
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          // Normalize actualReason for each imported report
          const normalized = parsed.map((item: any, idx: number) => ({
            ...item,
            actualReason: ACTUAL_REASONS.includes(item.actualReason) ? item.actualReason : 'no common outage from hub end',
            region: item.region || 'North'
          }));
          onImportReports(normalized);
          setImportStatus(`Successfully imported ${normalized.length} records from JSON!`);
          setTimeout(() => {
            setImportStatus(null);
            onClose();
          }, 1200);
          return;
        }
      } catch (e) {
        // Fall back to CSV parsing
      }
    }

    // CSV Parse
    const parsedCsv = parseCsvTextToReports(trimmed);
    if (parsedCsv.length > 0) {
      onImportReports(parsedCsv);
      setImportStatus(`Successfully imported & refreshed ${parsedCsv.length} records from CSV data!`);
      setTimeout(() => {
        setImportStatus(null);
        onClose();
      }, 1200);
    } else {
      alert('Unable to parse data. Please make sure it is a valid CSV or JSON array matching the 12 NOC columns.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRawInput(content);
        processImport(content);
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to delete all entries from the dashboard?')) {
      onImportReports([]);
      setImportStatus('All entries cleared successfully! The dashboard is now empty and ready for your data import.');
      setTimeout(() => {
        setImportStatus(null);
        onClose();
      }, 1500);
    }
  };

  const handleRefreshFullDataset = () => {
    onImportReports(PARSED_CSV_REPORTS);
    setImportStatus(`Full NELCO dataset reloaded successfully (${PARSED_CSV_REPORTS.length} total incident entries refreshed)!`);
    setTimeout(() => {
      setImportStatus(null);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#0e172a] border border-[#223252] rounded-2xl w-full max-w-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden font-mono">
        {/* Header */}
        <div className="p-5 border-b border-[#1e293b] flex items-center justify-between bg-[#111c33]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              {mode === 'export' ? <Download className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                {mode === 'export' ? 'EXPORT NOC REPORTS DATA' : 'IMPORT & REFRESH NOC DATA'}
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                {mode === 'export' ? 'Export table records as CSV spreadsheet or JSON' : 'Import or reload CSV / JSON files with 12 NOC columns'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5">
          {importStatus && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl flex items-center gap-3 text-emerald-300 text-xs font-sans">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{importStatus}</span>
            </div>
          )}

          {mode === 'import' && currentUser?.role !== 'ADMIN' ? (
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase font-mono">ADMIN ACCESS REQUIRED</h3>
              <p className="text-xs text-slate-300 max-w-sm mx-auto font-sans leading-relaxed">
                Data import operations are restricted to Admin level accounts only. Please switch to an Admin account to import files.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-mono font-bold hover:bg-amber-500/30 transition-all cursor-pointer"
              >
                Close Window
              </button>
            </div>
          ) : mode === 'export' ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#131d33] border border-[#223252] rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
                  <div>
                    <span className="text-xs font-bold text-white block">CSV Spreadsheet Export</span>
                    <span className="text-[11px] text-slate-400 block font-sans">{reports.length} entries ready with all 12 NOC columns</span>
                  </div>
                </div>
                <button
                  onClick={handleDownloadCsv}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Download CSV
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Raw JSON Output Payload
                </label>
                <textarea
                  readOnly
                  rows={6}
                  value={JSON.stringify(reports, null, 2)}
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg p-3 text-xs text-sky-200 focus:outline-none font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Load 383 Master Entries CTA */}
              <div className="p-4 bg-sky-950/40 border border-sky-500/40 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-5 h-5 text-sky-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-white block">Restore / Load 383 Master CSV Entries</span>
                    <span className="text-[11px] text-slate-300 block font-sans">Load the complete set of 383 permanent backend incident entries</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onImportReports(PARSED_CSV_REPORTS);
                    setImportStatus(`Successfully restored and permanently saved all 383 Master Records!`);
                    setTimeout(() => {
                      setImportStatus(null);
                      onClose();
                    }, 1200);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(56,189,248,0.3)] shrink-0"
                >
                  Load 383 Master Records
                </button>
              </div>

              {/* Clear All Entries Action */}
              <div className="p-4 bg-rose-950/30 border border-rose-500/30 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-rose-400 shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-white block">Delete All Current Table Entries</span>
                    <span className="text-[11px] text-slate-400 block font-sans">Clear all records ({reports.length} current) to start fresh</span>
                  </div>
                </div>
                <button
                  onClick={handleClearAllData}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_15px_rgba(225,29,72,0.3)] shrink-0"
                >
                  Clear All Entries
                </button>
              </div>

              {/* CSV / Text File Upload */}
              <div className="border border-dashed border-[#223252] rounded-xl p-4 text-center bg-[#111c33]/50 hover:bg-[#111c33] transition-colors">
                <input
                  type="file"
                  accept=".csv,.json,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload-input"
                />
                <label htmlFor="file-upload-input" className="cursor-pointer flex flex-col items-center gap-2">
                  <FileText className="w-8 h-8 text-sky-400" />
                  <span className="text-xs font-bold text-slate-200 uppercase">Upload CSV File from Computer</span>
                  <span className="text-[11px] text-slate-400 font-sans">Select any .csv file containing incident logs</span>
                </label>
              </div>

              {/* Raw Text Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Or Paste Raw CSV / JSON String Below
                </label>
                <textarea
                  rows={6}
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={`Date,Time,HUB,Customer,SUB Customer,Sent By,Reverted By,Total Sites,Information shared,Actual reason,MAIL CONTAINS,RFO/RCA Shared\n01-Dec-24,13:11,Mahape/DDN,FSS,FSS,Jones,Shambhu,35,"As discussed...",no common outage from hub end...`}
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg p-3 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              <button
                onClick={() => processImport(rawInput)}
                className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Parse & Import Data
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
