import React from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  HelpCircle, 
  Info, 
  Calendar, 
  ShieldCheck, 
  Compass, 
  Users, 
  Building, 
  Award, 
  Search, 
  Sparkles,
  ArrowRight,
  BookOpen,
  MapPin,
  Clock,
  Download
} from 'lucide-react';

export const HomeScreen = () => {
  const { 
    collegeInfo, 
    setActiveModal, 
    setCurrentScreen, 
    visitorSession, 
    triggerSound,
    facultyList 
  } = useKiosk();

  const handleHowCanWeHelp = () => {
    triggerSound('success');
    if (visitorSession) {
      // Already checked in
      setCurrentScreen('visitor-hub');
    } else {
      // Need visitor check-in details first
      setActiveModal('visitor-checkin');
    }
  };

  const handleInformation = () => {
    triggerSound('click');
    setActiveModal('information');
  };

  const handleAdminLogin = () => {
    triggerSound('click');
    setActiveModal('admin-login');
  };

  // Quick stats
  const availableFacultyCount = facultyList.filter(f => f.status === "Available in Cabin").length;

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-between p-6 max-w-7xl mx-auto">
      
      {/* Background Ambient University Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-20 left-10 w-[250px] h-[250px] bg-indigo-500/10 rounded-full blur-[90px] pointer-events-none"></div>

      {/* Main Touch Kiosk Hero */}
      <div className="relative z-10 text-center pt-2 pb-6 space-y-4">
        
        {/* BMS Circular Logo Emblem (Enlarged with zero white box) */}
        <div className="flex justify-center mb-2">
          <div className="relative group">
            <div className="w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 rounded-full bg-slate-950 p-0 shadow-2xl shadow-blue-500/40 border-4 border-blue-400/80 flex items-center justify-center overflow-hidden transform group-hover:scale-105 transition-transform duration-300">
              <img 
                src="/bms_logo.png" 
                alt="BMS College Logo" 
                className="w-full h-full object-cover scale-[1.15] rounded-full"
              />
            </div>
            <div className="absolute bottom-1 right-1 bg-amber-500 text-slate-950 text-[10px] sm:text-[11px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-lg border border-amber-300/40">
              BMSET
            </div>
          </div>
        </div>

        {/* Big College Title */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold font-display tracking-tight text-white drop-shadow-md">
            Welcome to <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-300 bg-clip-text text-transparent">{collegeInfo.name}</span>
          </h1>
        </div>

        {/* Consultation Hours Ribbon */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs text-slate-300">
          <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-1.5 rounded-xl border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>Campus Visiting & Consultation Hours: <strong>10:00 AM – 04:30 PM</strong></span>
          </div>
        </div>

      </div>

      {/* The 3 Core Creative Kiosk Action Buttons */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 my-auto max-w-5xl mx-auto w-full">
        
        {/* 1. HOW CAN WE HELP YOU BUTTON (Primary Glow centerpiece) */}
        <div
          onClick={handleHowCanWeHelp}
          role="button"
          tabIndex={0}
          className="group relative cursor-pointer rounded-3xl p-6 bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 text-white shadow-xl shadow-blue-600/30 hover:shadow-blue-500/50 border border-blue-400/40 transition-all duration-300 hover:-translate-y-1.5 active:translate-y-0.5 active:scale-[0.98] overflow-hidden flex flex-col justify-between min-h-[250px]"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
          <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-amber-400/20 rounded-full blur-xl"></div>
          
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all">
              <HelpCircle className="w-8 h-8 text-amber-300" />
            </div>

            <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/30 text-amber-200 text-[10px] font-bold uppercase tracking-wider mb-2 border border-amber-300/30">
              Primary Visitor Flow
            </div>

            <h3 className="text-2xl font-extrabold leading-tight tracking-tight">
              How Can We Help You?
            </h3>
            
            <p className="text-xs text-blue-100 mt-2 font-medium leading-relaxed">
              Tap here to enter your details and access meeting booking, faculty directory, contact desk & campus inquiries.
            </p>
          </div>

          <div className="relative z-10 pt-4 flex items-center justify-between text-xs font-bold text-amber-300">
            <span>Tap to Begin Check-in</span>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1.5 transition-transform">
              <ArrowRight className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        {/* 2. INFORMATION BUTTON */}
        <div
          onClick={handleInformation}
          role="button"
          tabIndex={0}
          className="group relative cursor-pointer rounded-3xl p-6 bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-blue-500/60 shadow-xl transition-all duration-300 hover:-translate-y-1.5 active:translate-y-0.5 active:scale-[0.98] flex flex-col justify-between min-h-[250px]"
        >
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all">
              <Info className="w-7 h-7 text-blue-400" />
            </div>

            <div className="inline-block px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider mb-2 border border-blue-500/20">
              Campus Overview
            </div>

            <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
              Information
            </h3>

            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Explore college accreditations, digital campus map, academic calendar, library timings, and history.
            </p>
          </div>

          <div className="relative z-10 pt-4 flex items-center justify-between text-xs font-semibold text-blue-400">
            <span>View Campus Guide</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </div>

        {/* 3. ADMIN LOGIN BUTTON */}
        <div
          onClick={handleAdminLogin}
          role="button"
          tabIndex={0}
          className="group relative cursor-pointer rounded-3xl p-6 bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/80 hover:border-indigo-500/60 shadow-xl transition-all duration-300 hover:-translate-y-1.5 active:translate-y-0.5 active:scale-[0.98] flex flex-col justify-between min-h-[250px]"
        >
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all">
              <ShieldCheck className="w-7 h-7 text-indigo-400" />
            </div>

            <div className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider mb-2 border border-indigo-500/20">
              Staff & Management
            </div>

            <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
              Admin Login
            </h3>

            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Secure entrance for administrators to alter timetables, add/remove faculty, manage availability, and review appointments.
            </p>
          </div>

          <div className="relative z-10 pt-4 flex items-center justify-between text-xs font-semibold text-indigo-400">
            <span>Staff Portal Access</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </div>

      </div>

      {/* Bottom Campus Quick Metrics Banner */}
      <div className="relative z-10 pt-6 pb-2">
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="border-r border-slate-800/60 last:border-none">
            <span className="text-xl sm:text-2xl font-bold text-blue-400 font-mono">180+</span>
            <span className="text-[11px] text-slate-400 block font-medium">Distinguished Faculty</span>
          </div>
          <div className="border-r border-slate-800/60 last:border-none">
            <span className="text-xl sm:text-2xl font-bold text-indigo-400 font-mono">7</span>
            <span className="text-[11px] text-slate-400 block font-medium">Academic Departments</span>
          </div>
          <div className="border-r border-slate-800/60 last:border-none">
            <span className="text-xl sm:text-2xl font-bold text-amber-400 font-mono">15 / 30m</span>
            <span className="text-[11px] text-slate-400 block font-medium">Touch Kiosk Slot Interval</span>
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">Instant</span>
            <span className="text-[11px] text-slate-400 block font-medium">WhatsApp & Gmail Alert</span>
          </div>
        </div>
      </div>

    </div>
  );
};
