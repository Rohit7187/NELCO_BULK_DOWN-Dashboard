import React, { useState } from 'react';
import { 
  Bell, 
  HelpCircle, 
  Settings, 
  User, 
  Activity, 
  Radio, 
  FileSpreadsheet, 
  MapPin, 
  Clock,
  PanelLeft,
  Menu,
  Sun,
  Moon,
  Palette,
  Check
} from 'lucide-react';
import { SubNavTab, AuthUser, ThemeMode } from '../types';

interface HeaderProps {
  activeSubTab: SubNavTab;
  setActiveSubTab: (tab: SubNavTab) => void;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onOpenLogin: () => void;
  currentUser: AuthUser | null;
  unreadCount?: number;
  onToggleSidebar?: () => void;
  sidebarWidth?: number;
  themeMode?: ThemeMode;
  setThemeMode?: (theme: ThemeMode) => void;
  inactivitySeconds?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeSubTab,
  setActiveSubTab,
  onOpenNotifications,
  onOpenSettings,
  onOpenLogin,
  currentUser,
  unreadCount = 4,
  onToggleSidebar,
  sidebarWidth = 256,
  themeMode = 'dark',
  setThemeMode,
  inactivitySeconds
}) => {
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const subNavItems: { id: SubNavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'sentinel-noc', label: 'Sentinel NOC', icon: <Radio className="w-4 h-4 text-sky-400" /> },
    { id: 'daily-reports', label: 'Daily Reports', icon: <FileSpreadsheet className="w-4 h-4 text-slate-400" /> },
    { id: 'network-map', label: 'Network Map', icon: <MapPin className="w-4 h-4 text-slate-400" /> },
    { id: 'incident-log', label: 'Incident Log', icon: <Clock className="w-4 h-4 text-slate-400" /> },
  ];

  return (
    <header className="sticky top-0 z-30 shrink-0 bg-[#0b1222] border-b border-[#1a263d] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 select-none backdrop-blur-md shadow-lg">
      {/* Sub Navigation Bar Tabs & Sidebar Toggle Button */}
      <div className="flex items-center gap-3 overflow-x-auto py-1 max-w-full">
        {onToggleSidebar && (
          <button
            id="btn-toggle-sidebar"
            type="button"
            onClick={onToggleSidebar}
            className="p-2 rounded-lg bg-[#131d33] border border-[#223252] text-sky-400 hover:text-white hover:bg-sky-500/20 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
            title="Toggle Sidebar"
          >
            <PanelLeft className="w-4 h-4" />
            <span className="text-[10px] font-mono font-bold uppercase hidden sm:inline">
              {sidebarWidth === 0 ? 'Expand' : 'Collapse'}
            </span>
          </button>
        )}

        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto">
          {subNavItems.map((item) => {
            const isActive = activeSubTab === item.id;
            return (
              <button
                key={item.id}
                id={`subnav-${item.id}`}
                onClick={() => setActiveSubTab(item.id)}
                className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider transition-all duration-150 whitespace-nowrap relative py-1 ${
                  isActive
                    ? 'text-white border-b-2 border-sky-400 pb-1 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Tools: Actions & Account */}
      <div className="flex items-center gap-3">
        {/* Action Icons */}
        <div className="flex items-center gap-1.5">
          {/* Notifications Bell */}
          <button
            id="btn-header-notifications"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#131d33] transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 min-w-[18px] h-4 text-[10px] font-bold rounded-full bg-rose-600 text-white flex items-center justify-center animate-pulse shadow-sm font-mono">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Help Icon */}
          <button
            id="btn-header-help"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#131d33] transition-colors"
            title="NOC Help & Documentation"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Theme Mode Selector Dropdown */}
          <div className="relative">
            <button
              id="btn-header-theme"
              type="button"
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#131d33] transition-colors flex items-center gap-1.5 cursor-pointer"
              title={`Current Theme: ${themeMode.toUpperCase()} Mode — Click to switch`}
            >
              {themeMode === 'default' && <Palette className="w-4 h-4 text-sky-400" />}
              {themeMode === 'dark' && <Moon className="w-4 h-4 text-purple-400" />}
              {themeMode === 'light' && <Sun className="w-4 h-4 text-amber-400" />}
              <span className="text-[10px] font-mono font-bold uppercase hidden xl:inline text-slate-300">
                {themeMode}
              </span>
            </button>

            {isThemeMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsThemeMenuOpen(false)} 
                />
                <div className="absolute right-0 mt-2 w-48 bg-[#0b1222] border border-[#223252] rounded-xl shadow-2xl p-1.5 z-50 text-xs font-mono">
                  <div className="px-2.5 py-1.5 text-[10px] uppercase font-bold text-slate-400 border-b border-[#1a263d] mb-1">
                    Select Theme Mode
                  </div>
                  
                  {/* Default Theme */}
                  <button
                    id="btn-theme-default"
                    type="button"
                    onClick={() => {
                      if (setThemeMode) setThemeMode('default');
                      setIsThemeMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition-colors text-left cursor-pointer ${
                      themeMode === 'default' 
                        ? 'bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30' 
                        : 'text-slate-300 hover:bg-[#131d33] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-sky-400" />
                      <span>Default (NOC)</span>
                    </div>
                    {themeMode === 'default' && <Check className="w-3.5 h-3.5 text-sky-400" />}
                  </button>

                  {/* Dark Theme */}
                  <button
                    id="btn-theme-dark"
                    type="button"
                    onClick={() => {
                      if (setThemeMode) setThemeMode('dark');
                      setIsThemeMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition-colors text-left cursor-pointer ${
                      themeMode === 'dark' 
                        ? 'bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30' 
                        : 'text-slate-300 hover:bg-[#131d33] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Moon className="w-4 h-4 text-purple-400" />
                      <span>Dark (Onyx)</span>
                    </div>
                    {themeMode === 'dark' && <Check className="w-3.5 h-3.5 text-purple-400" />}
                  </button>

                  {/* Light Theme */}
                  <button
                    id="btn-theme-light"
                    type="button"
                    onClick={() => {
                      if (setThemeMode) setThemeMode('light');
                      setIsThemeMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition-colors text-left cursor-pointer ${
                      themeMode === 'light' 
                        ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30' 
                        : 'text-slate-300 hover:bg-[#131d33] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sun className="w-4 h-4 text-amber-400" />
                      <span>Light Mode</span>
                    </div>
                    {themeMode === 'light' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* 3 min Inactivity Auto-Lock Indicator */}
          {inactivitySeconds !== undefined && (() => {
            const mins = Math.floor(inactivitySeconds / 60);
            const secs = inactivitySeconds % 60;
            const timeStr = mins > 0 ? `${mins}m ${secs < 10 ? '0' : ''}${secs}s` : `${secs}s`;
            return (
              <div 
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all ${
                  inactivitySeconds <= 20
                    ? 'bg-rose-950/80 border-rose-500/80 text-rose-300 animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                    : 'bg-[#0e182b] border-[#1f3050] text-sky-300'
                }`}
                title="Auto-lock triggers after 3 minutes of inactivity. Move mouse or press keys to reset."
              >
                <Clock className={`w-3.5 h-3.5 ${inactivitySeconds <= 20 ? 'text-rose-400' : 'text-sky-400'}`} />
                <span>AUTO-LOCK: {timeStr}</span>
              </div>
            );
          })()}

          {/* Settings Icon */}
          <button
            id="btn-header-settings"
            onClick={onOpenSettings}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#131d33] transition-colors"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* User Profile Avatar / Credentials Switcher */}
          <div className="ml-2 flex items-center gap-2 pl-2 border-l border-[#1a263d]">
            <button
              id="btn-header-auth"
              onClick={onOpenLogin}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[#131d33] border border-transparent hover:border-[#223252] transition-all cursor-pointer group"
              title="Click to change account or login level"
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs font-mono shadow-sm ${currentUser ? currentUser.avatarColor : 'bg-slate-700 text-slate-300'}`}>
                {currentUser ? currentUser.initials : '?'}
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-200 group-hover:text-white leading-none">
                  {currentUser ? currentUser.name.split(' ')[0] : 'Guest'}
                </span>
                <span className={`text-[9px] font-mono font-bold leading-tight mt-0.5 uppercase ${
                  currentUser?.role === 'ADMIN' ? 'text-sky-400' : 'text-emerald-400'
                }`}>
                  {currentUser ? `${currentUser.role} ACCESS` : 'LOGIN REQUIRED'}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
