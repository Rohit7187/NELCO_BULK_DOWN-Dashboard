const MONTH_NAMES: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  january: 0, february: 1, march: 2, april: 3, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
};

export function fixCorruptedDate(dateStr: string | undefined | null): string {
  if (!dateStr || !dateStr.trim()) return '';
  const str = dateStr.trim();

  // Extract date part if time is included (e.g., "2026-07-29 14:30:00" or "2026-07-29T14:30:00")
  const spaceIndex = str.indexOf(' ');
  const cleanDateStr = spaceIndex > 0 ? str.slice(0, spaceIndex) : str.split('T')[0];

  const normalizeYear = (yr: number) => {
    if (yr < 100) {
      return yr > 70 ? 1900 + yr : 2000 + yr;
    }
    return yr;
  };

  const parseMonthStr = (mStr: string): string => {
    const num = parseInt(mStr, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) {
      return String(num).padStart(2, '0');
    }
    const lower = mStr.toLowerCase().trim();
    const monthsMap: Record<string, string> = {
      jan: '01', feb: '02', mar: '03', apr: '04',
      may: '05', jun: '06', jul: '07', aug: '08',
      sep: '09', oct: '10', nov: '11', dec: '12'
    };
    return monthsMap[lower] || '01';
  };

  // Check dash separated: parts[0]-parts[1]-parts[2]
  if (cleanDateStr.includes('-')) {
    const parts = cleanDateStr.split('-');
    if (parts.length === 3) {
      const p0 = parts[0].trim();
      const p1 = parts[1].trim();
      const p2 = parts[2].trim();

      const num0 = parseInt(p0, 10);
      const num2 = parseInt(p2, 10);

      // Case A: Corrupted date like "2017-01-2025" where p2 is year (>=1900) and p0 is '20' + day (e.g., 2017 for day 17)
      if (p2.length === 4 && num2 >= 1900 && p0.length === 4 && p0.startsWith('20')) {
        const potentialDay = parseInt(p0.slice(2), 10);
        if (!isNaN(potentialDay) && potentialDay >= 1 && potentialDay <= 31) {
          const mm = parseMonthStr(p1);
          const dd = String(potentialDay).padStart(2, '0');
          return `${p2}-${mm}-${dd}`;
        }
      }

      // Case B: Standard YYYY-MM-DD (e.g. "2025-01-17" or "2026-07-28")
      if (p0.length === 4 && num0 >= 1900 && num2 >= 1 && num2 <= 31) {
        const mm = parseMonthStr(p1);
        const dd = String(num2).padStart(2, '0');
        return `${num0}-${mm}-${dd}`;
      }

      // Case C: DD-MM-YYYY or DD-Mon-YY or DD-Mon-YYYY (e.g. "17-01-2025", "01-Dec-24", "17-Jan-25")
      if (!isNaN(num0) && num0 >= 1 && num0 <= 31) {
        const dd = String(num0).padStart(2, '0');
        const mm = parseMonthStr(p1);
        const yr = normalizeYear(num2);
        return `${yr}-${mm}-${dd}`;
      }
    }
  }

  // Check slash separated
  if (cleanDateStr.includes('/')) {
    const parts = cleanDateStr.split('/');
    if (parts.length === 3) {
      const p0 = parts[0].trim();
      const p1 = parts[1].trim();
      const p2 = parts[2].trim();

      const num0 = parseInt(p0, 10);
      const num2 = parseInt(p2, 10);

      if (p0.length === 4 && num0 >= 1900) {
        const mm = parseMonthStr(p1);
        const dd = String(num2).padStart(2, '0');
        return `${num0}-${mm}-${dd}`;
      } else if (!isNaN(num0) && num0 >= 1 && num0 <= 31) {
        const dd = String(num0).padStart(2, '0');
        const mm = parseMonthStr(p1);
        const yr = normalizeYear(num2);
        return `${yr}-${mm}-${dd}`;
      }
    }
  }

  // Fallback
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    const yr = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yr}-${mm}-${dd}`;
  }

  return str;
}

export function parseDateString(dateStr: string | undefined | null): Date | null {
  if (!dateStr) return null;
  const fixedIso = fixCorruptedDate(dateStr);
  if (!fixedIso) return null;

  const parts = fixedIso.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) return d;
    }
  }

  const fallback = new Date(fixedIso);
  return isNaN(fallback.getTime()) ? null : fallback;
}

export function formatDateStandard(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  return fixCorruptedDate(dateStr);
}
