import React, { useState } from 'react';
import { AuthUser, UserRole } from '../types';
import { Shield, Lock, User, Key, CheckCircle, AlertCircle, X, Sparkles, UserPlus, Eye } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  usersList: AuthUser[];
  onLogin: (user: AuthUser) => void;
  onLogout: () => void;
  onOpenUserManagement: () => void;
  onOpenChangePassword?: () => void;
}

export const DEMO_USERS: Record<string, { user: AuthUser; pass: string }> = {
  'rohit.nakhrekar@nelco.in': {
    pass: 'Password@123',
    user: {
      id: 'usr-admin',
      name: 'Rohit Nakhrekar (Admin Lead)',
      email: 'rohit.nakhrekar@nelco.in',
      role: 'ADMIN',
      initials: 'RN',
      avatarColor: 'bg-blue-600 text-blue-100',
      password: 'Password@123'
    }
  },
  'rohit': {
    pass: 'Password@123',
    user: {
      id: 'usr-admin',
      name: 'Rohit Nakhrekar (Admin Lead)',
      email: 'rohit.nakhrekar@nelco.in',
      role: 'ADMIN',
      initials: 'RN',
      avatarColor: 'bg-blue-600 text-blue-100',
      password: 'Password@123'
    }
  },
  'user@nelco.net': {
    pass: 'user123',
    user: {
      id: 'usr-operator',
      name: 'Alice Moon (NOC Operator)',
      email: 'user@nelco.net',
      role: 'USER',
      initials: 'AM',
      avatarColor: 'bg-emerald-600 text-emerald-100',
      password: 'user123'
    }
  }
};

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  usersList,
  onLogin,
  onLogout,
  onOpenUserManagement,
  onOpenChangePassword
}) => {
  const [email, setEmail] = useState('user@nelco.net');
  const [password, setPassword] = useState('user123');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickLogin = (userItem: AuthUser) => {
    setEmail(userItem.email);
    setPassword(userItem.password || 'user123');
    setError(null);
    onLogin(userItem);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanInput = email.trim().toLowerCase();
    
    // Check against dynamically added or system users list
    let foundUser = usersList.find(u => 
      u.email.toLowerCase() === cleanInput || 
      u.name.toLowerCase().startsWith(cleanInput) ||
      (cleanInput === 'admin' && u.role === 'ADMIN') ||
      (cleanInput === 'rohit' && u.email.toLowerCase().includes('rohit'))
    );

    if (!foundUser) {
      const demoKey = Object.keys(DEMO_USERS).find(k => 
        k.toLowerCase() === cleanInput || 
        (cleanInput === 'admin' && k.includes('rohit')) ||
        (cleanInput === 'rohit' && k.includes('rohit'))
      );
      if (demoKey) {
        foundUser = DEMO_USERS[demoKey].user;
      }
    }

    if (foundUser) {
      const isAdminRole = foundUser.role === 'ADMIN' || foundUser.email.toLowerCase().includes('rohit');
      const isPasswordValid = 
        !foundUser.password || 
        foundUser.password === password ||
        (isAdminRole && (password === 'admin123' || password === 'Password@123' || password === 'admin')) ||
        (!isAdminRole && (password === 'user123' || password === 'user' || password === '123456'));

      if (isPasswordValid) {
        onLogin(foundUser);
        onClose();
        return;
      } else {
        setError('Invalid password provided for this account.');
        return;
      }
    }

    // Reject unknown accounts with clear error
    setError('Account or Email ID not found. Please check credentials or contact an Admin.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-[#0e172a] border border-[#223252] rounded-2xl w-full max-w-md shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-[#1e293b] flex items-center justify-between bg-[#111c33]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Shield className="w-6 h-6 stroke-sky-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase font-mono tracking-wider">
                SYSTEM AUTHENTICATION
              </h2>
              <p className="text-xs text-slate-400">
                User & Admin level Email ID / Password entry
              </p>
            </div>
          </div>
          {currentUser && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close Portal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Current Logged In Info & Change Password CTA */}
        {currentUser && (
          <div className="p-4 bg-[#131d33] border-b border-[#1e293b] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs font-mono ${currentUser.avatarColor}`}>
                  {currentUser.initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{currentUser.name}</span>
                    <span className={`px-2 py-0.2 rounded text-[9px] font-mono font-bold uppercase ${
                      currentUser.role === 'ADMIN' ? 'bg-sky-950 text-sky-300 border border-sky-700' : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                    }`}>
                      {currentUser.role === 'ADMIN' ? 'ADMIN' : 'USER (VIEW-ONLY)'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 block font-mono">Email ID: {currentUser.email}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onLogout();
                }}
                className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-mono font-bold rounded-lg transition-colors cursor-pointer shrink-0"
              >
                Log Out
              </button>
            </div>

            {/* Change Password option for signed in user */}
            <div className="pt-2 border-t border-[#1e293b] flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">
                Security Options:
              </span>
              <button
                type="button"
                onClick={() => {
                  if (onOpenChangePassword) {
                    onClose();
                    onOpenChangePassword();
                  }
                }}
                className="px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-xs font-mono font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Change Password</span>
              </button>
            </div>
          </div>
        )}

        {/* Quick User Switcher / Add User CTA */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase font-mono block">
              Registered Accounts Switcher
            </span>
            <button
              onClick={() => {
                onClose();
                onOpenUserManagement();
              }}
              className="text-[11px] text-sky-400 hover:text-sky-300 font-mono font-bold flex items-center gap-1 cursor-pointer hover:underline"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Add User (Admin)</span>
            </button>
          </div>

          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {usersList.map((usr) => {
              const isSelected = currentUser?.id === usr.id;
              return (
                <button
                  key={usr.id}
                  type="button"
                  onClick={() => handleQuickLogin(usr)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#152340] border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                      : 'bg-[#111c33] border-[#223252] hover:border-slate-500 hover:bg-[#152340]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] font-mono ${usr.avatarColor}`}>
                      {usr.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white leading-none">{usr.name}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[8px] font-mono font-bold uppercase ${
                          usr.role === 'ADMIN' ? 'bg-sky-950 text-sky-300 border border-sky-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}>
                          {usr.role === 'ADMIN' ? 'ADMIN' : 'VIEW-ONLY'}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{usr.email}</span>
                    </div>
                  </div>
                  {usr.role === 'USER' ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <Shield className="w-3.5 h-3.5 text-sky-400" />}
                </button>
              );
            })}
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#1e293b]"></div>
            <span className="flex-shrink mx-3 text-[10px] font-mono text-slate-500 uppercase">User Email ID & Password Login</span>
            <div className="flex-grow border-t border-[#1e293b]"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1">
                Email ID
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. user@nelco.net or rohit.nakhrekar@nelco.in"
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg pl-9 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter account password"
                  className="w-full bg-[#131d33] border border-[#223252] rounded-lg pl-9 pr-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-400 font-mono flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs uppercase font-mono tracking-wider transition-colors shadow-[0_0_15px_rgba(56,189,248,0.3)] cursor-pointer"
            >
              Sign In to System
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
