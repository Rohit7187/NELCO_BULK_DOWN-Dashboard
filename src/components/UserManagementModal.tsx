import React, { useState } from 'react';
import { AuthUser, UserRole } from '../types';
import { UserPlus, Shield, User, Trash2, Key, CheckCircle, AlertCircle, X, Lock, Eye } from 'lucide-react';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  usersList: AuthUser[];
  onAddUser: (newUser: AuthUser) => void;
  onDeleteUser: (userId: string) => void;
  onSwitchUser: (user: AuthUser) => void;
  onChangePassword?: (userId: string, newPassword: string) => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  usersList,
  onAddUser,
  onDeleteUser,
  onSwitchUser,
  onChangePassword
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('user123');
  const [role, setRole] = useState<UserRole>('USER'); // Default to View-Only access
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin Credential Visibility & Inline Password Editing State
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editedPassword, setEditedPassword] = useState('');
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isAdmin = currentUser?.role === 'ADMIN';

  const modalUsers = isAdmin
    ? usersList
    : (currentUser
        ? usersList.filter(u => u.id === currentUser.id || u.email.toLowerCase() === currentUser.email.toLowerCase())
        : []
      );
  const modalUsersList = (!isAdmin && modalUsers.length === 0 && currentUser) ? [currentUser] : modalUsers;

  const togglePasswordVisibility = (userId: string) => {
    setShowPasswords(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handleSaveUserPassword = (userId: string, userName: string) => {
    if (!editedPassword.trim()) return;
    if (onChangePassword) {
      onChangePassword(userId, editedPassword.trim());
      setPasswordChangeSuccess(`Password for "${userName}" successfully updated!`);
      setTimeout(() => setPasswordChangeSuccess(null), 3000);
    }
    setEditingUserId(null);
    setEditedPassword('');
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

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!isAdmin) {
      setErrorMsg('Only ADMIN level credentials can provision new user accounts.');
      return;
    }

    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please provide both Full Name and Email Address.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (usersList.some(u => u.email.toLowerCase() === cleanEmail)) {
      setErrorMsg('A user with this email address already exists in the system.');
      return;
    }

    // Generate Initials
    const nameParts = name.trim().split(' ');
    const initials = nameParts.length > 1
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : name.trim().slice(0, 2).toUpperCase();

    const newUser: AuthUser = {
      id: `usr-${Date.now().toString().slice(-6)}`,
      name: name.trim() + (role === 'USER' ? ' (View-Only)' : ' (Admin)'),
      email: cleanEmail,
      role: role,
      initials: initials,
      avatarColor: generateAvatarColor(role),
      password: password || 'user123',
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddUser(newUser);

    setSuccessMsg(`User "${newUser.name}" successfully created with ${role === 'USER' ? 'VIEW-ONLY' : 'ADMIN'} access permissions!`);
    setName('');
    setEmail('');
    setPassword('user123');
    setRole('USER');

    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-[#0e172a] border border-[#223252] rounded-2xl w-full max-w-2xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#1e293b] flex items-center justify-between bg-[#111c33]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <UserPlus className="w-6 h-6 stroke-sky-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase font-mono tracking-wider">
                USER ACCESS & PERMISSIONS MANAGEMENT
              </h2>
              <p className="text-xs text-slate-400">
                Provision new operators and configure view-only or administrative access
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Admin Guard Alert if logged in as Non-Admin */}
          {!isAdmin && (
            <div className="bg-amber-950/40 border border-amber-500/50 p-4 rounded-xl flex items-start gap-3 text-amber-300 text-xs font-mono">
              <Lock className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="block text-amber-200 font-bold uppercase mb-0.5">ADMIN LEVEL REQUIRED TO ADD USERS</strong>
                You are currently signed in as <span className="underline">{currentUser?.name || 'User'}</span> ({currentUser?.role || 'USER'} Level - View-Only). Switch to an Admin account to provision or manage system users.
              </div>
            </div>
          )}

          {/* Add User Form Section */}
          {isAdmin && (
            <form onSubmit={handleCreateUser} className="bg-[#111c33] border border-[#223252] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#1e293b] pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-sky-400" />
                  <h3 className="text-xs font-extrabold text-white uppercase font-mono tracking-wider">
                    Add New System User
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-700/60 px-2 py-0.5 rounded">
                  Default: View-Only Access
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Alex Rivera"
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@nelco.net"
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="e.g., user123"
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase font-mono mb-1">
                    Access Permission Level
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-[#131d33] border border-[#223252] rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="USER">USER - View-Only Access (Restricted)</option>
                    <option value="ADMIN">ADMIN - Full Operational Access</option>
                  </select>
                </div>
              </div>

              {/* Permission description card */}
              <div className={`p-3 rounded-lg border text-xs font-mono transition-all ${
                role === 'USER' 
                  ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300' 
                  : 'bg-sky-950/30 border-sky-800/50 text-sky-300'
              }`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                  {role === 'USER' ? <Eye className="w-4 h-4 text-emerald-400" /> : <Shield className="w-4 h-4 text-sky-400" />}
                  <span>{role === 'USER' ? 'VIEW-ONLY ACCESS PERMISSIONS:' : 'FULL ADMINISTRATIVE ACCESS:'}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {role === 'USER' 
                    ? 'User can inspect all telemetry, daily reports, interactive maps, incident logs, and history. Cannot edit, create, delete reports, or alter system settings.'
                    : 'User receives full system permissions to create, edit, delete reports, import/export data, and provision system accounts.'}
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs font-mono rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs font-mono rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs font-mono uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(56,189,248,0.3)] cursor-pointer flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create User & Assign Access Level</span>
              </button>
            </form>
          )}

          {/* Action notification banners */}
          {passwordChangeSuccess && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-mono rounded-xl flex items-center gap-2 animate-fadeIn">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{passwordChangeSuccess}</span>
            </div>
          )}

          {actionSuccessMsg && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-mono rounded-xl flex items-center gap-2 animate-fadeIn">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
          )}

          {/* Registered Users List Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-300 uppercase font-mono tracking-wider flex items-center gap-2">
                <Shield className="w-4 h-4 text-sky-400" />
                {isAdmin ? `System Directory (${usersList.length} Accounts)` : 'My Registered Account Credential'}
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                {isAdmin ? 'Admin View: Full Credentials & Password Management' : 'My Account Credentials View'}
              </span>
            </div>

            <div className="space-y-2">
              {modalUsersList.map((usr) => {
                const isCurrent = currentUser?.id === usr.id;
                const isPasswordVisible = showPasswords[usr.id] || false;
                const isEditingThisUserPassword = editingUserId === usr.id;

                return (
                  <div
                    key={usr.id}
                    className={`p-3.5 rounded-xl border flex flex-col gap-3 transition-all ${
                      isCurrent
                        ? 'bg-[#152340] border-sky-500/70 shadow-[0_0_15px_rgba(56,189,248,0.15)]'
                        : 'bg-[#111c33] border-[#223252] hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs font-mono ${usr.avatarColor}`}>
                          {usr.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-white">{usr.name}</span>
                            {isCurrent && (
                              <span className="px-2 py-0.2 bg-sky-500/20 text-sky-300 border border-sky-500/40 rounded text-[9px] font-mono font-bold">
                                ACTIVE SESSION
                              </span>
                            )}
                            <span className={`px-2 py-0.2 rounded text-[9px] font-mono font-bold uppercase border ${
                              usr.role === 'ADMIN'
                                ? 'bg-sky-950 text-sky-300 border-sky-700'
                                : 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            }`}>
                              {usr.role === 'ADMIN' ? 'ADMIN (Full Access)' : 'USER (View-Only)'}
                            </span>
                          </div>

                          {/* Credentials Row */}
                          <div className="flex items-center gap-3 text-[11px] font-mono mt-1 flex-wrap">
                            <span className="text-slate-300 font-semibold">{usr.email}</span>
                            
                            {/* Password display - Admin only sees exact passwords or toggle */}
                            <div className="flex items-center gap-1.5 bg-[#0b1222] border border-[#1e2d4a] px-2 py-0.5 rounded text-[10px]">
                              <Key className="w-3 h-3 text-sky-400" />
                              <span className="text-slate-400">Pass:</span>
                              <span className="font-bold text-slate-200">
                                {isAdmin 
                                  ? (isPasswordVisible ? (usr.password || 'user123') : '••••••••') 
                                  : '••••••••'}
                              </span>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => togglePasswordVisibility(usr.id)}
                                  className="text-slate-400 hover:text-sky-300 transition-colors ml-1"
                                  title={isPasswordVisible ? "Hide Password" : "Show Password"}
                                >
                                  <Eye className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Admin Change Password Button */}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingThisUserPassword) {
                                setEditingUserId(null);
                              } else {
                                setEditingUserId(usr.id);
                                setEditedPassword(usr.password || 'user123');
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#182848] hover:bg-sky-950 text-sky-300 border border-[#273d68] hover:border-sky-500 text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1"
                            title="Admin Change Password"
                          >
                            <Key className="w-3 h-3 text-sky-400" />
                            <span>{isEditingThisUserPassword ? 'Cancel' : 'Change Password'}</span>
                          </button>
                        )}

                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => {
                              onSwitchUser(usr);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#182848] hover:bg-sky-600 text-sky-200 hover:text-white border border-[#273d68] hover:border-sky-400 text-xs font-mono font-bold transition-all cursor-pointer"
                          >
                            Switch Access
                          </button>
                        )}

                        {isAdmin && !isCurrent && usersList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeletingUserId(deletingUserId === usr.id ? null : usr.id);
                            }}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              deletingUserId === usr.id
                                ? 'bg-rose-600 text-white'
                                : 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/50'
                            }`}
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline Delete Confirmation Prompt for Admin */}
                    {isAdmin && deletingUserId === usr.id && (
                      <div className="pt-2 border-t border-rose-900/60 bg-rose-950/40 p-2.5 rounded-lg flex items-center justify-between gap-3 animate-fadeIn">
                        <div className="flex items-center gap-2 text-xs font-mono text-rose-300">
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          <span>Delete account for <strong>{usr.name}</strong>?</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteUser(usr.id);
                              setDeletingUserId(null);
                              setActionSuccessMsg(`User account "${usr.name}" was successfully deleted.`);
                              setTimeout(() => setActionSuccessMsg(null), 4000);
                            }}
                            className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs font-mono uppercase cursor-pointer shadow-sm"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingUserId(null)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs font-mono uppercase cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Change Password Form for Admin */}
                    {isAdmin && isEditingThisUserPassword && (
                      <div className="pt-2 border-t border-[#1e2d4a] flex items-center gap-2 animate-fadeIn bg-[#0a1220] p-2.5 rounded-lg">
                        <span className="text-[11px] font-mono font-bold text-sky-400 shrink-0">New Password:</span>
                        <input
                          type="text"
                          value={editedPassword}
                          onChange={(e) => setEditedPassword(e.target.value)}
                          placeholder="Enter new password"
                          className="flex-1 bg-[#131f36] border border-[#233558] rounded px-2.5 py-1 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveUserPassword(usr.id, usr.name)}
                          className="px-3 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs font-mono uppercase cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
