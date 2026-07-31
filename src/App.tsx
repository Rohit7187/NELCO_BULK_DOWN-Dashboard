import React, { useState, useMemo, useEffect } from 'react';
import { 
  MainNavTab, 
  SubNavTab, 
  IncidentReport, 
  NocStats, 
  ReportStatus,
  AuthUser,
  TimeRange,
  ThemeMode
} from './types';
import { INITIAL_REPORTS, INITIAL_STATS, NOC_ENGINEERS } from './data/mockData';
import { fixCorruptedDate } from './utils/dateUtils';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { NetworkMapView } from './components/NetworkMapView';
import { IncidentLogView } from './components/IncidentLogView';
import { SettingsView } from './components/SettingsView';
import { NewEntryModal } from './components/NewEntryModal';
import { IncidentDetailModal } from './components/IncidentDetailModal';
import { ImportExportModal } from './components/ImportExportModal';
import { LoginModal, DEMO_USERS } from './components/LoginModal';
import { LoginScreen } from './components/LoginScreen';
import { UserManagementModal } from './components/UserManagementModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { InvestigateModal } from './components/InvestigateModal';
import { PARSED_CSV_REPORTS } from './data/importedCsvData';
import { Upload, Download, Plus, Bell, ShieldAlert, Shield, Lock, AlertTriangle, GripVertical, ChevronLeft, ChevronRight, Sliders, MoveHorizontal } from 'lucide-react';

const INITIAL_USERS: AuthUser[] = [
  DEMO_USERS['rohit.nakhrekar@nelco.in'].user,
  DEMO_USERS['user@nelco.net'].user
];

const getStoredUsers = (): AuthUser[] => {
  try {
    const saved = localStorage.getItem('nelco_noc_users');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to load users from localStorage:', e);
  }
  return INITIAL_USERS;
};

const getStoredCurrentUser = (): AuthUser | null => {
  try {
    const saved = localStorage.getItem('nelco_noc_current_user');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load current user from localStorage:', e);
  }
  return null; // Force initial login gate if not signed in
};

const sanitizeReportsDates = (list: IncidentReport[]): IncidentReport[] => {
  return list.map(item => ({
    ...item,
    reportDate: fixCorruptedDate(item.reportDate)
  }));
};

const getStoredReports = (): IncidentReport[] => {
  try {
    const saved = localStorage.getItem('nelco_noc_reports_user_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return sanitizeReportsDates(parsed);
      }
    }
  } catch (e) {
    console.error('Failed to load reports from localStorage:', e);
  }
  return sanitizeReportsDates(PARSED_CSV_REPORTS);
};

const getStoredThemeMode = (): ThemeMode => {
  try {
    const saved = localStorage.getItem('nelco_noc_theme_mode');
    if (saved === 'dark' || saved === 'light' || saved === 'default') {
      return saved;
    }
  } catch (e) {
    console.error('Failed to load theme mode from localStorage:', e);
  }
  return 'default';
};

export default function App() {
  // Theme Mode State
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredThemeMode);

  // Navigation State
  const [activeTab, setActiveTab] = useState<MainNavTab>('OVERVIEW');
  const [activeSubTab, setActiveSubTab] = useState<SubNavTab>('daily-reports');

  // Sync theme mode change
  React.useEffect(() => {
    try {
      localStorage.setItem('nelco_noc_theme_mode', themeMode);
      document.documentElement.setAttribute('data-theme', themeMode);
    } catch (e) {
      console.error(e);
    }
  }, [themeMode]);

  // Authentication & Users Directory State
  const [usersList, setUsersList] = useState<AuthUser[]>(getStoredUsers);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getStoredCurrentUser);
  const [isLoginOpen, setIsLoginOpen] = useState<boolean>(() => !getStoredCurrentUser());
  const [isUserManagementOpen, setIsUserManagementOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [permissionNotice, setPermissionNotice] = useState<string | null>(null);

  // 3-Minute (180s) Inactivity Lock State
  const AUTO_LOCK_TIMEOUT = 180; // 3 minutes
  const [inactivitySeconds, setInactivitySeconds] = useState<number>(AUTO_LOCK_TIMEOUT);
  const [inactivityNotice, setInactivityNotice] = useState<string | null>(null);
  const lastActivityRef = React.useRef<number>(Date.now());

  // Inactivity Detection Effect (Locks dashboard & redirects to login after 3 minutes of zero activity)
  React.useEffect(() => {
    if (!currentUser) return;

    const handleUserActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
      'pointerdown',
    ];

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, handleUserActivity, { passive: true });
    });

    const interval = setInterval(() => {
      const elapsedMs = Date.now() - lastActivityRef.current;
      const remaining = Math.max(0, AUTO_LOCK_TIMEOUT - Math.floor(elapsedMs / 1000));
      setInactivitySeconds(remaining);

      if (remaining <= 0) {
        setCurrentUser(null);
        setIsLoginOpen(true);
        setInactivityNotice("Dashboard refreshed & locked due to 3 minutes of inactivity.");
        lastActivityRef.current = Date.now();
      }
    }, 500);

    return () => {
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUserActivity);
      });
      clearInterval(interval);
    };
  }, [currentUser]);

  // Reports Data State
  const [reports, setReports] = useState<IncidentReport[]>(getStoredReports);

  // Sync state changes to localStorage
  React.useEffect(() => {
    try {
      localStorage.setItem('nelco_noc_users', JSON.stringify(usersList));
    } catch (e) {
      console.error(e);
    }
  }, [usersList]);

  React.useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('nelco_noc_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('nelco_noc_current_user');
        setIsLoginOpen(true);
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  React.useEffect(() => {
    try {
      localStorage.setItem('nelco_noc_reports_user_data', JSON.stringify(reports));
    } catch (e) {
      console.error(e);
    }
  }, [reports]);

  // High-impact customer reports with > 1000 sites for notifications
  const highImpactReports = useMemo(() => {
    return reports.filter(r => (Number(r.noOfSites) || 0) > 1000);
  }, [reports]);

  // Dynamically calculated stats from reports dataset (refreshes live on add/edit/delete/import)
  const stats: NocStats = useMemo(() => {
    const totalReportsToday = reports.length;
    const openIssues = reports.filter(r => r.status === 'OPEN' || r.status === 'INVESTIGATING').length;
    const sitesImpacted = reports.reduce((acc, r) => acc + (Number(r.noOfSites) || 0), 0);
    const rcaSharedCount = reports.filter(r => (r.rfoRcaShared || '').trim().toLowerCase() === 'yes').length;
    
    return {
      totalReportsToday,
      reportsChangePercent: 12,
      sitesImpacted,
      sitesStatus: 'critical',
      openIssues,
      openIssuesStatus: openIssues > 0 ? `${openIssues} pending` : 'All clear',
      avgResolutionTime: '35m',
      resolutionStatus: 'Optimized'
    };
  }, [reports]);

  // Filter State
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [isLiveMode, setIsLiveMode] = useState(true);

  // Modal States
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<IncidentReport | null>(null);
  const [inspectingReport, setInspectingReport] = useState<IncidentReport | null>(null);
  const [investigatingReport, setInvestigatingReport] = useState<IncidentReport | null>(null);
  const [importExportModal, setImportExportModal] = useState<{ isOpen: boolean; mode: 'import' | 'export' }>({
    isOpen: false,
    mode: 'export'
  });
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);

  // Permission Check Guard
  const requireAdmin = (action: () => void, message?: string) => {
    if (currentUser?.role === 'ADMIN') {
      action();
    } else {
      setPermissionNotice(message || 'ADMIN LEVEL CREDENTIALS REQUIRED: You are currently signed in as USER LEVEL (View-Only mode).');
    }
  };

  // User Management Handlers
  const handleAddUser = (newUser: AuthUser) => {
    setUsersList(prev => [...prev, newUser]);
  };

  const handleDeleteUser = (userId: string) => {
    setUsersList(prev => prev.filter(u => u.id !== userId));
  };

  const handleSwitchUser = (user: AuthUser) => {
    setCurrentUser(user);
  };

  const handleChangePassword = (userId: string, newPassword: string) => {
    setUsersList(prev => prev.map(u => u.id === userId ? { ...u, password: newPassword } : u));
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, password: newPassword } : null);
    }
  };

  // Report Handlers
  const handleSaveReport = (reportData: Partial<IncidentReport>) => {
    requireAdmin(() => {
      if (editingReport) {
        // Edit existing
        setReports(prev => prev.map(r => r.id === editingReport.id ? { ...r, ...reportData } as IncidentReport : r));
        setEditingReport(null);
      } else {
        // Create new
        const newEntry: IncidentReport = {
          id: reportData.id || `INC-${Date.now().toString().slice(-6)}`,
          reportDate: reportData.reportDate || new Date().toISOString().split('T')[0],
          mailTime: reportData.mailTime || new Date().toTimeString().split(' ')[0],
          hubName: reportData.hubName || 'Hub B - Northern Corridor',
          customer: reportData.customer || 'Airtel Enterprise',
          subCustomer: reportData.subCustomer || 'HDFC Bank Corporate',
          sentByCustomerMailId: reportData.sentByCustomerMailId || 'noc-alerts@airtel.in',
          revertedBy: reportData.revertedBy || 'Rohit Nakhrekar',
          noOfSites: reportData.noOfSites !== undefined ? Number(reportData.noOfSites) : 1,
          informationSharedToCustomer: reportData.informationSharedToCustomer || reportData.hubReply || 'Investigation in progress',
          actualReason: reportData.actualReason || 'Fiber cut under investigation',
          mailContainsBriefInfo: reportData.mailContainsBriefInfo || 'Incident brief attached',
          rfoRcaShared: reportData.rfoRcaShared || 'Yes',
          hubReply: reportData.hubReply || '"Under NOC investigation"',
          rootCause: reportData.rootCause || 'PHYSICAL LAYER',
          nocEngineer: reportData.nocEngineer || NOC_ENGINEERS[0],
          severity: reportData.severity || 'CRITICAL',
          status: reportData.status || 'INVESTIGATING',
          region: reportData.region || 'North Regional Substation',
          resolutionNotes: reportData.resolutionNotes || '',
          ...reportData
        };
        setReports(prev => [newEntry, ...prev]);
      }
    }, "Admin credentials required to save changes.");
  };

  const handleBulkSaveReports = (newReports: IncidentReport[]) => {
    requireAdmin(() => {
      setReports(prev => [...newReports, ...prev]);
    }, "Admin credentials required to save changes.");
  };

  const handleDeleteReport = (id: string) => {
    requireAdmin(() => {
      if (confirm('Are you sure you want to delete this incident entry from NOC logs?')) {
        setReports(prev => prev.filter(r => r.id !== id));
      }
    }, "Admin credentials required to delete incident entries.");
  };

  const handleQuickStatusChange = (id: string, newStatus: ReportStatus) => {
    requireAdmin(() => {
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    }, "Admin credentials required to update report status.");
  };

  const handleUpdateApprovalStatus = (
    reportId: string,
    approvalStatus: 'APPROVED' | 'REJECTED',
    approvalNotes?: string
  ) => {
    requireAdmin(() => {
      const timeStr = new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      const adminName = currentUser?.name || 'Rohit Nakhrekar (NOC Lead)';
      setReports(prev =>
        prev.map(r =>
          r.id === reportId
            ? {
                ...r,
                approvalStatus,
                approvedBy: adminName,
                approvalNotes: approvalNotes || (approvalStatus === 'APPROVED' ? 'Verified and approved by NOC Admin' : 'Rejected by NOC Admin'),
                reviewedAt: timeStr,
              }
            : r
        )
      );
    }, "Admin credentials required to approve or reject incident entries.");
  };

  const handleImportReports = (imported: IncidentReport[]) => {
    requireAdmin(() => {
      setReports(imported);
    }, "Admin credentials required to import reports.");
  };

  // Notification Acknowledge Handler
  const handleAcknowledgeReport = (reportId: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const authorName = currentUser?.name || 'Rohit Nakhrekar';
    setReports(prev =>
      prev.map(r =>
        r.id === reportId
          ? {
              ...r,
              acknowledged: true,
              acknowledgedBy: authorName,
              acknowledgedAt: timeStr,
            }
          : r
      )
    );
    if (investigatingReport && investigatingReport.id === reportId) {
      setInvestigatingReport(prev =>
        prev
          ? {
              ...prev,
              acknowledged: true,
              acknowledgedBy: authorName,
              acknowledgedAt: timeStr,
            }
          : null
      );
    }
  };

  // Notification Clear Handler
  const handleClearReport = (reportId: string) => {
    setReports(prev =>
      prev.map(r => (r.id === reportId ? { ...r, cleared: true } : r))
    );
    if (investigatingReport && investigatingReport.id === reportId) {
      setInvestigatingReport(null);
    }
  };

  // Clear All Notifications Handler
  const handleClearAllReports = () => {
    setReports(prev =>
      prev.map(r => ((Number(r.noOfSites) || 0) > 1000 ? { ...r, cleared: true } : r))
    );
  };

  // Add Comment for Outage Information Handler
  const handleAddOutageComment = (reportId: string, commentText: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString([], { month: 'short', day: 'numeric' });
    const authorName = currentUser?.name || 'Rohit Nakhrekar';

    setReports(prev =>
      prev.map(r => {
        if (r.id === reportId) {
          const newComment = {
            id: `cmt-${Date.now()}`,
            author: authorName,
            timestamp: timeStr,
            text: commentText,
          };
          const updatedComments = [newComment, ...(r.outageComments || [])];
          const newStatus = r.status === 'OPEN' ? 'INVESTIGATING' : r.status;
          return {
            ...r,
            outageComments: updatedComments,
            status: newStatus,
          };
        }
        return r;
      })
    );

    if (investigatingReport && investigatingReport.id === reportId) {
      setInvestigatingReport(prev => {
        if (!prev) return null;
        const newComment = {
          id: `cmt-${Date.now()}`,
          author: authorName,
          timestamp: timeStr,
          text: commentText,
        };
        const updatedComments = [newComment, ...(prev.outageComments || [])];
        const newStatus = prev.status === 'OPEN' ? 'INVESTIGATING' : prev.status;
        return {
          ...prev,
          outageComments: updatedComments,
          status: newStatus,
        };
      });
    }
  };

  // Adjustable Partition Width State
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return 0; // Collapsed by default on mobile so content is full width
    }
    return 256;
  });
  const [isResizing, setIsResizing] = useState<boolean>(false);

  // Resize listener for mouse & touch
  useEffect(() => {
    const handleMove = (clientX: number) => {
      const maxW = Math.min(380, window.innerWidth - 60);
      let newW = clientX;
      if (newW < 45) newW = 0;           // Snap to hidden (0px)
      else if (newW < 120) newW = 72;    // Snap to icon compact mode (72px)
      else if (newW > maxW) newW = maxW; // Clamp max width
      setSidebarWidth(newW);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isResizing) handleMove(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isResizing && e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    };
    const onEnd = () => setIsResizing(false);

    if (isResizing) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onEnd);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onEnd);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [isResizing]);

  const toggleSidebarPartition = () => {
    setSidebarWidth((prev) => (prev > 0 ? 0 : 256));
  };

  if (!currentUser) {
    return (
      <LoginScreen
        usersList={usersList}
        onLogin={(user) => {
          setCurrentUser(user);
          setIsLoginOpen(false);
          setInactivityNotice(null);
          setInactivitySeconds(180);
          lastActivityRef.current = Date.now();
        }}
        totalReportsCount={reports.length}
        inactivityNotice={inactivityNotice}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-200 flex flex-col font-sans select-none">
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Navigation Sidebar with Adjustable Width */}
        {sidebarWidth > 0 && (
          <Sidebar
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
              if (tab === 'REPORTS') setActiveSubTab('daily-reports');
              if (tab === 'OVERVIEW') setActiveSubTab('daily-reports');
            }}
            onOpenNewEntry={() => {
              requireAdmin(() => {
                setEditingReport(null);
                setIsNewEntryOpen(true);
              }, "Admin credentials required to create new incident entries.");
            }}
            onOpenSupport={() => alert('NELCO NOC Hotline: +1 (800) 555-NELCO | Dedicated NOC Frequency: 142.85 MHz')}
            onOpenLogin={() => setIsLoginOpen(true)}
            currentUser={currentUser}
            totalOpenIssues={stats.openIssues}
            totalBulkdowns={reports.length}
            width={sidebarWidth}
            onCloseMobile={() => {
              if (window.innerWidth < 768) setSidebarWidth(0);
            }}
          />
        )}

        {/* Adjustable Drag Handle Partition Splitter */}
        <div
          id="partition-resizer-bar"
          onMouseDown={() => setIsResizing(true)}
          onTouchStart={() => setIsResizing(true)}
          className={`w-3 hover:w-4 bg-[#0b1222] hover:bg-sky-500/30 border-r border-[#1a263d] flex flex-col items-center justify-center cursor-col-resize select-none shrink-0 transition-all duration-150 group relative z-20 ${
            isResizing ? 'bg-sky-500/40 border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]' : ''
          }`}
          title="Drag to adjust sidebar partition width"
        >
          <div className="w-1.5 h-16 rounded-full bg-slate-700 group-hover:bg-sky-400 transition-colors flex items-center justify-center">
            <GripVertical className="w-3 h-3 text-slate-400 group-hover:text-slate-950" />
          </div>
        </div>

        {/* Main Content Workspace */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Header Navigation */}
          <Header
            activeSubTab={activeSubTab}
            setActiveSubTab={(subTab) => {
              setActiveSubTab(subTab);
              if (subTab === 'daily-reports' || subTab === 'sentinel-noc') setActiveTab('OVERVIEW');
            }}
            onOpenNotifications={() => setShowNotificationDrawer(!showNotificationDrawer)}
            onOpenSettings={() => setActiveTab('SETTINGS')}
            onOpenLogin={() => setIsLoginOpen(true)}
            currentUser={currentUser}
            unreadCount={highImpactReports.length}
            onToggleSidebar={toggleSidebarPartition}
            sidebarWidth={sidebarWidth}
            themeMode={themeMode}
            setThemeMode={setThemeMode}
            inactivitySeconds={inactivitySeconds}
          />

          {/* Action Header Bar (Import Data | Export Data | + New Entry) */}
          <main className="p-6 max-w-[1600px] w-full mx-auto space-y-6 flex-1">
            {/* Context Header with Action Buttons matching screenshot */}
            {activeTab === 'OVERVIEW' && activeSubTab === 'daily-reports' && (
              <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#182642]">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-extrabold text-white font-mono tracking-tight">
                      Daily Breakdown Tracking
                    </h1>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border ${
                      currentUser?.role === 'ADMIN' 
                        ? 'bg-sky-950/80 border-sky-500/50 text-sky-300' 
                        : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                    }`}>
                      {currentUser?.role || 'GUEST'} ACCESS {currentUser?.role === 'USER' && '(VIEW ONLY)'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Real-time monitoring and reporting of regional network outages.
                  </p>
                </div>

                {/* Top Right Action Buttons (IMPORT DATA | EXPORT DATA | + NEW ENTRY) */}
                <div className="flex flex-wrap items-center gap-3">

                  {/* IMPORT DATA Button */}
                  <button
                    id="btn-import-data"
                    onClick={() => {
                      requireAdmin(() => {
                        setImportExportModal({ isOpen: true, mode: 'import' });
                      }, "Admin credentials required to import raw system data.");
                    }}
                    className="bg-[#111c33] hover:bg-[#182848] text-slate-200 border border-[#22355c] px-4 py-2.5 rounded-lg flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    <Upload className="w-4 h-4 text-sky-400" />
                    <span>IMPORT DATA</span>
                  </button>

                  {/* EXPORT DATA Button */}
                  <button
                    id="btn-export-data"
                    onClick={() => setImportExportModal({ isOpen: true, mode: 'export' })}
                    className="bg-[#111c33] hover:bg-[#182848] text-slate-200 border border-[#22355c] px-4 py-2.5 rounded-lg flex items-center gap-2 text-xs font-bold font-mono uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    <Download className="w-4 h-4 text-sky-400" />
                    <span>EXPORT DATA</span>
                  </button>

                  {/* + NEW ENTRY Cyan Button */}
                  <button
                    id="btn-new-entry-header"
                    onClick={() => {
                      requireAdmin(() => {
                        setEditingReport(null);
                        setIsNewEntryOpen(true);
                      }, "Admin credentials required to create new incident entries.");
                    }}
                    className="bg-sky-500 hover:bg-sky-400 text-slate-950 px-4 py-2.5 rounded-lg flex items-center gap-2 text-xs font-extrabold font-mono uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(56,189,248,0.35)] cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>NEW ENTRY</span>
                  </button>
                </div>
              </div>
            )}

            {/* Dynamic View Content based on selection */}
            {activeTab === 'SETTINGS' ? (
              <SettingsView
                currentUser={currentUser}
                usersList={usersList}
                onAddUser={handleAddUser}
                onDeleteUser={handleDeleteUser}
                onOpenUserManagement={() => setIsUserManagementOpen(true)}
                onChangePassword={handleChangePassword}
                themeMode={themeMode}
                setThemeMode={setThemeMode}
              />
            ) : activeSubTab === 'network-map' ? (
              <NetworkMapView />
            ) : activeTab === 'HISTORY' || activeSubTab === 'incident-log' ? (
              <IncidentLogView reports={reports} currentUser={currentUser} />
            ) : (
              <OverviewView
                stats={stats}
                reports={reports}
                onInspectReport={(report) => setInspectingReport(report)}
                onEditReport={(report) => {
                  requireAdmin(() => {
                    setEditingReport(report);
                    setIsNewEntryOpen(true);
                  }, "Admin credentials required to edit existing entries.");
                }}
                onDeleteReport={handleDeleteReport}
                onQuickStatusChange={handleQuickStatusChange}
                onInvestigateReport={(report) => setInvestigatingReport(report)}
                onUpdateApprovalStatus={handleUpdateApprovalStatus}
                timeRange={timeRange}
                setTimeRange={setTimeRange}
                isLiveMode={isLiveMode}
                setIsLiveMode={setIsLiveMode}
                onOpenNewEntry={() => {
                  requireAdmin(() => {
                    setEditingReport(null);
                    setIsNewEntryOpen(true);
                  }, "Admin credentials required to create new incident entries.");
                }}
                currentUser={currentUser}
              />
            )}
          </main>
        </div>
      </div>

      {/* Authentication Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        currentUser={currentUser}
        usersList={usersList}
        onLogin={(user) => {
          setCurrentUser(user);
          setIsLoginOpen(false);
        }}
        onLogout={() => {
          setCurrentUser(null);
          setIsLoginOpen(true);
        }}
        onOpenUserManagement={() => setIsUserManagementOpen(true)}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
      />

      {/* User Access & Permissions Management Modal */}
      <UserManagementModal
        isOpen={isUserManagementOpen}
        onClose={() => setIsUserManagementOpen(false)}
        currentUser={currentUser}
        usersList={usersList}
        onAddUser={handleAddUser}
        onDeleteUser={handleDeleteUser}
        onSwitchUser={handleSwitchUser}
        onChangePassword={handleChangePassword}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        currentUser={currentUser}
        onChangePassword={handleChangePassword}
      />

      {/* Permission Restriction Alert Modal */}
      {permissionNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-[#0e172a] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full shadow-[0_0_50px_rgba(245,158,11,0.25)] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <ShieldAlert className="w-6 h-6 stroke-amber-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white uppercase font-mono">
                  ADMIN ACCESS REQUIRED
                </h3>
                <p className="text-xs text-amber-300 font-mono">
                  RESTRICTED NOC ACTION
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans border-l-2 border-amber-500 pl-3 py-1 bg-amber-950/20 rounded-r">
              {permissionNotice}
            </p>

            <div className="bg-[#131d33] p-3 rounded-lg border border-[#223252] text-xs font-mono space-y-1">
              <span className="text-slate-400 block">Current Role: <strong className="text-emerald-400">{currentUser?.role || 'NONE'} (View-Only)</strong></span>
              <span className="text-slate-400 block">Required Role: <strong className="text-sky-400">ADMIN</strong></span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setPermissionNotice(null)}
                className="px-4 py-2 rounded-lg bg-[#152238] hover:bg-[#1a2d4b] text-slate-300 text-xs font-mono transition-colors"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  setPermissionNotice(null);
                  setIsLoginOpen(true);
                }}
                className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider transition-colors shadow-md"
              >
                Switch to Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New/Edit Entry Modal */}
      <NewEntryModal
        isOpen={isNewEntryOpen}
        onClose={() => {
          setIsNewEntryOpen(false);
          setEditingReport(null);
        }}
        onSave={handleSaveReport}
        onBulkSave={handleBulkSaveReports}
        initialReport={editingReport}
        reports={reports}
      />

      {/* Inspect Incident Detail Modal */}
      <IncidentDetailModal
        report={inspectingReport}
        onClose={() => setInspectingReport(null)}
        onUpdateStatus={(id, status) => {
          handleQuickStatusChange(id, status);
          if (inspectingReport) {
            setInspectingReport({ ...inspectingReport, status });
          }
        }}
      />

      {/* Import / Export Modal */}
      <ImportExportModal
        isOpen={importExportModal.isOpen}
        onClose={() => setImportExportModal({ ...importExportModal, isOpen: false })}
        reports={reports}
        onImportReports={handleImportReports}
        mode={importExportModal.mode}
        currentUser={currentUser}
      />

      {/* Notification Drawer overlay for entries with > 1000 sites */}
      <NotificationDrawer
        isOpen={showNotificationDrawer}
        onClose={() => setShowNotificationDrawer(false)}
        reports={reports}
        currentUser={currentUser}
        onAcknowledge={handleAcknowledgeReport}
        onClear={handleClearReport}
        onInvestigate={(report) => {
          setInvestigatingReport(report);
        }}
        onClearAll={handleClearAllReports}
      />

      {/* Outage Investigation Modal with Outage Information Comment Box */}
      <InvestigateModal
        isOpen={!!investigatingReport}
        onClose={() => setInvestigatingReport(null)}
        report={investigatingReport}
        currentUser={currentUser}
        onAcknowledge={handleAcknowledgeReport}
        onClear={handleClearReport}
        onAddComment={handleAddOutageComment}
        onUpdateStatus={(id, status) => {
          handleQuickStatusChange(id, status);
          if (investigatingReport) {
            setInvestigatingReport({ ...investigatingReport, status });
          }
        }}
      />
    </div>
  );
}
