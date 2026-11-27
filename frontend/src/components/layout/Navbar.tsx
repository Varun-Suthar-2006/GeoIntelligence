import React, { useEffect, useState } from 'react';
import { Layers, Activity, Radio, Cpu, ShieldCheck, Clock, Terminal } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [backendStatus, setBackendStatus] = useState<'NOMINAL' | 'OFFLINE'>('NOMINAL');
  const [utcTime, setUtcTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/health')
      .then((res) => {
        if (res.ok) setBackendStatus('NOMINAL');
        else setBackendStatus('OFFLINE');
      })
      .catch(() => setBackendStatus('OFFLINE'));
  }, []);

  return (
    <header className="h-12 bg-[#090D16] border-b border-[#1E293B] px-4 flex items-center justify-between z-30 sticky top-0 select-none text-slate-300 font-mono text-xs">
      {/* Left: Tactical Mission Station Branding */}
      <div className="flex items-center space-x-3">
        <div className="w-7 h-7 rounded bg-[#161F30] border border-[#2563EB]/40 flex items-center justify-center text-[#38BDF8]">
          <Terminal className="w-4 h-4" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold tracking-widest text-slate-100 uppercase text-xs">
            GEOINTELLIGENCE <span className="text-[#38BDF8] font-normal">// EO-STATION</span>
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
            PRO-VER 2.4
          </span>
        </div>
      </div>

      {/* Center: Real-Time Geospatial Engineering Telemetry */}
      <div className="hidden lg:flex items-center space-x-2 text-[11px]">
        <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#0E131F] border border-[#1E293B] text-slate-400">
          <span className="text-slate-500">ELLIPSOID:</span>
          <span className="text-slate-200 font-semibold">WGS-84</span>
        </div>
        <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#0E131F] border border-[#1E293B] text-slate-400">
          <span className="text-slate-500">PROJ_CRS:</span>
          <span className="text-cyan-400 font-semibold">EPSG:6933 EQUAL-AREA</span>
        </div>
        <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#0E131F] border border-[#1E293B] text-slate-400">
          <span className="text-slate-500">PRIMARY_SENSOR:</span>
          <span className="text-emerald-400 font-semibold">SENTINEL-2 L2A (10m)</span>
        </div>
        <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#0E131F] border border-[#1E293B] text-slate-400">
          <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
          <span className="text-slate-500">RADAR_STANDBY:</span>
          <span className="text-amber-400 font-semibold">NISAR / S1 C-BAND</span>
        </div>
      </div>

      {/* Right: UTC Time & Server Health */}
      <div className="flex items-center space-x-3 text-[11px]">
        <div className="hidden sm:flex items-center space-x-1.5 px-2 py-0.5 rounded bg-[#0E131F] border border-[#1E293B] text-slate-400">
          <Clock className="w-3 h-3 text-slate-400" />
          <span className="text-slate-200">{utcTime || 'SYNCHRONIZING...'}</span>
        </div>

        <div
          className={`flex items-center space-x-1.5 px-2.5 py-0.5 rounded text-[11px] font-semibold border ${
            backendStatus === 'NOMINAL'
              ? 'bg-emerald-950/40 text-emerald-400 border-emerald-700/50'
              : 'bg-rose-950/40 text-rose-400 border-rose-700/50'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${backendStatus === 'NOMINAL' ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`} />
          <span>{backendStatus === 'NOMINAL' ? 'SYS_NOMINAL 200' : 'OFFLINE'}</span>
        </div>
      </div>
    </header>
  );
};
