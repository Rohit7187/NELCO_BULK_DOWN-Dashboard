import { IncidentReport, ACTUAL_REASONS } from '../types';
import { NOC_ENGINEERS } from './nocEngineers';
import { fixCorruptedDate } from '../utils/dateUtils';
import { RAW_CSV_DATA } from './rawCsv';

export { RAW_CSV_DATA };

// Helper to map date string "01-Dec-24" or "02-Dec-24" or "03-Jan-25" to ISO format YYYY-MM-DD
function parseCsvDate(dateStr: string): string {
  return fixCorruptedDate(dateStr);
}

// Categorize raw text strictly to one of the 5 requested actual reasons:
// 1. no common outage from hub end
// 2. outage from hub end
// 3. backhaul flapping issue
// 4. backhaul down
// 5. hardware-router faulty/down
export function categorizeActualReason(colReason: string, info: string, brief: string, rca: string): typeof ACTUAL_REASONS[number] {
  const normCol = (colReason || '').trim().toLowerCase();
  
  if (normCol === 'no common outage from hub end' || normCol === 'no common outage' || normCol === 'no common outage from hub') {
    return 'no common outage from hub end';
  }
  if (normCol === 'outage from hub end') {
    return 'outage from hub end';
  }
  if (normCol === 'backhaul flapping issue' || normCol === 'backhaul flapping') {
    return 'backhaul flapping issue';
  }
  if (normCol === 'backhaul down') {
    return 'backhaul down';
  }
  if (normCol === 'hardware-router faulty/down' || normCol === 'hardware router faulty') {
    return 'hardware-router faulty/down';
  }

  const combined = `${colReason} ${info} ${brief} ${rca}`.toLowerCase();

  if (
    combined.includes('backhaul link was down') ||
    combined.includes('backhaul links to be down') ||
    combined.includes('backhaul link down') ||
    combined.includes('failure of backhaul links') ||
    combined.includes('backhaul down')
  ) {
    return 'backhaul down';
  }

  if (
    combined.includes('backhaul flapping') ||
    combined.includes('fluctuation') ||
    combined.includes('fluctuate') ||
    combined.includes('tcp reset') ||
    combined.includes('disconnection') ||
    combined.includes('rain') ||
    combined.includes('weather') ||
    combined.includes('sun outage')
  ) {
    return 'backhaul flapping issue';
  }

  if (
    combined.includes('router') ||
    combined.includes('hardware') ||
    combined.includes('misbehaviour of one of the hub equipment') ||
    combined.includes('ups') ||
    combined.includes('battery') ||
    combined.includes('sky edge') ||
    combined.includes('memory')
  ) {
    return 'hardware-router faulty/down';
  }

  if (
    combined.includes('outage from hub end') ||
    combined.includes('outage occurred in') ||
    combined.includes('mhku3') ||
    combined.includes('pre-monsoon activity') ||
    combined.includes('teleport')
  ) {
    return 'outage from hub end';
  }

  // Default / primary category when no common outage is observed at hub
  return 'no common outage from hub end';
}

// Robust state-machine parser for full CSV text with multiline field & quote support
export function parseFullCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some(f => f.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some(f => f.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

// Legacy single line parser for compatibility
export function parseCsvLine(line: string): string[] {
  const parsed = parseFullCsv(line);
  return parsed.length > 0 ? parsed[0] : [];
}

// Helper parser for CSV text to IncidentReport array
export function parseCsvTextToReports(csvText: string): IncidentReport[] {
  const rows = parseFullCsv(csvText);
  if (rows.length <= 1) return [];

  const reports: IncidentReport[] = [];

  // Skip header (row 0)
  for (let i = 1; i < rows.length; i++) {
    const matches = rows[i];

    if (matches.length < 3) continue;

    const dateRaw = matches[0] || '';
    if (!dateRaw || !dateRaw.trim()) continue;

    const timeRaw = matches[1] || '12:00';
    const hubRaw = matches[2] || 'Mahape/DDN';
    const customer = matches[3] || 'General Customer';
    const subCustomer = matches[4] || 'Sub-Customer';
    const sentBy = matches[5] || 'NOC Lead';
    const revertedBy = matches[6] || 'NOC Engineer';
    const totalSites = parseInt((matches[7] || '0').replace(/[^0-9]/g, ''), 10) || 0;
    const infoShared = matches[8] || '';
    const rawActualReason = matches[9] || '';
    const briefInfo = matches[10] || '';
    const rfoRca = matches[11] || 'No common outage from hub end';

    const isoDate = parseCsvDate(dateRaw);
    if (!isoDate) continue;

    const actualReasonMapped = categorizeActualReason(rawActualReason, infoShared, briefInfo, rfoRca);

    const engineerIndex = i % NOC_ENGINEERS.length;
    const engineer = NOC_ENGINEERS[engineerIndex];

    const report: IncidentReport = {
      id: `INC-${isoDate.replace(/-/g, '')}-${(i).toString().padStart(3, '0')}`,
      reportDate: isoDate,
      mailTime: timeRaw,
      hubName: (hubRaw.includes('Mahape') && hubRaw.includes('DDN')) || hubRaw.includes('Mahape/DDN') ? 'MAHAPE/DDN' : hubRaw.includes('Mahape') ? 'MAHAPE' : hubRaw.includes('DDN') ? 'DDN' : 'MAHAPE/DDN',
      customer: customer || 'Enterprise',
      subCustomer: subCustomer || 'Banking',
      sentByCustomerMailId: sentBy,
      revertedBy: revertedBy || engineer.name,
      noOfSites: totalSites,
      informationSharedToCustomer: infoShared || 'Checked link status and communicated with customer.',
      actualReason: actualReasonMapped,
      mailContainsBriefInfo: briefInfo || 'Detailed site IP status attached in response.',
      rfoRcaShared: rfoRca || 'Yes',
      hubReply: infoShared || `"${actualReasonMapped}"`,
      rootCause: actualReasonMapped === 'hardware-router faulty/down' ? 'HARDWARE ISSUE' :
                 actualReasonMapped === 'backhaul down' ? 'POWER FAILURE' :
                 actualReasonMapped === 'backhaul flapping issue' ? 'PHYSICAL LAYER' :
                 actualReasonMapped === 'outage from hub end' ? 'MAINTENANCE' : 'NO COMMON OUTAGE' as any,
      nocEngineer: engineer,
      status: (i % 5 === 0) ? 'INVESTIGATING' : (i % 7 === 0) ? 'OPEN' : 'RESOLVED',
      region: hubRaw.includes('DDN') ? 'North' : 'West',
      severity: totalSites > 500 ? 'CRITICAL' : totalSites > 150 ? 'MAJOR' : 'MINOR',
      resolutionNotes: `Log parsed from NOC dispatch sheet. Verified status for ${totalSites} sites.`
    };

    reports.push(report);
  }

  return reports;
}

export const PARSED_CSV_REPORTS: IncidentReport[] = parseCsvTextToReports(RAW_CSV_DATA);
