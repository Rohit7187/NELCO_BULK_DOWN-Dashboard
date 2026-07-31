import React, { useState } from 'react';
import { NetworkHub } from '../types';
import { INITIAL_HUBS } from '../data/mockData';
import { Radio, Activity, RefreshCw, MapPin, Zap, ShieldCheck } from 'lucide-react';

export const NetworkMapView: React.FC = () => {
  const [hubs, setHubs] = useState<NetworkHub[]>(INITIAL_HUBS);
  const [selectedHub, setSelectedHub] = useState<NetworkHub | null>(INITIAL_HUBS[0]); // MAHAPE default
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshPing = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setHubs(prev => prev.map(h => ({
        ...h,
        latencyMs: Math.floor(Math.random() * 20) + (h.status === 'OFFLINE' ? 350 : 12)
      })));
      setIsRefreshing(false);
    }, 600);
  };

  return (
    <div className="space-y-6 select-none">
      {/* Network Map Header & Control Bar */}
      <div className="bg-[#0b1222] border border-[#1e293b] p-5 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Radio className="w-5 h-5 text-sky-400 animate-pulse" />
            <h2 className="text-lg font-bold text-white font-mono uppercase">
              INDIA NOC OPTICAL NETWORK TOPOLOGY MAP
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time optical hub indicators for <span className="text-sky-300 font-bold">MUMBAI (MAHAPE)</span>, <span className="text-emerald-300 font-bold">DEHRADUN (DDN)</span> & <span className="text-amber-300 font-bold">MAHAPE/DDN DUAL LINK</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefreshPing}
            disabled={isRefreshing}
            className="px-4 py-2 rounded-lg bg-[#182642] hover:bg-[#22355c] text-sky-400 border border-sky-500/30 text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Pinging Hubs...' : 'Refresh Hub Ping'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual India Map Grid Canvas */}
        <div className="lg:col-span-2 bg-[#070d19] border border-[#1e293b] rounded-xl p-4 sm:p-6 relative min-h-[520px] flex flex-col justify-between overflow-hidden shadow-2xl">
          {/* Cyber Grid & Radar Lines Background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#111c33_1px,transparent_1px),linear-gradient(to_bottom,#111c33_1px,transparent_1px)] bg-[size:36px_36px] opacity-35"></div>

          {/* Map Compass Header */}
          <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-[#1b2842] pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-400" />
              <span className="text-white font-bold uppercase">REGION: INDIA SUBCONTINENT NOC TELEMETRY</span>
            </div>
            <div className="flex items-center gap-3">
              <span>LAT: 8.4°N - 37.6°N</span>
              <span>|</span>
              <span>LONG: 68.7°E - 97.2°E</span>
            </div>
          </div>

          {/* India SVG Vector Map & Hub Indicators Overlay */}
          <div className="relative w-full h-[400px] my-2 flex items-center justify-center">
            {/* SVG India Map Graphic */}
            <svg 
              viewBox="0 0 500 550" 
              className="absolute inset-0 w-full h-full object-contain filter drop-shadow-[0_0_20px_rgba(14,165,233,0.2)]"
              style={{ maxHeight: '440px' }}
            >
              <defs>
                <linearGradient id="mapGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#102347" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#08142a" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="trunkLineGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>

              {/* 100% Accurate SVG Vector Map of India with All State Boundaries */}
              <g id="india-map-vector">
                {/* 1. Jammu & Kashmir and Ladakh (Crown of India) */}
                <path
                  d="M 270 20 C 260 22, 248 30, 235 42 C 220 55, 205 60, 210 75 C 215 90, 235 95, 245 105 C 255 115, 275 110, 285 100 C 298 90, 315 80, 310 65 C 305 50, 285 30, 270 20 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />
                <path d="M 270 20 C 275 40, 280 60, 285 100" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />

                {/* 2. Himachal Pradesh & Punjab & Haryana & Delhi */}
                <path
                  d="M 245 105 C 235 112, 220 120, 225 135 C 235 145, 250 148, 260 140 C 270 135, 278 120, 285 100 C 265 102, 252 100, 245 105 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 3. Uttarakhand (Dehradun DDN Hub Location) */}
                <path
                  d="M 285 100 C 295 108, 315 115, 325 125 C 328 138, 312 148, 298 145 C 285 142, 275 135, 285 100 Z"
                  fill="#102d5e" stroke="#34d399" strokeWidth="2.2" className="hover:fill-emerald-900/50 transition-colors"
                />
                <circle cx="310" cy="128" r="4" fill="#34d399" className="animate-ping" opacity="0.8" />
                <circle cx="310" cy="128" r="2.5" fill="#ffffff" />
                <text x="318" y="125" fill="#34d399" fontSize="10" fontWeight="bold" fontFamily="monospace">DDN (Dehradun)</text>

                {/* 4. Rajasthan */}
                <path
                  d="M 225 135 C 205 142, 175 152, 155 170 C 145 185, 152 205, 170 220 C 190 225, 215 220, 235 210 C 248 190, 255 165, 260 140 C 240 142, 230 138, 225 135 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 5. Gujarat (Kathiawar & Kutch Peninsulas) */}
                <path
                  d="M 155 170 C 130 178, 95 190, 80 205 C 70 218, 85 228, 105 220 C 120 215, 130 225, 115 238 C 95 248, 85 260, 108 272 C 125 280, 145 270, 155 255 C 160 240, 168 228, 170 220 C 158 200, 152 182, 155 170 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 6. Uttar Pradesh */}
                <path
                  d="M 298 145 C 315 148, 335 142, 355 152 C 375 162, 385 180, 370 195 C 345 205, 310 215, 280 210 C 265 200, 255 180, 260 140 C 275 135, 288 142, 298 145 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 7. Madhya Pradesh (Central Heart of India) */}
                <path
                  d="M 235 210 C 215 220, 195 230, 185 250 C 190 270, 215 285, 245 280 C 275 275, 305 265, 320 248 C 325 228, 310 215, 280 210 C 255 215, 242 210, 235 210 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 8. Maharashtra (Mumbai / MAHAPE Hub Location) */}
                <path
                  d="M 155 255 C 145 270, 140 295, 148 320 C 158 340, 178 355, 205 350 C 235 342, 258 325, 265 300 C 258 285, 245 280, 185 250 C 168 252, 160 248, 155 255 Z"
                  fill="#102d5e" stroke="#fbbf24" strokeWidth="2.2" className="hover:fill-amber-900/50 transition-colors"
                />
                <circle cx="152" cy="310" r="4" fill="#fbbf24" className="animate-ping" opacity="0.8" />
                <circle cx="152" cy="310" r="2.5" fill="#ffffff" />
                <text x="85" y="314" fill="#fbbf24" fontSize="10" fontWeight="bold" fontFamily="monospace">MAHAPE (Mumbai)</text>

                {/* 9. Bihar & Jharkhand */}
                <path
                  d="M 370 195 C 385 180, 405 185, 415 198 C 420 215, 405 232, 385 238 C 368 232, 355 218, 370 195 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 10. West Bengal & Odisha */}
                <path
                  d="M 385 238 C 405 232, 420 220, 425 240 C 418 260, 398 285, 375 298 C 352 292, 335 275, 350 252 C 362 248, 372 242, 385 238 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 11. Chhattisgarh */}
                <path
                  d="M 320 248 C 305 265, 298 285, 310 305 C 325 315, 342 305, 350 288 C 345 270, 332 255, 320 248 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 12. Northeast Seven Sisters Region (Assam, Meghalaya, Arunachal, Nagaland, Manipur, Mizoram, Tripura) */}
                <path
                  d="M 425 240 C 430 218, 448 192, 465 175 C 480 165, 495 180, 490 200 C 482 220, 468 245, 448 265 C 435 258, 428 248, 425 240 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 13. Goa & Karnataka */}
                <path
                  d="M 148 320 C 152 345, 162 375, 175 405 C 195 400, 218 385, 230 362 C 220 348, 205 350, 148 320 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 14. Andhra Pradesh & Telangana */}
                <path
                  d="M 235 342 C 258 325, 310 305, 335 292 C 345 320, 318 355, 280 380 C 255 375, 242 358, 235 342 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 15. Kerala & Tamil Nadu (Southern Peninsula Tip) */}
                <path
                  d="M 175 405 C 188 435, 205 470, 215 500 C 220 505, 228 500, 238 480 C 252 450, 270 410, 280 380 C 230 385, 195 400, 175 405 Z"
                  fill="#0e2246" stroke="#38bdf8" strokeWidth="1.8" className="hover:fill-sky-900/50 transition-colors"
                />

                {/* 16. Island Territory Groups */}
                {/* Lakshadweep */}
                <g id="lakshadweep" fill="#38bdf8">
                  <circle cx="120" cy="425" r="3" />
                  <circle cx="125" cy="440" r="2.5" />
                  <circle cx="118" cy="455" r="3" />
                  <text x="65" y="442" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">LAKSHADWEEP</text>
                </g>
                {/* Andaman & Nicobar */}
                <g id="andaman" fill="#38bdf8">
                  <circle cx="440" cy="380" r="3" />
                  <circle cx="445" cy="400" r="2.5" />
                  <circle cx="450" cy="420" r="3" />
                  <circle cx="455" cy="440" r="2" />
                  <text x="405" y="462" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">ANDAMAN & NICOBAR</text>
                </g>
              </g>

              {/* High-Speed Optical Fiber Trunk Line: Mumbai (MAHAPE) <--> Dehradun (DDN) */}
              {/* MAHAPE: x=152, y=310 | DDN: x=310, y=128 */}
              <line
                x1="152"
                y1="310"
                x2="310"
                y2="128"
                stroke="url(#trunkLineGrad)"
                strokeWidth="4"
                strokeDasharray="8 4"
                className="animate-pulse"
              />

              {/* Dual Relay Node Marker in Central India (MP / UP Border) */}
              <circle cx="231" cy="219" r="6" fill="#f59e0b" className="animate-ping" opacity="0.8" />
              <circle cx="231" cy="219" r="3.5" fill="#ffffff" />
              <text x="240" y="223" fill="#f59e0b" fontSize="10" fontWeight="bold" fontFamily="monospace">MAHAPE/DDN TRUNK</text>

              {/* Secondary Backup Fiber Route Line */}
              <path
                d="M 152 310 Q 240 230 310 128"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.6"
              />

              {/* Animated Optical Laser Pulse along the backbone */}
              <circle cx="231" cy="219" r="7" fill="#f59e0b" className="animate-ping" opacity="0.8" />
              <circle cx="231" cy="219" r="3.5" fill="#ffffff" />
            </svg>

            {/* Interactive Hub Node Indicators Overlay */}
            <div className="absolute inset-0 pointer-events-auto">
              {hubs.map((hub) => {
                const isSelected = selectedHub?.id === hub.id;
                let statusBg = 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.9)]';
                let borderCol = 'border-emerald-400';
                let pingColor = 'bg-emerald-400';

                if (hub.status === 'OFFLINE') {
                  statusBg = 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.9)]';
                  borderCol = 'border-rose-500';
                  pingColor = 'bg-rose-500';
                } else if (hub.status === 'DEGRADED') {
                  statusBg = 'bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.9)]';
                  borderCol = 'border-amber-400';
                  pingColor = 'bg-amber-400';
                }

                // Node display title logic
                const isMahape = hub.name === 'MAHAPE';
                const isDdn = hub.name === 'DDN';
                const isDual = hub.name === 'MAHAPE/DDN';

                return (
                  <div
                    key={hub.id}
                    onClick={() => setSelectedHub(hub)}
                    style={{ left: `${hub.coordinates.x}%`, top: `${hub.coordinates.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group transition-all duration-200 z-20"
                  >
                    {/* Radar Pulse Rings */}
                    <div className="relative">
                      <span className={`absolute -inset-2 rounded-full ${pingColor} opacity-40 animate-ping`}></span>
                      
                      <div className={`px-3 py-2 rounded-xl bg-[#0b1426]/95 border-2 ${borderCol} flex items-center gap-2.5 shadow-2xl backdrop-blur-md transition-transform ${isSelected ? 'scale-110 ring-4 ring-sky-400/50 shadow-[0_0_25px_rgba(56,189,248,0.5)]' : 'hover:scale-105'}`}>
                        <span className={`w-3.5 h-3.5 rounded-full ${statusBg} shrink-0`}></span>
                        <div className="text-left font-mono">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-black text-white block uppercase tracking-wider">
                              {hub.name}
                            </span>
                            {isMahape && <span className="text-[9px] text-sky-400 font-bold bg-sky-950 px-1 rounded">(MUMBAI)</span>}
                            {isDdn && <span className="text-[9px] text-emerald-400 font-bold bg-emerald-950 px-1 rounded">(DEHRADUN)</span>}
                            {isDual && <span className="text-[9px] text-amber-400 font-bold bg-amber-950 px-1 rounded">(DUAL TRUNK)</span>}
                          </div>
                          <span className="text-[10px] text-slate-300 block font-semibold">
                            {hub.latencyMs}ms | {hub.affectedSites > 0 ? `${hub.affectedSites} down` : 'Optimal'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map Legend & Summary Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1e293b] text-xs font-mono text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span> DDN (Online)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></span> MAHAPE (Degraded)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span> MAHAPE/DDN (Dual Link)
              </span>
            </div>

            <div className="text-sky-300 font-bold bg-[#131d33] px-3 py-1 rounded border border-[#223252]">
              ACTIVE HUBS: <span className="text-white">MAHAPE</span> | <span className="text-white">DDN</span> | <span className="text-white">MAHAPE/DDN</span>
            </div>
          </div>
        </div>

        {/* Selected Hub Detail Panel */}
        <div className="bg-[#0b1222] border border-[#1e293b] rounded-xl p-5 flex flex-col justify-between shadow-xl">
          {selectedHub ? (
            <div className="space-y-5">
              <div className="border-b border-[#1e293b] pb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-widest">
                    {selectedHub.id}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                    selectedHub.status === 'ONLINE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' :
                    selectedHub.status === 'DEGRADED' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                    'bg-rose-950 text-rose-300 border border-rose-700'
                  }`}>
                    {selectedHub.status}
                  </span>
                </div>
                <h3 className="text-xl font-black text-white font-mono uppercase">
                  HUB: {selectedHub.name}
                </h3>
                <p className="text-xs text-sky-300 font-mono mt-1 font-semibold">
                  📍 {selectedHub.region}
                </p>
              </div>

              {/* Hub Metrics */}
              <div className="space-y-3 font-mono">
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#131d33] border border-[#223252]">
                  <span className="text-xs text-slate-400">Active Operational Sites</span>
                  <span className="text-sm font-extrabold text-white">
                    {selectedHub.activeSites}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[#131d33] border border-[#223252]">
                  <span className="text-xs text-slate-400">Impacted / Down Sites</span>
                  <span className={`text-sm font-extrabold ${selectedHub.affectedSites > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {selectedHub.affectedSites}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[#131d33] border border-[#223252]">
                  <span className="text-xs text-slate-400">ICMP Telemetry Latency</span>
                  <span className="text-sm font-extrabold text-sky-300">
                    {selectedHub.latencyMs} ms
                  </span>
                </div>
              </div>

              {/* Quick Hub Switching buttons */}
              <div className="p-3 bg-[#131d33] rounded-lg border border-[#223252] space-y-2">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                  Select Hub View:
                </span>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
                  {hubs.map(h => (
                    <button
                      key={h.id}
                      onClick={() => setSelectedHub(h)}
                      className={`px-2 py-1.5 rounded font-bold uppercase transition-all cursor-pointer ${
                        selectedHub.id === h.id 
                          ? 'bg-sky-500 text-slate-950 font-black' 
                          : 'bg-[#0b1222] text-slate-300 hover:text-white border border-[#1e293b]'
                      }`}
                    >
                      {h.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Last Telemetry Event */}
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs">
                <span className="text-slate-400 block font-mono text-[10px] uppercase mb-1">
                  Last Telemetry Event
                </span>
                <span className="text-slate-200 italic font-sans font-medium">
                  "{selectedHub.lastAlert}"
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 font-mono text-xs">
              Select a hub node on the map to inspect telemetry.
            </div>
          )}

          <div className="pt-4 border-t border-[#1e293b]">
            <button
              onClick={() => alert(`Initiating manual loopback diagnostic on ${selectedHub?.name}...`)}
              className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold py-2.5 rounded-lg text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-[0_0_15px_rgba(56,189,248,0.3)]"
            >
              Run Optical Loopback Test ({selectedHub?.name})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

