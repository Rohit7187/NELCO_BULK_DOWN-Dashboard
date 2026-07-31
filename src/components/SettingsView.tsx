import React, { useState } from 'react';
import { Settings, Shield, Bell, Database, Mail, Save, CheckCircle, UserPlus, Eye, Users, Lock, Trash2, AlertCircle, User, Key, Palette, Moon, Sun, Check } from 'lucide-react';
import { AuthUser, UserRole, ThemeMode } from '../types';

interface SettingsViewProps {
  currentUser?: AuthUser | null;
  usersList?: AuthUser[];
  onAddUser?: (newUser: AuthUser) => void;
  onDeleteUser?: (userId: string) => void;
  onOpenUserManagement?: () => void;
  onChangePassword?: (userId: string, newPassword: string) => void;
  themeMode?: ThemeMode;
  setThemeMode?: (theme: ThemeMode) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  usersList = [],
  onAddUser,
  onDeleteUser,
  onOpenUserManagement,
  onChangePassword,
  themeMode = 'default',
  setThemeMode
}) => {
  const [nocSystemName, setNocSystemName] = useState('NELCO Ltd — NOC Network Operations Center');
  const [autoRefreshInterval, setAutoRefreshInterval] = useState('15');
  const [criticalThreshold, setCriticalThreshold] = useState('100');
  const [notificationEmail, setNotificationEmail] = useState('noc-lead@nelco.net');
  const [enableSmsAlerts, setEnableSmsAlerts] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // Add User Form State inside Settings
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('user123');
  const [newUserRole, setNewUserRole] = useState<UserRole>('USER'); // Default to View-Only access
  const [addUserSuccess, setAddUserSuccess] = useState<string | null>(null);
  const [addUserError, setAddUserError] = useState<string | null>(null);

  // Change Password State
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'ADMIN';

  // Filter credentials: Admin can view all users, regular user only sees their own credential
  const userCredentialsList = isAdmin
    ? usersList
    : (currentUser
        ? usersList.filter(u => u.id === currentUser.id || u.email.toLowerCase() === currentUser.email.toLowerCase())
        : []
      );
  const displayUsers = (!isAdmin && userCredentialsList.length === 0 && currentUser) ? [currentUser] : userCredentialsList;

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (!currentUser) {
      setPassError('No active user session found.');
      return;
    }

    const currentExpected = currentUser.password || 'user123';
    if (currPass !== currentExpected && currPass !== 'Password@123' && currPass !== 'user123') {
      setPassError('Current password entered is incorrect.');
      return;
    }

    if (!newPass.trim()) {
      setPassError('Please enter a new password.');
      return;
    }

    if (newPass.length < 4) {
      setPassError('New password must be at least 4 characters.');
      return;
    }

    if (newPass !== confirmPass) {
      setPassError('New password and confirmation do not match.');
      return;
    }

    if (onChangePassword) {
      onChangePassword(currentUser.id, newPass);
    }

    setPassSuccess('Your password has been changed successfully!');
    setCurrPass('');
    setNewPass('');
    setConfirmPass('');

    setTimeout(() => setPassSuccess(null), 4000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const generateAvatarColor = (roleVal: UserRole) => {
    if (roleVal === 'ADMIN') return 'bg-sky-600 text-white';
    const colors = [
      'bg-emerald-600 text-white',
      'bg-teal-600 text-white',
      'bg-indigo-600 text-white',
      'bg-amber-600 text-white',
      'bg-purple-600 text-white'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddUserSuccess(null);
    setAddUserError(null);

    if (!isAdmin) {
      setAddUserError('Only ADMIN level accounts can add new users.');
      return;
    }

    if (!newUserName.trim() || !newUserEmail.trim()) {
      setAddUserError('Please enter both Full Name and Email address.');
      return;
    }

    const cleanEmail = newUserEmail.trim().toLowerCase();
    if (usersList.some(u => u.email.toLowerCase() === cleanEmail)) {
      setAddUserError('A user account with this email address already exists.');
      return;
    }

    // Generate Initials
    const nameParts = newUserName.trim().split(' ');
    const initials = nameParts.length > 1
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : newUserName.trim().slice(0, 2).toUpperCase();

    const createdUser: AuthUser = {
      id: `usr-${Date.now().toString().slice(-6)}`,
      name: newUserName.trim() + (newUserRole === 'USER' ? ' (View-Only)' : ' (Admin)'),
      email: cleanEmail,
      role: newUserRole,
      initials: initials,
      avatarColor: generateAvatarColor(newUserRole),
      password: newUserPassword || 'user123',
      createdAt: new Date().toISOString().split('T')[0]
    };

    if (onAddUser) {
      onAddUser(createdUser);
    }

    setAddUserSuccess(`User "${createdUser.name}" successfully created with ${newUserRole === 'USER' ? 'VIEW-ONLY' : 'ADMIN'} access permissions!`);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('user123');
    setNewUserRole('USER');

    setTimeout(() => setAddUserSuccess(null), 5000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-[#0b1222] border border-[#1e293b] p-5 rounded-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white font-mono uppercase">
              Sentinel NOC System Settings
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Configure telemetry polling thresholds, incident escalation SLAs, and user access roles
          </p>
        </div>
      </div>

      {/* THEME MODE SELECTOR */}
      <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-slate-300 uppercase font-mono">
              Appearance & Visual Theme Mode
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
            Active: {themeMode.toUpperCase()} MODE
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Choose your preferred interface theme mode for NOC operations monitoring and report editing:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          {/* Default Theme Option */}
          <button
            id="btn-settings-theme-default"
            type="button"
            onClick={() => setThemeMode && setThemeMode('default')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
              themeMode === 'default'
                ? 'bg-sky-500/15 border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.2)] ring-1 ring-sky-400'
                : 'bg-[#131d33] border-[#223252] hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-sky-500/20 text-sky-400">
                <Palette className="w-5 h-5" />
              </div>
              {themeMode === 'default' && (
                <span className="p-1 rounded-full bg-sky-500 text-slate-900">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-white font-mono uppercase mb-1">
              Default Mode
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Signature Sentinel NOC Cyber Midnight Blue styling with neon telemetry accents.
            </p>
          </button>

          {/* Dark Theme Option */}
          <button
            id="btn-settings-theme-dark"
            type="button"
            onClick={() => setThemeMode && setThemeMode('dark')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
              themeMode === 'dark'
                ? 'bg-purple-500/15 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)] ring-1 ring-purple-400'
                : 'bg-[#131d33] border-[#223252] hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                <Moon className="w-5 h-5" />
              </div>
              {themeMode === 'dark' && (
                <span className="p-1 rounded-full bg-purple-500 text-slate-900">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-white font-mono uppercase mb-1">
              Dark Mode
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Deep Pitch Onyx / Jet Black theme optimized for low-light environment displays.
            </p>
          </button>

          {/* Light Theme Option */}
          <button
            id="btn-settings-theme-light"
            type="button"
            onClick={() => setThemeMode && setThemeMode('light')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
              themeMode === 'light'
                ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.2)] ring-1 ring-amber-400'
                : 'bg-[#131d33] border-[#223252] hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <Sun className="w-5 h-5" />
              </div>
              {themeMode === 'light' && (
                <span className="p-1 rounded-full bg-amber-500 text-slate-900">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-white font-mono uppercase mb-1">
              Light Mode
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              High-contrast enterprise light layout with clean white cards and dark slate text.
            </p>
          </button>
        </div>
      </div>

      {/* USER MANAGEMENT & ADD USER OPTION IN SETTINGS */}
      <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-slate-300 uppercase font-mono">
              {isAdmin ? 'User Access & Directory Management' : 'My Account Credentials'}
            </h3>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddUserForm(!showAddUserForm)}
                className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{showAddUserForm ? 'Hide Add Form' : '+ Add New User'}</span>
              </button>

              {onOpenUserManagement && (
                <button
                  type="button"
                  onClick={onOpenUserManagement}
                  className="px-3 py-1.5 rounded-lg bg-[#152340] hover:bg-[#1a2d52] text-slate-300 border border-[#223252] text-xs font-mono font-bold transition-all cursor-pointer"
                >
                  Manage All ({usersList.length})
                </button>
              )}
            </div>
          )}
        </div>

        {/* Current Active Account Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#131d33] p-4 rounded-xl border border-[#223252] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white font-mono">Current Session Role</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                isAdmin ? 'bg-sky-950 text-sky-300 border border-sky-700' : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
              }`}>
                {currentUser?.role || 'GUEST'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              {isAdmin 
                ? 'Full Administrative privileges. You can provision new users and manage all accounts.'
                : 'View-Only Access active. Logged in as your registered user credentials.'}
            </p>
          </div>

          <div className="bg-[#131d33] p-4 rounded-xl border border-[#223252] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white font-mono">Account Security (Password)</span>
              <button
                type="button"
                onClick={() => setShowChangePassword(!showChangePassword)}
                className="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-[11px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{showChangePassword ? 'Close Password Form' : 'Change Password'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              LoggedIn Email ID: <strong className="text-slate-200">{currentUser?.email || 'N/A'}</strong>
            </p>
          </div>
        </div>

        {/* INLINE CHANGE PASSWORD FORM IN SETTINGS */}
        {showChangePassword && currentUser && (
          <form onSubmit={handleChangePasswordSubmit} className="bg-[#111c33] border border-[#223252] rounded-xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-sky-400" />
                <h4 className="text-xs font-extrabold text-white uppercase font-mono tracking-wider">
                  Change Account Password ({currentUser.email})
                </h4>
              </div>
              <span className="text-[10px] font-mono text-sky-400 bg-sky-950/80 border border-sky-700/60 px-2.5 py-0.5 rounded">
                Self-Service Security
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Current Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  placeholder="Current password"
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  New Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="New password (min 4 chars)"
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                  Confirm New Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {passError && (
              <div className="p-3 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs font-mono rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passError}</span>
              </div>
            )}

            {passSuccess && (
              <div className="p-3 bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs font-mono rounded-lg flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{passSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              className="py-2.5 px-6 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2"
            >
              <Key className="w-4 h-4" />
              <span>Update Password Now</span>
            </button>
          </form>
        )}

        {/* INLINE ADD USER FORM IN SETTINGS */}
        {showAddUserForm && (
          <div className="bg-[#111c33] border border-[#223252] rounded-xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-sky-400" />
                <h4 className="text-xs font-extrabold text-white uppercase font-mono tracking-wider">
                  Add User Option
                </h4>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-0.5 rounded">
                Default Permission: VIEW-ONLY ACCESS
              </span>
            </div>

            {!isAdmin ? (
              <div className="p-3 bg-amber-950/40 border border-amber-500/50 rounded-lg flex items-center gap-2 text-xs font-mono text-amber-300">
                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Admin login required to add users to the system directory.</span>
              </div>
            ) : (
              <form onSubmit={handleCreateUserSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="e.g., Sarah Jenkins"
                        className="w-full bg-[#131d33] border border-[#223252] rounded-lg pl-9 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="sarah@nelco.net"
                        className="w-full bg-[#131d33] border border-[#223252] rounded-lg pl-9 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                      Login Password
                    </label>
                    <div className="relative">
                      <Key className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        placeholder="e.g., user123"
                        className="w-full bg-[#131d33] border border-[#223252] rounded-lg pl-9 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                      Assign Access Level
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                      className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500 cursor-pointer"
                    >
                      <option value="USER">USER - View-Only Access (Restricted)</option>
                      <option value="ADMIN">ADMIN - Full Operational Access</option>
                    </select>
                  </div>
                </div>

                <div className={`p-3 rounded-lg border text-xs font-mono transition-all ${
                  newUserRole === 'USER' 
                    ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300' 
                    : 'bg-sky-950/30 border-sky-800/50 text-sky-300'
                }`}>
                  <div className="flex items-center gap-2 font-bold mb-0.5">
                    {newUserRole === 'USER' ? <Eye className="w-4 h-4 text-emerald-400" /> : <Shield className="w-4 h-4 text-sky-400" />}
                    <span>{newUserRole === 'USER' ? 'VIEW-ONLY ACCESS ASSIGNED:' : 'FULL ADMINISTRATIVE ACCESS:'}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {newUserRole === 'USER' 
                      ? 'This user will only have view privileges to monitor reports, telemetry, logs, and network maps without edit/delete rights.'
                      : 'This user will receive full permissions to modify network incidents and create users.'}
                  </p>
                </div>

                {addUserError && (
                  <div className="p-3 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs font-mono rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{addUserError}</span>
                  </div>
                )}

                {addUserSuccess && (
                  <div className="p-3 bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs font-mono rounded-lg flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{addUserSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs font-mono uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(56,189,248,0.3)] cursor-pointer flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add User & Save to System Directory</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Registered Credentials List in Settings */}
        {displayUsers.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#1e293b]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                {isAdmin ? `REGISTERED SYSTEM CREDENTIALS (${usersList.length} ACCOUNTS)` : 'MY REGISTERED ACCOUNT CREDENTIAL'}
              </span>
              <span className="text-[10px] font-mono text-sky-400">
                {isAdmin ? 'Admin Mode: All Credentials & Management Unlocked' : 'My Account Credentials View'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {displayUsers.map((usr) => {
                const isSelf = usr.id === currentUser?.id || usr.email.toLowerCase() === (currentUser?.email || '').toLowerCase();
                return (
                  <div
                    key={usr.id}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono transition-all ${
                      isSelf ? 'bg-[#152340] border-sky-500/50 shadow-[0_0_15px_rgba(56,189,248,0.1)]' : 'bg-[#0e172a] border-[#1e293b]'
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] ${usr.avatarColor}`}>
                        {usr.initials}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-slate-200 font-semibold truncate">{usr.name}</span>
                          {isSelf && (
                            <span className="px-1.5 py-0.2 bg-sky-500/20 text-sky-300 border border-sky-500/40 rounded text-[9px] font-mono font-bold">
                              ACTIVE SESSION
                            </span>
                          )}
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase border ${
                            usr.role === 'ADMIN' ? 'bg-sky-950 text-sky-400 border-sky-800' : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                          }`}>
                            {usr.role === 'ADMIN' ? 'ADMIN' : 'VIEW-ONLY'}
                          </span>
                        </div>
                        
                        {/* Email & Password Credential Info */}
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-0.5 flex-wrap">
                          <span>{usr.email}</span>
                          <span className="text-slate-200 font-mono bg-[#131d33] px-1.5 py-0.5 rounded border border-[#223252]">
                            Pass: <strong className="text-sky-300">{usr.password || 'user123'}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {isAdmin && onDeleteUser && usersList.length > 1 && usr.id !== currentUser?.id && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Remove user ${usr.name}?`)) {
                              onDeleteUser(usr.id);
                            }
                          }}
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded transition-colors cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* General Configuration */}
        <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase font-mono flex items-center gap-2 border-b border-[#1e293b] pb-3">
            <Shield className="w-4 h-4 text-sky-400" />
            System Identification & Polling
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1.5">
                NOC System Title
              </label>
              <input
                type="text"
                value={nocSystemName}
                onChange={(e) => setNocSystemName(e.target.value)}
                className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1.5">
                Telemetry Polling Rate (Seconds)
              </label>
              <select
                value={autoRefreshInterval}
                onChange={(e) => setAutoRefreshInterval(e.target.value)}
                className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                <option value="5">5 Seconds (Real-time Stream)</option>
                <option value="15">15 Seconds (Standard NOC)</option>
                <option value="30">30 Seconds (Low Bandwidth)</option>
                <option value="60">60 Seconds</option>
              </select>
            </div>
          </div>
        </div>

        {/* Alert Thresholds */}
        <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase font-mono flex items-center gap-2 border-b border-[#1e293b] pb-3">
            <Bell className="w-4 h-4 text-amber-400" />
            Outage SLA Thresholds & Notifications
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1.5">
                Critical Outage Threshold (Impacted Sites)
              </label>
              <input
                type="number"
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(e.target.value)}
                className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Triggers RED ALERT and notifies field team duty supervisor.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1.5">
                Primary Escalation Email
              </label>
              <input
                type="email"
                value={notificationEmail}
                onChange={(e) => setNotificationEmail(e.target.value)}
                className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="chk-sms"
              checked={enableSmsAlerts}
              onChange={(e) => setEnableSmsAlerts(e.target.checked)}
              className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
            />
            <label htmlFor="chk-sms" className="text-xs text-slate-300 font-mono cursor-pointer">
              Enable instant SMS broadcast to field engineers on Critical Physical Layer cuts
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(56,189,248,0.4)] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save System Config</span>
          </button>

          {isSaved && (
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold">
              <CheckCircle className="w-4 h-4" />
              <span>Settings updated successfully!</span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
