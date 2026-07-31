import * as XLSX from 'xlsx';
import { IncidentReport, ACTUAL_REASONS } from '../types';
import { NOC_ENGINEERS } from '../data/mockData';
import { fixCorruptedDate } from './dateUtils';
import { categorizeActualReason } from '../data/importedCsvData';

export function parseExcelOrCsvFile(file: File): Promise<IncidentReport[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert worksheet to raw 2D matrix
        const rows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        if (!rows || rows.length === 0) {
          resolve([]);
          return;
        }

        const reports: IncidentReport[] = [];
        const nowStamp = Date.now().toString().slice(-6);

        // Identify header row (first non-empty row)
        let headerIndex = -1;
        for (let i = 0; i < Math.min(10, rows.length); i++) {
          const rowStr = rows[i].join(' ').toLowerCase();
          if (rowStr.includes('date') || rowStr.includes('hub') || rowStr.includes('customer') || rowStr.includes('site')) {
            headerIndex = i;
            break;
          }
        }

        const startIndex = headerIndex >= 0 ? headerIndex + 1 : 0;

        for (let i = startIndex; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0 || !row.some(cell => String(cell).trim().length > 0)) {
            continue;
          }

          // Extract values flexibly by column position or fallback
          const dateCell = String(row[0] || '').trim();
          const timeCell = String(row[1] || '').trim();
          const hubCell = String(row[2] || '').trim();
          const custCell = String(row[3] || '').trim();
          const subCustCell = String(row[4] || '').trim();
          const sentByCell = String(row[5] || '').trim();
          const revertedByCell = String(row[6] || '').trim();
          const sitesCell = String(row[7] || '').trim();
          const infoSharedCell = String(row[8] || '').trim();
          const reasonCell = String(row[9] || '').trim();
          const briefInfoCell = String(row[10] || '').trim();
          const rfoCell = String(row[11] || '').trim();

          // Parse site count
          const siteCount = parseInt(sitesCell.replace(/[^0-9]/g, ''), 10) || 1;

          // Parse ISO date
          let isoDate = fixCorruptedDate(dateCell);
          if (!isoDate || isoDate === 'Invalid Date' || !isoDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
            isoDate = new Date().toISOString().split('T')[0];
          }

          // Time fallback
          let mailTime = timeCell;
          if (!mailTime || mailTime.length < 3) {
            mailTime = '12:00:00';
          }

          // Reason mapping
          const mappedReason = categorizeActualReason(reasonCell, infoSharedCell, briefInfoCell, rfoCell);

          // Hub fallback
          const hubName = hubCell || 'MAHAPE';

          // Customer & Sub-Customer fallback
          const customer = custCell || 'BTI/INDIA1';
          const subCustomer = subCustCell || 'FSS';

          const eng = NOC_ENGINEERS[i % NOC_ENGINEERS.length];

          const report: IncidentReport = {
            id: `BULK-${nowStamp}-${(i + 1).toString().padStart(3, '0')}`,
            reportDate: isoDate,
            mailTime: mailTime,
            hubName: hubName.toUpperCase(),
            customer: customer,
            subCustomer: subCustomer,
            sentByCustomerMailId: sentByCell || `${customer.toLowerCase().replace(/[^a-z0-9]/g, '')}-noc@alert.com`,
            revertedBy: revertedByCell || eng.name,
            noOfSites: siteCount,
            informationSharedToCustomer: infoSharedCell || 'Bulk-down outage event registered. Field engineers disposted.',
            actualReason: mappedReason,
            mailContainsBriefInfo: briefInfoCell || 'Bulk down site breakdown report logged.',
            rfoRcaShared: rfoCell || 'Yes',
            hubReply: infoSharedCell ? `"${infoSharedCell}"` : `"${mappedReason}"`,
            rootCause: mappedReason === 'hardware-router faulty/down' ? 'HARDWARE ISSUE' :
                       mappedReason === 'backhaul down' ? 'POWER FAILURE' :
                       mappedReason === 'backhaul flapping issue' ? 'PHYSICAL LAYER' :
                       mappedReason === 'outage from hub end' ? 'MAINTENANCE' : 'UNDETERMINED',
            nocEngineer: eng,
            status: 'INVESTIGATING',
            region: hubName.includes('DDN') ? 'North' : 'West',
            severity: siteCount > 200 ? 'CRITICAL' : siteCount > 50 ? 'MAJOR' : 'MINOR',
            resolutionNotes: `Bulk down event imported via NOC spreadsheet parser (${file.name}).`
          };

          reports.push(report);
        }

        resolve(reports);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export function generateBulkDownSampleCsv(): string {
  return `Date,Time,HUB,Customer,SUB Customer,Sent By,Reverted By,Total Sites,Information shared to customer,Actual reason,MAIL CONTAINTS [BRIFF INFORMATION],RF0/RCA Shared
2026-07-30,14:30:00,MAHAPE,BTI/INDIA1,FSS,noc@bti.in,Rohit Nakhrekar,85,Fiber link breakdown detected on Mahape hub,outage from hub end,Splicing team on ground,Yes
2026-07-30,15:10:00,DDN,Hitachi,SBI TOM1,ops@hitachi.com,Pooja Sharma,120,Backhaul link instability,backhaul flapping issue,Link bouncing every 5 mins,Yes
2026-07-30,16:00:00,MAHAPE,CMS,ICICI,alerts@cms.com,Amit Varma,42,Router hardware failure at substation,hardware-router faulty/down,Router replacement requested,Yes`;
}
