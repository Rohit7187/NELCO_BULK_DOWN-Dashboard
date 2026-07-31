import React, { useState, useEffect, useMemo } from 'react';
import { IncidentReport } from '../types';
import { NOC_ENGINEERS } from '../data/mockData';
import { PARSED_CSV_REPORTS } from '../data/importedCsvData';
import { parseExcelOrCsvFile, generateBulkDownSampleCsv } from '../utils/fileParser';
import { 
  X, Save, AlertTriangle, Building2, Mail, UserCheck, FileText, Share2, CheckCircle2, 
  Edit3, Filter, Upload, FileSpreadsheet, Download, Trash2, Eye, Search, Layers, PlusCircle, Check
} from 'lucide-react';

interface NewEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reportData: Partial<IncidentReport>) => void;
  onBulkSave?: (newReports: IncidentReport[]) => void;
  initialReport?: IncidentReport | null;
  reports?: IncidentReport[];
}

const PRESET_CUSTOMERS = [
  'BTI/INDIA1',
  'CMS',
  'FSS',
  'Hitachi',
  'NCR',
  'FIS',
  'ICICI',
  'MOF',
  'SBI',
  'Euronet',
  'FINDI/TCPSL',
  'TSI',
  'BOB',
  'Canara',
  'EPS'
];

const PRESET_SUB_CUSTOMERS = [
  'FSS',
  'BTI',
  'SBI TOM1',
  'SBI TOM2',
  'BOB',
  'WLA',
  'ICICI',
  'MOF',
  'SBI MOF',
  'SBI',
  'NCR',
  'INDICASH',
  'Fincare',
  'HDFC',
  'Axis',
  'CBI',
  'KBL',
  'CMS',
  'Ujjivan',
  'Canara',
  'IOB'
];

export const NewEntryModal: React.FC<NewEntryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onBulkSave,
  initialReport,
  reports = []
}) => {
  // Modal Mode: 'single' | 'bulk'
  const [entryMode, setEntryMode] = useState<'single' | 'bulk'>('single');

  // Customer option list combining preset requested list + dashboard records
  const customerOptions = useMemo(() => {
    const set = new Set<string>(PRESET_CUSTOMERS);
    const sourceList = (reports && reports.length > 0) ? reports : PARSED_CSV_REPORTS;
    sourceList.forEach(r => {
      if (r.customer && r.customer.trim()) {
        set.add(r.customer.trim());
      }
    });
    return Array.from(set);
  }, [reports]);

  // Form fields for Single Entry
  const [reportDate, setReportDate] = useState('2026-07-30');
  const [mailTime, setMailTime] = useState('14:30:00');
  const [hubName, setHubName] = useState('MAHAPE');
  
  // Customer selection state
  const [selectedCustomerOption, setSelectedCustomerOption] = useState<string>('BTI/INDIA1');
  const [customCustomerText, setCustomCustomerText] = useState<string>('');

  // Sub-Customer selection state
  const [selectedSubCustomerOption, setSelectedSubCustomerOption] = useState<string>('FSS');
  const [customSubCustomerText, setCustomSubCustomerText] = useState<string>('');

  const [sentByCustomerMailId, setSentByCustomerMailId] = useState('noc-alerts@bti.in');
  const [revertedBy, setRevertedBy] = useState('Rohit Nakhrekar (NOC Lead)');
  const [noOfSites, setNoOfSites] = useState<number>(45);
  const [informationSharedToCustomer, setInformationSharedToCustomer] = useState('Fiber cut suspected near Hub B; OTDR splicing team dispatched.');
  const [rfoRcaShared, setRfoRcaShared] = useState('Yes');
  const [mailContainsBriefInfo, setMailContainsBriefInfo] = useState('Mahape hub main backhaul fiber fiber link down.');
  const [hubReply, setHubReply] = useState('"Field OTDR inspection underway"');
  const [engineerId, setEngineerId] = useState<string>(NOC_ENGINEERS[0].id);

  // Bulk Down File Upload State
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedReports, setParsedReports] = useState<IncidentReport[]>([]);
  const [bulkSearchQuery, setBulkSearchQuery] = useState('');
  const [editingBulkIndex, setEditingBulkIndex] = useState<number | null>(null);
  const [inspectingBulkReport, setInspectingBulkReport] = useState<IncidentReport | null>(null);

  // Filter Sub-Customer options dynamically based on active customer selection
  const subCustomerOptions = useMemo(() => {
    const activeCustomer = selectedCustomerOption === '__OTHER__' 
      ? customCustomerText.trim() 
      : selectedCustomerOption;

    const set = new Set<string>(PRESET_SUB_CUSTOMERS);
    const sourceList = (reports && reports.length > 0) ? reports : PARSED_CSV_REPORTS;

    if (activeCustomer) {
      const matching = sourceList.filter(
        r => r.customer?.trim().toLowerCase() === activeCustomer.toLowerCase()
      );
      matching.forEach(r => {
        if (r.subCustomer && r.subCustomer.trim()) {
          set.add(r.subCustomer.trim());
        }
      });
    }

    return Array.from(set);
  }, [reports, selectedCustomerOption, customCustomerText]);

  useEffect(() => {
    if (initialReport) {
      setEntryMode('single');
      setReportDate(initialReport.reportDate || new Date().toISOString().split('T')[0]);
      setMailTime(initialReport.mailTime || new Date().toTimeString().split(' ')[0]);
      setHubName(initialReport.hubName || 'MAHAPE');
      
      // Populate Customer Name
      const initialCust = (initialReport.customer || '').trim();
      if (initialCust && customerOptions.includes(initialCust)) {
        setSelectedCustomerOption(initialCust);
        setCustomCustomerText('');
      } else if (initialCust) {
        setSelectedCustomerOption('__OTHER__');
        setCustomCustomerText(initialCust);
      } else {
        setSelectedCustomerOption(customerOptions[0] || 'BTI/INDIA1');
        setCustomCustomerText('');
      }

      // Populate Sub-Customer Name
      const initialSub = (initialReport.subCustomer || '').trim();
      if (initialSub && subCustomerOptions.includes(initialSub)) {
        setSelectedSubCustomerOption(initialSub);
        setCustomSubCustomerText('');
      } else if (initialSub) {
        setSelectedSubCustomerOption('__OTHER__');
        setCustomSubCustomerText(initialSub);
      } else {
        setSelectedSubCustomerOption(subCustomerOptions[0] || 'FSS');
        setCustomSubCustomerText('');
      }

      setSentByCustomerMailId(initialReport.sentByCustomerMailId || 'noc-alerts@bti.in');
      setRevertedBy(initialReport.revertedBy || initialReport.nocEngineer?.name || 'Rohit Nakhrekar');
      setNoOfSites(initialReport.noOfSites || 1);
      setInformationSharedToCustomer(initialReport.informationSharedToCustomer || '');
      setRfoRcaShared(initialReport.rfoRcaShared || 'Yes');
      setMailContainsBriefInfo(initialReport.mailContainsBriefInfo || '');
      setHubReply(initialReport.hubReply || '');
      setEngineerId(initialReport.nocEngineer?.id || NOC_ENGINEERS[0].id);
    } else if (isOpen) {
      setReportDate(new Date().toISOString().split('T')[0]);
      setMailTime(new Date().toTimeString().split(' ')[0]);
      setHubName('MAHAPE');

      const defaultCust = customerOptions.includes('BTI/INDIA1') ? 'BTI/INDIA1' : (customerOptions[0] || 'Hitachi');
      setSelectedCustomerOption(defaultCust);
      setCustomCustomerText('');

      const defaultSub = subCustomerOptions.includes('FSS') ? 'FSS' : (subCustomerOptions[0] || 'BTI');
      setSelectedSubCustomerOption(defaultSub);
      setCustomSubCustomerText('');

      setSentByCustomerMailId('ops-lead@bti.in');
      setRevertedBy('Rohit Nakhrekar (NOC Lead)');
      setNoOfSites(32);
      setInformationSharedToCustomer('Under NOC investigation for fiber attenuation.');
      setRfoRcaShared('Yes');
      setMailContainsBriefInfo('OTDR measurement dispatched to site.');
      setHubReply('"Field OTDR inspection underway"');
      setEngineerId(NOC_ENGINEERS[0].id);

      // Reset Bulk upload state
      setBulkFile(null);
      setParsedReports([]);
      setParseError(null);
    }
  }, [initialReport, isOpen, customerOptions]);

  if (!isOpen) return null;

  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedEng = NOC_ENGINEERS.find(e => e.id === engineerId) || NOC_ENGINEERS[0];
    
    let formattedHubReply = hubReply.trim();
    if (formattedHubReply && !formattedHubReply.startsWith('"')) formattedHubReply = `"${formattedHubReply}`;
    if (formattedHubReply && !formattedHubReply.endsWith('"')) formattedHubReply = `${formattedHubReply}"`;

    const finalCustomer = selectedCustomerOption === '__OTHER__' 
      ? customCustomerText.trim() 
      : selectedCustomerOption;

    const finalSubCustomer = selectedSubCustomerOption === '__OTHER__' 
      ? customSubCustomerText.trim() 
      : selectedSubCustomerOption;

    if (!finalCustomer) {
      alert('Please select or enter a Customer Name.');
      return;
    }

    if (!finalSubCustomer) {
      alert('Please select or enter a Sub-Customer Name.');
      return;
    }

    onSave({
      id: initialReport ? initialReport.id : `INC-${Date.now().toString().slice(-6)}`,
      reportDate,
      mailTime,
      hubName,
      customer: finalCustomer,
      subCustomer: finalSubCustomer,
      sentByCustomerMailId,
      revertedBy,
      noOfSites: Number(noOfSites) || 1,
      informationSharedToCustomer,
      rfoRcaShared,
      mailContainsBriefInfo,
      hubReply: formattedHubReply || `"${informationSharedToCustomer}"`,
      nocEngineer: selectedEng,
      actualReason: initialReport?.actualReason || 'outage from hub end',
      rootCause: initialReport?.rootCause || 'PHYSICAL LAYER',
      severity: initialReport?.severity || 'MAJOR',
      status: initialReport?.status || 'INVESTIGATING',
      region: initialReport?.region || 'Main Substation',
      resolutionNotes: initialReport?.resolutionNotes || ''
    });
    onClose();
  };

  // Handle Excel / CSV File Select
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setBulkFile(file);
    setIsParsing(true);
    setParseError(null);

    try {
      const parsed = await parseExcelOrCsvFile(file);
      if (parsed.length === 0) {
        setParseError('No valid incident rows could be extracted from this file. Please check file headers.');
      } else {
        setParsedReports(parsed);
      }
    } catch (err: any) {
      console.error(err);
      setParseError(`Failed to parse file: ${err.message || 'Invalid Excel/CSV structure'}`);
    } finally {
      setIsParsing(false);
    }
  };

  // Submit Bulk Uploaded Entries
  const handleImportBulk = () => {
    if (parsedReports.length === 0) return;
    if (onBulkSave) {
      onBulkSave(parsedReports);
    } else {
      parsedReports.forEach(r => onSave(r));
    }
    onClose();
  };

  // Download Sample Template
  const handleDownloadSample = () => {
    const csvContent = generateBulkDownSampleCsv();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'noc_bulkdown_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Delete Parsed Bulk Row
  const handleDeleteBulkRow = (index: number) => {
    setParsedReports(prev => prev.filter((_, i) => i !== index));
  };

  // Filtered Bulk Reports for preview
  const filteredBulkReports = parsedReports.filter(r => {
    if (!bulkSearchQuery.trim()) return true;
    const q = bulkSearchQuery.toLowerCase();
    return (
      r.customer.toLowerCase().includes(q) ||
      r.subCustomer.toLowerCase().includes(q) ||
      r.hubName.toLowerCase().includes(q) ||
      r.actualReason.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#0e172a] border border-[#223252] rounded-2xl w-full max-w-4xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-[#1e293b] flex items-center justify-between bg-[#111c33]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase font-mono tracking-wider">
                {initialReport ? 'EDIT INCIDENT ENTRY' : 'ADD INCIDENT ENTRY'}
              </h2>
              <p className="text-xs text-slate-400">
                Log single incident or upload bulk-down Excel/CSV spreadsheet
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection: Single Entry vs Bulk Down File Upload */}
        {!initialReport && (
          <div className="flex border-b border-[#1e293b] bg-[#0b1324] px-5 pt-3 gap-3">
            <button
              type="button"
              onClick={() => setEntryMode('single')}
              className={`pb-3 px-3 text-xs font-bold font-mono uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                entryMode === 'single'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Single Incident Entry
            </button>
            <button
              type="button"
              onClick={() => setEntryMode('bulk')}
              className={`pb-3 px-3 text-xs font-bold font-mono uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                entryMode === 'bulk'
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              Bulk Down File Upload (Excel / CSV)
            </button>
          </div>
        )}

        {/* MODE 1: SINGLE ENTRY FORM */}
        {entryMode === 'single' && (
          <form onSubmit={handleSubmitSingle} className="p-6 space-y-6 max-h-[72vh] overflow-y-auto">
            {/* SECTION 1: TIMING & LOCATION */}
            <div className="bg-[#111c33] p-4 rounded-xl border border-[#223252] space-y-4">
              <h3 className="text-xs font-extrabold text-sky-400 font-mono uppercase tracking-wider border-b border-[#1e293b] pb-2 flex items-center gap-2">
                <span>1. Incident Telemetry & Location</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {/* Report Date */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Report Date <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>

                {/* Mail Time */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Mail Time <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={mailTime}
                    onChange={(e) => setMailTime(e.target.value)}
                    placeholder="14:22:18"
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>

                {/* Hub Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Hub Name <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={hubName}
                    onChange={(e) => setHubName(e.target.value)}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono cursor-pointer"
                  >
                    <option value="MAHAPE">MAHAPE</option>
                    <option value="DDN">DDN</option>
                    <option value="MAHAPE/DDN">MAHAPE/DDN</option>
                    <option value="NOIDA">NOIDA</option>
                    <option value="BANGALORE">BANGALORE</option>
                  </select>
                </div>

                {/* Impacted Sites */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Total Sites Impacted <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={noOfSites}
                    onChange={(e) => setNoOfSites(parseInt(e.target.value) || 1)}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: CUSTOMER ENTITY DETAILS */}
            <div className="bg-[#111c33] p-4 rounded-xl border border-[#223252] space-y-4">
              <h3 className="text-xs font-extrabold text-sky-400 font-mono uppercase tracking-wider border-b border-[#1e293b] pb-2 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-sky-400" />
                  2. Customer & Sub-Customer Identification
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-normal">Select preset or enter custom name</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Customer Select Dropdown + Manual Entry */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono">
                      Customer Name <span className="text-rose-400">*</span>
                    </label>
                    <span className="text-[10px] text-sky-400 font-mono flex items-center gap-1">
                      <Filter className="w-3 h-3" />
                      {selectedCustomerOption === '__OTHER__' ? 'Manual Entry' : `${customerOptions.length} Options`}
                    </span>
                  </div>

                  <select
                    value={selectedCustomerOption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCustomerOption(val);
                      if (val !== '__OTHER__') {
                        setCustomCustomerText('');
                        const sourceList = (reports && reports.length > 0) ? reports : PARSED_CSV_REPORTS;
                        const matchSubs = sourceList
                          .filter(r => r.customer?.trim().toLowerCase() === val.toLowerCase())
                          .map(r => r.subCustomer?.trim())
                          .filter(Boolean);
                        if (matchSubs.length > 0 && matchSubs[0]) {
                          setSelectedSubCustomerOption(matchSubs[0]);
                          setCustomSubCustomerText('');
                        }
                      } else {
                        setSelectedSubCustomerOption('__OTHER__');
                      }
                    }}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-sky-300 font-bold focus:outline-none focus:border-sky-500 font-sans cursor-pointer"
                  >
                    <optgroup label="Preset NOC Customers">
                      {customerOptions.map((cust) => (
                        <option key={cust} value={cust}>
                          {cust}
                        </option>
                      ))}
                    </optgroup>
                    <option value="__OTHER__">➕ Other (Enter Customer Name Manually)</option>
                  </select>

                  {/* Custom Customer Name Input when __OTHER__ is selected */}
                  {selectedCustomerOption === '__OTHER__' && (
                    <div className="mt-2.5 p-2.5 bg-sky-950/40 border border-sky-500/40 rounded-lg space-y-1">
                      <label className="block text-[10px] font-bold text-sky-300 uppercase font-mono flex items-center gap-1">
                        <Edit3 className="w-3 h-3" />
                        Type Customer Name
                      </label>
                      <input
                        type="text"
                        required
                        value={customCustomerText}
                        onChange={(e) => setCustomCustomerText(e.target.value)}
                        placeholder="e.g., BTI/INDIA1, Hitachi, ICICI, etc."
                        className="w-full bg-[#0b1324] border border-sky-500/60 rounded-md px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 font-sans"
                      />
                    </div>
                  )}
                </div>

                {/* Sub-Customer Select Dropdown + Manual Entry */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono">
                      Sub-Customer Name <span className="text-rose-400">*</span>
                    </label>
                    <span className="text-[10px] text-sky-400 font-mono flex items-center gap-1">
                      <Filter className="w-3 h-3" />
                      {selectedSubCustomerOption === '__OTHER__' ? 'Manual Entry' : `${subCustomerOptions.length} Options`}
                    </span>
                  </div>

                  <select
                    value={selectedSubCustomerOption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedSubCustomerOption(val);
                      if (val !== '__OTHER__') {
                        setCustomSubCustomerText('');
                      }
                    }}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-sky-300 font-bold focus:outline-none focus:border-sky-500 font-sans cursor-pointer"
                  >
                    <optgroup label="Preset Sub-Customers">
                      {subCustomerOptions.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </optgroup>
                    <option value="__OTHER__">➕ Other (Enter Sub-Customer Name Manually)</option>
                  </select>

                  {/* Custom Sub-Customer Name Input when __OTHER__ is selected */}
                  {selectedSubCustomerOption === '__OTHER__' && (
                    <div className="mt-2.5 p-2.5 bg-sky-950/40 border border-sky-500/40 rounded-lg space-y-1">
                      <label className="block text-[10px] font-bold text-sky-300 uppercase font-mono flex items-center gap-1">
                        <Edit3 className="w-3 h-3" />
                        Type Sub-Customer Name
                      </label>
                      <input
                        type="text"
                        required
                        value={customSubCustomerText}
                        onChange={(e) => setCustomSubCustomerText(e.target.value)}
                        placeholder="e.g., FSS, SBI TOM1, HDFC, WLA, etc."
                        className="w-full bg-[#0b1324] border border-sky-500/60 rounded-md px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 font-sans"
                      />
                    </div>
                  )}
                </div>

                {/* Sent By Customer Mail ID */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Sent By (Customer Mail ID)
                  </label>
                  <input
                    type="text"
                    value={sentByCustomerMailId}
                    onChange={(e) => setSentByCustomerMailId(e.target.value)}
                    placeholder="e.g., noc-alerts@bti.in"
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>

                {/* Reverted By */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Reverted By (NOC Rep)
                  </label>
                  <input
                    type="text"
                    value={revertedBy}
                    onChange={(e) => setRevertedBy(e.target.value)}
                    placeholder="e.g., Rohit Nakhrekar (NOC Lead)"
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-sans"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 3: COMMUNICATIONS & REASON */}
            <div className="bg-[#111c33] p-4 rounded-xl border border-[#223252] space-y-4">
              <h3 className="text-xs font-extrabold text-sky-400 font-mono uppercase tracking-wider border-b border-[#1e293b] pb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                3. Incident Brief & Shared Updates
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Information Shared to Customer <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={informationSharedToCustomer}
                    onChange={(e) => setInformationSharedToCustomer(e.target.value)}
                    placeholder="Brief description of info shared with customer..."
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-sans resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Mail Contains [Brief Information]
                  </label>
                  <textarea
                    rows={2}
                    value={mailContainsBriefInfo}
                    onChange={(e) => setMailContainsBriefInfo(e.target.value)}
                    placeholder="Details included in customer dispatch email..."
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-sans resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    RFO / RCA Shared
                  </label>
                  <select
                    value={rfoRcaShared}
                    onChange={(e) => setRfoRcaShared(e.target.value)}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono cursor-pointer"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Hub Reply / Remarks
                  </label>
                  <input
                    type="text"
                    value={hubReply}
                    onChange={(e) => setHubReply(e.target.value)}
                    placeholder='"Field team dispatched"'
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    NOC Engineer Assigned
                  </label>
                  <select
                    value={engineerId}
                    onChange={(e) => setEngineerId(e.target.value)}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-sans cursor-pointer"
                  >
                    {NOC_ENGINEERS.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.name} ({eng.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-2 border-t border-[#1e293b]">
              <span className="text-[11px] text-slate-400">
                Logged entries automatically update NOC live telemetry
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold font-mono transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(56,189,248,0.4)]"
                >
                  <Save className="w-4 h-4" />
                  SAVE INCIDENT ENTRY
                </button>
              </div>
            </div>
          </form>
        )}

        {/* MODE 2: BULK DOWN FILE UPLOAD (EXCEL / CSV) */}
        {entryMode === 'bulk' && (
          <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
            {/* File Dropzone Header */}
            <div className="bg-[#111c33] p-5 rounded-2xl border border-dashed border-[#314875] text-center space-y-3 relative">
              <input
                type="file"
                accept=".xlsx, .xls, .csv, .tsv"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
              />
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                <Upload className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase font-mono">
                  {bulkFile ? bulkFile.name : 'Drag & Drop Bulk Down Excel or CSV File'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Supports <span className="text-emerald-400 font-mono font-bold">.XLSX</span>, <span className="text-emerald-400 font-mono font-bold">.XLS</span>, or <span className="text-sky-400 font-mono font-bold">.CSV</span> format spreadsheet dispatch files
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadSample();
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#182642] hover:bg-[#203154] border border-[#2b3f66] text-sky-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer z-20 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Sample CSV Template
                </button>
              </div>
            </div>

            {/* Loading Indicator */}
            {isParsing && (
              <div className="p-6 bg-sky-950/40 border border-sky-500/30 rounded-xl text-center space-y-2">
                <div className="w-6 h-6 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-mono text-sky-300">Parsing bulk-down spreadsheet records...</p>
              </div>
            )}

            {/* Error Message */}
            {parseError && (
              <div className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-200 text-xs font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Parsed Results Preview Table */}
            {parsedReports.length > 0 && (
              <div className="space-y-4 pt-2">
                {/* Summary Banner */}
                <div className="p-3.5 bg-[#111c33] border border-[#223252] rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-extrabold font-mono text-xs">
                      {parsedReports.length}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">
                        Bulk-Down Incidents Parsed
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Total Sites Impacted: <strong className="text-sky-400">{parsedReports.reduce((acc, r) => acc + r.noOfSites, 0)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Search Bar inside Bulk Preview */}
                  <div className="relative w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bulkSearchQuery}
                      onChange={(e) => setBulkSearchQuery(e.target.value)}
                      placeholder="Filter customer / hub / reason..."
                      className="w-full bg-[#0b1324] border border-[#223252] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 font-sans"
                    />
                  </div>
                </div>

                {/* Live Parsed Preview Table with ACTIONS Column */}
                <div className="border border-[#1e293b] rounded-xl overflow-x-auto bg-[#0b1324]">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-[#111c33] border-b border-[#1e293b] text-[10px] font-extrabold text-slate-300 uppercase font-mono tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">#</th>
                        <th className="py-2.5 px-3">Incident ID</th>
                        <th className="py-2.5 px-3">Hub</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3">Sub-Customer</th>
                        <th className="py-2.5 px-3 text-center">Sites Down</th>
                        <th className="py-2.5 px-3">Actual Reason</th>
                        <th className="py-2.5 px-3 text-center">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1e293b]/60">
                      {filteredBulkReports.map((row, idx) => (
                        <tr key={row.id} className="hover:bg-[#131f38] transition-colors text-slate-200">
                          <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                          <td className="py-2 px-3 font-mono font-bold text-sky-400 text-[11px]">{row.id}</td>
                          <td className="py-2 px-3 font-bold text-slate-200">{row.hubName}</td>
                          <td className="py-2 px-3 text-emerald-300 font-semibold">{row.customer}</td>
                          <td className="py-2 px-3 text-slate-300">{row.subCustomer}</td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-amber-400">{row.noOfSites}</td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-slate-700">
                              {row.actualReason}
                            </span>
                          </td>
                          {/* ACTIONS Column */}
                          <td className="py-2 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Inspect */}
                              <button
                                type="button"
                                title="Inspect Row"
                                onClick={() => setInspectingBulkReport(row)}
                                className="p-1 rounded bg-[#13223f] hover:bg-sky-950 text-sky-400 border border-sky-500/30 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {/* Delete */}
                              <button
                                type="button"
                                title="Delete Row"
                                onClick={() => handleDeleteBulkRow(idx)}
                                className="p-1 rounded bg-[#2b161f] hover:bg-rose-950 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-[#1e293b]">
                  <span className="text-xs text-slate-400 font-mono">
                    Ready to populate dashboard table with {parsedReports.length} bulk down records
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold font-mono transition-colors cursor-pointer"
                    >
                      CANCEL
                    </button>
                    <button
                      type="button"
                      onClick={handleImportBulk}
                      className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                    >
                      <Check className="w-4 h-4" />
                      IMPORT {parsedReports.length} BULK ENTRIES TO DASHBOARD
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inspect Bulk Down Item Modal */}
      {inspectingBulkReport && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-[#0e172a] border border-[#223252] rounded-xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
              <span className="text-xs font-mono font-bold text-sky-400">{inspectingBulkReport.id}</span>
              <button
                onClick={() => setInspectingBulkReport(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs font-sans">
              <div><strong className="text-slate-400 font-mono">Customer:</strong> <span className="text-emerald-300 font-bold">{inspectingBulkReport.customer}</span></div>
              <div><strong className="text-slate-400 font-mono">Sub-Customer:</strong> <span className="text-white">{inspectingBulkReport.subCustomer}</span></div>
              <div><strong className="text-slate-400 font-mono">Hub Name:</strong> <span className="text-white">{inspectingBulkReport.hubName}</span></div>
              <div><strong className="text-slate-400 font-mono">Impacted Sites:</strong> <span className="text-amber-400 font-mono font-bold">{inspectingBulkReport.noOfSites}</span></div>
              <div><strong className="text-slate-400 font-mono">Actual Reason:</strong> <span className="text-sky-300 font-mono">{inspectingBulkReport.actualReason}</span></div>
              <div><strong className="text-slate-400 font-mono">Info Shared:</strong> <p className="text-slate-200 mt-0.5 p-2 bg-[#131d33] rounded">{inspectingBulkReport.informationSharedToCustomer}</p></div>
            </div>
            <button
              onClick={() => setInspectingBulkReport(null)}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-mono font-bold"
            >
              CLOSE PREVIEW
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
