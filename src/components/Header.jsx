import React, { useState, useEffect } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  Building2, 
  Clock, 
  Calendar, 
  Volume2, 
  VolumeX, 
  Sun, 
  Eye, 
  UserCheck, 
  LogOut, 
  ShieldCheck, 
  Home, 
  Sparkles
} from 'lucide-react';

export const Header = () => {
  const { 
    collegeInfo, 
    currentScreen, 
    setCurrentScreen, 
    visitorSession, 
    endVisitorSession, 
    soundEnabled, 
    setSoundEnabled, 
    highContrast, 
    setHighContrast,
    isAdminLoggedIn,
    logoutAdmin,
    setActiveModal,
    triggerSound
  } = useKiosk();

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <header className="relative z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl px-6 py-4 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        
        {/* Left: Brand / College Emblem */}
        <div 
          onClick={() => {
            triggerSound('click');
            if (isAdminLoggedIn) {
              setCurrentScreen('admin-dashboard');
            } else {
              setCurrentScreen('home');
            }
          }}
          className="flex items-center gap-4 cursor-pointer group"
        >
          {/* BMS College Official Circular Logo */}
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-slate-950 p-0 shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300 flex items-center justify-center overflow-hidden border-2 border-blue-400">
              <img 
                src="/bms_logo.png" 
                alt="BMSCCM Logo" 
                className="w-full h-full object-cover scale-[1.15] rounded-full"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-0.5 shadow">
              <span>BMSET</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-lg md:text-2xl font-bold tracking-tight text-white font-display group-hover:text-blue-400 transition-colors">
                {collegeInfo.name}
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-2">
              <span className="text-amber-400/90 font-semibold">{collegeInfo.shortName}</span>
              <span>•</span>
              <span>{collegeInfo.accreditation}</span>
              <span>•</span>
              <span className="hidden sm:inline text-slate-500">Est. {collegeInfo.established}</span>
            </p>
          </div>
        </div>

        {/* Center: Live Kiosk Clock & Weather */}
        <div className="hidden lg:flex items-center gap-4 bg-slate-900/90 border border-slate-800 px-4 py-2 rounded-2xl shadow-inner">
          <div className="flex items-center gap-2 text-slate-300 border-r border-slate-700/60 pr-4">
            <Clock className="w-4 h-4 text-blue-400 animate-pulse" />
            <span className="text-base font-bold font-mono tracking-wider text-blue-100">{formattedTime}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-medium text-slate-400">{formattedDate}</span>
          </div>
          <div className="hidden xl:flex items-center gap-1.5 text-xs text-amber-300/90 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>24°C • Campus Clear</span>
          </div>
        </div>

        {/* Right: Kiosk Actions & User State */}
        <div className="flex items-center gap-3">
          
          {/* Visitor Session active badge */}
          {visitorSession && !isAdminLoggedIn && (
            <div className="flex items-center gap-2 bg-blue-950/70 border border-blue-500/40 px-3 py-1.5 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
              <UserCheck className="w-4 h-4 text-blue-400" />
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-blue-200 leading-tight">{visitorSession.name}</p>
                <p className="text-[10px] text-blue-400/80 leading-tight">Visitor Active</p>
              </div>
              <button
                onClick={() => {
                  triggerSound('click');
                  endVisitorSession();
                }}
                title="End Visitor Session"
                className="ml-1 text-slate-400 hover:text-rose-400 p-1 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Admin badge */}
          {isAdminLoggedIn && (
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/40 px-3 py-1.5 rounded-xl text-amber-300">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Admin Mode</span>
              <button
                onClick={() => {
                  triggerSound('click');
                  logoutAdmin();
                }}
                className="ml-2 text-xs bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white px-2 py-0.5 rounded font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          )}

          {/* Home Button if not on home */}
          {currentScreen !== 'home' && (
            <button
              onClick={() => {
                triggerSound('click');
                if (isAdminLoggedIn) {
                  setCurrentScreen('admin-dashboard');
                } else {
                  setCurrentScreen(visitorSession ? 'visitor-hub' : 'home');
                }
              }}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-all hover:scale-105 active:scale-95"
            >
              <Home className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">{visitorSession ? 'Modules Hub' : 'Home'}</span>
            </button>
          )}

          {/* Audio Feedback Toggle */}
          <button
            onClick={() => {
              triggerSound('click');
              setSoundEnabled(!soundEnabled);
            }}
            title={soundEnabled ? "Kiosk Sound Effects On" : "Kiosk Sound Effects Muted"}
            className={`p-2.5 rounded-xl border transition-all ${
              soundEnabled 
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-300 hover:bg-blue-600/30' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* High Contrast Toggle */}
          <button
            onClick={() => {
              triggerSound('click');
              setHighContrast(!highContrast);
            }}
            title="High Contrast Accessibility Mode"
            className={`p-2.5 rounded-xl border transition-all ${
              highContrast 
                ? 'bg-amber-500/20 border-amber-500 text-amber-300' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Live Notice Ticker */}
      <div className="mt-3 max-w-7xl mx-auto flex items-center gap-3 bg-gradient-to-r from-blue-950/60 via-slate-900/60 to-blue-950/60 border border-blue-900/40 rounded-xl px-4 py-1.5 overflow-hidden">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 flex items-center gap-1.5 shrink-0 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
          Live Notice
        </span>
        <div className="relative overflow-hidden w-full whitespace-nowrap">
          <div className="inline-block animate-[marquee_25s_linear_infinite] text-xs text-slate-300 hover:pause cursor-pointer">
            {collegeInfo.announcements.join("  •  ")}
          </div>
        </div>
      </div>
    </header>
  );
};
