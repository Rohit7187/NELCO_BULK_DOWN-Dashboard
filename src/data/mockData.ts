import { IncidentReport, NocEngineer, NocStats, NetworkHub } from '../types';
import { NOC_ENGINEERS } from './nocEngineers';

export { NOC_ENGINEERS };

export const INITIAL_REPORTS: IncidentReport[] = [];

export const INITIAL_STATS: NocStats = {
  totalReportsToday: 0,
  reportsChangePercent: 0,
  sitesImpacted: 0,
  sitesStatus: 'optimal',
  openIssues: 0,
  openIssuesStatus: 'Clear',
  avgResolutionTime: '0m',
  resolutionStatus: 'Optimal'
};

export const INITIAL_HUBS: NetworkHub[] = [
  {
    id: 'HUB-MAHAPE',
    name: 'MAHAPE',
    region: 'Mumbai - Maharashtra West Coast Sector',
    activeSites: 850,
    affectedSites: 142,
    status: 'DEGRADED',
    latencyMs: 18,
    coordinates: { x: 30.4, y: 56.4 },
    lastAlert: 'High traffic load on Mumbai west coast trunk link'
  },
  {
    id: 'HUB-DDN',
    name: 'DDN',
    region: 'Dehradun - Uttarakhand North Gateway',
    activeSites: 420,
    affectedSites: 28,
    status: 'ONLINE',
    latencyMs: 24,
    coordinates: { x: 62.0, y: 23.3 },
    lastAlert: 'Northern Dehradun link optimal & fully operational'
  },
  {
    id: 'HUB-MAHAPE-DDN',
    name: 'MAHAPE/DDN',
    region: 'Mumbai-Dehradun Dual Optical Trunk Relay',
    activeSites: 1270,
    affectedSites: 170,
    status: 'DEGRADED',
    latencyMs: 21,
    coordinates: { x: 46.2, y: 39.8 },
    lastAlert: 'Active load balancing on primary Mumbai-Dehradun backbone'
  }
];
