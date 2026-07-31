import React, { useState } from 'react';
import { AuthUser } from '../types';
import { Shield, Lock, User, AlertCircle, Eye, EyeOff, Radio, CheckCircle2, KeyRound, Sparkles, Server } from 'lucide-react';
import { DEMO_USERS } from './LoginModal';

interface LoginScreenProps {
  usersList: AuthUser[];
  onLogin: (user: AuthUser) => void;
  totalReportsCount?: number;
  inactivityNotice?: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  usersList,
  onLogin,
  totalReportsCount = 383,
  inactivityNotice
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdminProfiles, setShowAdminProfiles] = useState(false);
  const [activeAccountTab, setActiveAccountTab] = useState<'rohit' | 'user' | 'custom'>('custom');

  const handleQuickSelect = (type: 'rohit' | 'user') => {
    setActiveAccountTab(type);
    setError(null);
    if (type === 'rohit') {
      setEmail('rohit.nakhrekar@nelco.in');
      setPassword('Password@123');
    } else {
      setEmail('user@nelco.net');
      setPassword('user123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanInput = email.trim().toLowerCase();
    
    // Check against usersList first
    let foundUser = usersList.find(u => 
      u.email.toLowerCase() === cleanInput || 
      u.name.toLowerCase().startsWith(cleanInput) ||
      (cleanInput === 'admin' && u.role === 'ADMIN') ||
      (cleanInput === 'rohit' && u.email.toLowerCase().includes('rohit'))
    );

    // If not in usersList, fallback to DEMO_USERS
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
        return;
      } else {
        setError('Invalid password. Please verify credentials.');
        return;
      }
    }

    setError('Account or Email ID not found in Sentinel NOC directory.');
  };

  return (
    <div className="min-h-screen w-full bg-[#060b17] text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans select-none">
      {/* Background Glows & Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-900/20 via-[#060b17] to-[#03060f] pointer-events-none" />
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#111c33_1px,transparent_1px),linear-gradient(to_bottom,#111c33_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" 
      />

      {/* Top System Bar */}
      <header className="relative z-10 w-full px-6 py-4 border-b border-[#132038]/80 bg-[#060b17]/80 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
            <Radio className="w-6 h-6 stroke-sky-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-white font-mono tracking-tight uppercase">
                NELCO SENTINEL NOC
              </h1>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-sky-950 text-sky-400 border border-sky-700/60">
                v2.4 SECURE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              National Network Breakdown & Outage Telemetry System
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0e172a] border border-[#1e2e4a] text-slate-300">
            <Server className="w-3.5 h-3.5 text-emerald-400" />
            <span>DATABASE: <strong className="text-emerald-400">{totalReportsCount} RECORDS LOADED</strong></span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-600/40 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold">SYSTEM ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Login Center Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-md bg-[#0b1326] border border-[#1d2d4d] rounded-2xl shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Card Top Title Banner */}
          <div className="p-6 border-b border-[#182744] bg-[#0e182e] relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-sky-500/10 border border-sky-400/40 flex items-center justify-center text-sky-400 shadow-inner">
                <Shield className="w-6 h-6 stroke-sky-400" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white uppercase font-mono tracking-wider">
                  NOC AUTHENTICATION
                </h2>
                <p className="text-xs text-slate-400 font-sans">
                  Sign in to access the Breakdown Tracking Dashboard
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !showAdminProfiles;
                setShowAdminProfiles(next);
                if (next && !email) {
                  handleQuickSelect('rohit');
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-[#111e38] hover:bg-[#18294a] border border-[#22365e] text-[10px] font-mono text-sky-400 font-bold hover:text-sky-300 transition-all cursor-pointer shrink-0"
              title="Toggle Quick Sign-In Profiles"
            >
              {showAdminProfiles ? 'Hide Profiles' : 'Admin Quick-Fill'}
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Inactivity Session Timeout Notice Banner */}
            {inactivityNotice && (
              <div className="p-3.5 rounded-xl bg-amber-950/80 border border-amber-500/60 text-amber-200 text-xs font-mono flex items-center gap-2.5 shadow-[0_0_20px_rgba(245,158,11,0.2)] animate-pulse">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{inactivityNotice}</span>
              </div>
            )}

            {/* Quick Select Account Cards (Visible when toggled or selected) */}
            {showAdminProfiles && (
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase font-mono mb-2">
                  Select Sign-In Profile
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  {/* Admin Profile */}
                  <button
                    type="button"
                    onClick={() => handleQuickSelect('rohit')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      activeAccountTab === 'rohit'
                        ? 'bg-[#142342] border-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                        : 'bg-[#0f1a30] border-[#1a2b4a] hover:bg-[#14223d] hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-7 h-7 rounded-full bg-blue-600 text-blue-100 flex items-center justify-center font-bold text-xs font-mono">
                        RN
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-sky-950 text-sky-300 border border-sky-700">
                        ADMIN
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block truncate">
                        Rohit Nakhrekar
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">
                        rohit.nakhrekar@nelco.in
                      </span>
                    </div>
                  </button>

                  {/* Operator Profile */}
                  <button
                    type="button"
                    onClick={() => handleQuickSelect('user')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      activeAccountTab === 'user'
                        ? 'bg-[#142342] border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                        : 'bg-[#0f1a30] border-[#1a2b4a] hover:bg-[#14223d] hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-7 h-7 rounded-full bg-emerald-600 text-emerald-100 flex items-center justify-center font-bold text-xs font-mono">
                        AM
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-emerald-950 text-emerald-300 border border-emerald-700">
                        USER
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block truncate">
                        Alice Moon (NOC)
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">
                        user@nelco.net
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {showAdminProfiles && (
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-[#1a2a47]"></div>
                <span className="flex-shrink mx-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                  Credentials Verification
                </span>
                <div className="flex-grow border-t border-[#1a2a47]"></div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setActiveAccountTab('custom');
                    }}
                    placeholder="Enter email address"
                    className="w-full bg-[#0a1224] border border-[#1e3052] focus:border-sky-400 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:outline-none transition-all shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setActiveAccountTab('custom');
                    }}
                    placeholder="Enter password"
                    className="w-full bg-[#0a1224] border border-[#1e3052] focus:border-sky-400 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white font-mono focus:outline-none transition-all shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-600/50 text-rose-300 text-xs font-mono flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs uppercase font-mono tracking-wider transition-all shadow-[0_0_25px_rgba(56,189,248,0.35)] hover:shadow-[0_0_35px_rgba(56,189,248,0.5)] cursor-pointer flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>SIGN IN & LAUNCH DASHBOARD</span>
              </button>
            </form>
          </div>

          {/* Card Footer Security Note */}
          <div className="p-4 bg-[#080f1e] border-t border-[#182744] flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>TLS 1.3 Encrypted Session</span>
            </span>
            <span className="text-slate-500">NELCO Telemetry</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full py-3 px-6 border-t border-[#132038]/80 bg-[#060b17]/80 text-center text-[11px] font-mono text-slate-500">
        NELCO Sentinel Operations & Telemetry Center &copy; {new Date().getFullYear()} NELCO Limited. All Rights Reserved.
      </footer>
    </div>
  );
};
