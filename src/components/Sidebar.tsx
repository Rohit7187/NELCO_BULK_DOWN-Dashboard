import React from 'react';
import { 
  Shield, 
  LayoutDashboard, 
  FileText, 
  History, 
  Settings, 
  Plus, 
  Activity 
} from 'lucide-react';
import { MainNavTab, AuthUser } from '../types';
import { IstClock } from './IstClock';

interface SidebarProps {
  activeTab: MainNavTab;
  setActiveTab: (tab: MainNavTab) => void;
  onOpenNewEntry: () => void;
  onOpenSupport?: () => void;
  onOpenLogin?: () => void;
  currentUser?: AuthUser | null;
  totalOpenIssues: number;
  totalBulkdowns?: number;
  width?: number;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenNewEntry,
  onOpenSupport,
  onOpenLogin,
  currentUser,
  totalOpenIssues,
  totalBulkdowns,
  width = 256,
  onCloseMobile
}) => {
  const isCompact = width < 160;

  const navItems: { id: MainNavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'OVERVIEW', label: 'OVERVIEW', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'REPORTS', label: 'REPORTS', icon: <FileText className="w-5 h-5" />, badge: totalBulkdowns ?? totalOpenIssues },
    { id: 'HISTORY', label: 'HISTORY', icon: <History className="w-5 h-5" /> },
    { id: 'SETTINGS', label: 'SETTINGS', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <aside 
      style={{ width: `${width}px` }}
      className="bg-[#0d1527] border-r border-[#1a263d] flex flex-col justify-between shrink-0 h-full text-slate-300 select-none transition-[width] duration-75 overflow-x-hidden overflow-y-auto relative"
    >
      <div>
        {/* Logo Section */}
        <div className={`p-4 border-b border-[#1a263d] flex items-center ${isCompact ? 'justify-center' : 'gap-3'}`}>
          <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.2)] shrink-0">
            <Shield className="w-5 h-5 fill-sky-500/20 stroke-sky-400" />
          </div>
          {!isCompact && (
            <div className="overflow-hidden whitespace-nowrap">
              <h1 className="font-bold text-white tracking-wider text-sm uppercase font-mono truncate">
                NELCO Ltd
              </h1>
              <p className="text-[9px] tracking-wider text-sky-400 font-semibold uppercase truncate">
                NOC - Operations Center
              </p>
            </div>
          )}
        </div>

        {/* Navigation Section */}
        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id.toLowerCase()}`}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                title={isCompact ? item.label : undefined}
                className={`w-full flex items-center ${isCompact ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-150 ${
                  isActive
                    ? 'bg-[#182642] text-sky-400 border-l-4 border-sky-400 shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#131d33]'
                }`}
              >
                <div className={`flex items-center ${isCompact ? 'justify-center' : 'gap-3'}`}>
                  <span className={isActive ? 'text-sky-400' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </div>
                {!isCompact && item.badge && item.badge > 0 ? (
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full border border-amber-500/30 font-bold font-mono">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Action & System Status Section */}
      <div className="p-3 space-y-3 border-t border-[#1a263d]">
        {/* User Level Indicator */}
        {currentUser && (
          <button
            onClick={onOpenLogin}
            title={isCompact ? currentUser.name : undefined}
            className={`w-full p-2 rounded-lg bg-[#111c33] border border-[#223252] hover:border-sky-500/50 flex items-center ${isCompact ? 'justify-center' : 'justify-between'} transition-all text-left cursor-pointer group`}
          >
            <div className={`flex items-center ${isCompact ? 'justify-center' : 'gap-2.5'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs font-mono shrink-0 ${currentUser.avatarColor}`}>
                {currentUser.initials}
              </div>
              {!isCompact && (
                <div className="overflow-hidden">
                  <span className="text-xs font-semibold text-slate-200 block truncate max-w-[100px]">
                    {currentUser.name}
                  </span>
                  <span className={`text-[9px] font-mono font-bold block uppercase ${
                    currentUser.role === 'ADMIN' ? 'text-sky-400' : 'text-emerald-400'
                  }`}>
                    {currentUser.role} LEVEL
                  </span>
                </div>
              )}
            </div>
            {!isCompact && (
              <span className="text-[10px] text-slate-500 group-hover:text-slate-300 font-mono underline">
                Switch
              </span>
            )}
          </button>
        )}

        {/* + ADD ENTRY Cyan Primary Button */}
        <button
          id="btn-sidebar-add-entry"
          onClick={() => {
            onOpenNewEntry();
            if (onCloseMobile) onCloseMobile();
          }}
          title={isCompact ? "Add Entry" : undefined}
          className={`w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(56,189,248,0.3)] transition-all active:scale-[0.98] cursor-pointer`}
        >
          <Plus className="w-4 h-4 stroke-[3] shrink-0" />
          {!isCompact && <span className="truncate">ADD ENTRY</span>}
        </button>

        {/* System Status & Time */}
        <div className="space-y-1 pt-1">
          <div className={`flex items-center ${isCompact ? 'justify-center' : 'justify-between'} px-2.5 py-1.5 text-xs font-semibold text-slate-400`}>
            <div className={`flex items-center ${isCompact ? 'justify-center' : 'gap-3'}`}>
              <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
              {!isCompact && <span className="truncate">SYSTEM STATUS</span>}
            </div>
            {!isCompact && (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-75"></span>
                <span className="text-[10px] font-mono text-emerald-400">ONLINE</span>
              </div>
            )}
          </div>

          {/* India - New Delhi IST Time Display below System Status */}
          <div className="pt-2 border-t border-[#18263f]">
            <IstClock variant={isCompact ? 'compact' : 'sidebar'} className="w-full" />
          </div>
        </div>
      </div>
    </aside>
  );
};
