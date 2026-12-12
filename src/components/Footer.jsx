import React from 'react';
import { useKiosk } from '../context/KioskContext';
import { PhoneCall, MapPin, Shield, Info, HelpCircle, Sparkles } from 'lucide-react';

export const Footer = () => {
  const { collegeInfo, setActiveModal, triggerSound, isAdminLoggedIn, setCurrentScreen } = useKiosk();

  return (
    <footer className="relative z-20 border-t border-slate-800 bg-slate-950/90 backdrop-blur-md px-6 py-3.5 text-xs text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Campus Location & Emergency */}
        <div className="flex flex-col gap-1.5 text-center md:text-left">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="font-medium">{collegeInfo.campusAddress}</span>
            </div>

            <div className="hidden sm:inline text-slate-700">•</div>

            <div className="flex items-center gap-1.5 text-rose-400 font-semibold bg-rose-500/10 px-2.5 py-0.5 rounded-lg border border-rose-500/20">
              <PhoneCall className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
              <span>Emergency SOS: {collegeInfo.emergencyPhone}</span>
            </div>
          </div>

          {/* ─── Emergency SOS के ठीक नीचे Horizontal Line ─── */}
          <div className="w-full max-w-lg h-px bg-slate-800/80 my-1"></div>

          {/* ─── Horizontal Line के नीचे तीनों Developers के नाम ─── */}
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Developed by <strong className="text-amber-300 font-semibold">Arefa Huned Khokhar</strong>, <strong className="text-amber-300 font-semibold">Ifraa Shariff</strong>, and <strong className="text-amber-300 font-semibold">Manya Balar</strong>
            </span>
          </div>
        </div>

        {/* Right: Quick Links & Status */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal('information');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
          >
            <Info className="w-3.5 h-3.5 text-blue-400" />
            <span>Campus Info</span>
          </button>

          <button
            onClick={() => {
              triggerSound('click');
              if (isAdminLoggedIn) {
                setCurrentScreen('admin-dashboard');
              } else {
                setActiveModal('admin-login');
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-700/40 transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isAdminLoggedIn ? 'Admin Panel' : 'Staff Login'}</span>
          </button>

          <div className="hidden lg:flex items-center gap-1.5 text-emerald-400 font-mono text-[11px] bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Kiosk Terminal #01 Online</span>
          </div>
        </div>

      </div>
    </footer>
  );
};