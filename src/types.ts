export const ACTUAL_REASONS = [
  'no common outage from hub end',
  'outage from hub end',
  'backhaul flapping issue',
  'backhaul down',
  'hardware-router faulty/down'
] as const;

export type ActualReasonOption = typeof ACTUAL_REASONS[number];

export type UserRole = 'ADMIN' | 'USER';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  avatarColor: string;
  password?: string;
  createdAt?: string;
}

export type RootCause = 
  | 'PHYSICAL LAYER' 
  | 'MAINTENANCE' 
  | 'UNDETERMINED' 
  | 'POWER FAILURE'
  | 'HARDWARE ISSUE'
  | 'CONFIG ERROR';

export type ReportStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'PENDING';

export type SeverityLevel = 'CRITICAL' | 'MAJOR' | 'MINOR' | 'INFORMATIONAL';

export interface NocEngineer {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  avatarColor: string;
}

export interface OutageComment {
  id: string;
  author: string;
  timestamp: string;
  text: string;
  statusTag?: string;
}

export interface IncidentReport {
  id: string;
  reportDate: string; // Date
  mailTime: string; // Time
  hubName: string; // HUB
  customer?: string; // Customer
  subCustomer?: string; // SUB Customer
  sentByCustomerMailId?: string; // Sent By(Customer mail ID)
  revertedBy?: string; // Reverted By
  noOfSites: number; // Total Sites
  informationSharedToCustomer?: string; // Information shared to customer
  actualReason?: string; // Actual reason
  mailContainsBriefInfo?: string; // MAIL CONTAINS [BRIFF INFORMATION]
  rfoRcaShared?: 'Yes' | 'No' | 'Pending' | string; // RFO/RCA Shared

  // Additional NOC telemetry attributes
  hubReply: string;
  rootCause: RootCause;
  nocEngineer: NocEngineer;
  status: ReportStatus;
  region: string;
  severity: SeverityLevel;
  resolutionNotes?: string;
  createdAt?: string;

  // Approval & Review workflow attributes
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvalNotes?: string;
  reviewedAt?: string;

  // Acknowledged, Cleared & Outage Comments
  acknowledged?: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  cleared?: boolean;
  outageComments?: OutageComment[];
}

export interface NocStats {
  totalReportsToday: number;
  reportsChangePercent: number;
  sitesImpacted: number;
  sitesStatus: string;
  openIssues: number;
  openIssuesStatus: string;
  avgResolutionTime: string;
  resolutionStatus: string;
}

export type ThemeMode = 'default' | 'dark' | 'light';

export type TimeRange = '24h' | 'week' | 'month' | 'year' | 'all' | 'custom';

export type MainNavTab = 'OVERVIEW' | 'REPORTS' | 'HISTORY' | 'SETTINGS';

export type SubNavTab = 'sentinel-noc' | 'daily-reports' | 'network-map' | 'incident-log';

export interface NetworkHub {
  id: string;
  name: string;
  region: string;
  activeSites: number;
  affectedSites: number;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  latencyMs: number;
  coordinates: { x: number; y: number };
  lastAlert?: string;
}
