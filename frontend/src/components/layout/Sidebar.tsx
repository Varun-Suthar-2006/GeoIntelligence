import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Compass,
  SplitSquareVertical,
  Activity,
  MapPin,
  Cpu,
  Database,
  History,
  FileText,
  Settings as SettingsIcon,
  Radio,
  Layers,
  ChevronRight,
  HardDrive
} from 'lucide-react';

const navItems = [
  { path: '/explorer', code: '01', label: 'AOI SATELLITE EXPLORER', icon: Compass, badge: 'PRIMARY' },
  { path: '/comparison', code: '02', label: 'DUAL-EPOCH CURTAIN SWIPE', icon: SplitSquareVertical },
  { path: '/detection', code: '03', label: 'NEURAL CHANGE DETECTOR', icon: Activity },
  { path: '/geospatial', code: '04', label: 'VECTOR GEOSPATIAL CADASTRE', icon: MapPin },
  { path: '/models', code: '05', label: 'AI WEIGHTS & ACCURACY', icon: Cpu },
  { path: '/datasets', code: '06', label: 'ORBITAL SENSORS & STAC', icon: Database },
  { path: '/history', code: '07', label: 'MISSION LOGS & AUDIT', icon: History },
  { path: '/reports', code: '08', label: 'TECHNICAL DOSSIERS (PDF)', icon: FileText },
  { path: '/settings', code: '09', label: 'STATION CONFIGURATION', icon: SettingsIcon },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-60 bg-[#090D16] border-r border-[#1E293B] flex flex-col justify-between h-[calc(100vh-3rem)] sticky top-12 select-none shrink-0 font-mono text-xs">
      {/* Module Navigation Tree */}
      <div className="py-2 px-2 space-y-0.5 overflow-y-auto">
        <div className="px-2 py-1.5 text-[10px] tracking-widest text-slate-500 uppercase flex items-center justify-between border-b border-[#1E293B] mb-1">
          <span>OPERATIONAL MODULES</span>
          <span className="text-[9px] px-1 rounded bg-[#0E131F] text-slate-400">9 ACTIVE</span>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-2.5 py-2 rounded text-[11px] transition-all border ${
                  isActive
                    ? 'bg-[#161F30] text-cyan-300 font-semibold border-cyan-800/60 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#0E131F] border-transparent'
                }`
              }
            >
              <div className="flex items-center space-x-2 truncate">
                <span className="text-[10px] text-slate-600 font-bold">{item.code}</span>
                <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span className="truncate tracking-wide">{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[8px] px-1 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-semibold">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Technical Station Footer Metadata */}
      <div className="p-3 border-t border-[#1E293B] bg-[#0E131F]/90 text-[10px] text-slate-400 space-y-1">
        <div className="flex items-center justify-between text-slate-500">
          <span>GSD RESOLUTION:</span>
          <span className="text-slate-300 font-semibold">10.0m / PX</span>
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span>SPATIAL PROJ:</span>
          <span className="text-cyan-400 font-semibold">EPSG:6933</span>
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span>ACTIVE PIPELINE:</span>
          <span className="text-emerald-400 font-semibold">SIAMESE U-NET</span>
        </div>
      </div>
    </aside>
  );
};
