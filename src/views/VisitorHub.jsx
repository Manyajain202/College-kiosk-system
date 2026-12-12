import React from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  CalendarClock, 
  Users, 
  PhoneCall, 
  HelpCircle, 
  ArrowRight, 
  UserCheck, 
  Sparkles, 
  Clock, 
  MapPin, 
  CheckCircle2,
  ChevronRight,
  LogOut
} from 'lucide-react';

export const VisitorHub = () => {
  const { 
    visitorSession, 
    setCurrentScreen, 
    endVisitorSession, 
    triggerSound, 
    facultyList 
  } = useKiosk();

  const handleSelectModule = (screenName) => {
    triggerSound('success');
    setCurrentScreen(screenName);
  };

  const modules = [
    {
      id: 'book-meeting',
      title: 'Book a Meeting',
      subtitle: 'Smart Timetable Validation & Live Faculty Dispatch',
      description: 'Select department, choose faculty, check timetable slot availability (15–30m), and dispatch instant WhatsApp & Gmail confirmation.',
      icon: CalendarClock,
      gradient: 'from-blue-600 via-indigo-600 to-blue-700',
      badge: 'Featured Flow',
      badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/30',
      metric: 'Real-time Slot Checking'
    },
    {
      id: 'faculty-directory',
      title: 'Administration & Faculty',
      subtitle: 'Live Cabin Status & Campus Navigator',
      description: 'Browse the Dean, HODs, and professors across 7 departments. Check if they are in cabin, lecture, or meeting with walking directions.',
      icon: Users,
      gradient: 'from-emerald-600 via-teal-600 to-emerald-800',
      badge: `${facultyList.filter(f => f.status === 'Available in Cabin').length} Available Now`,
      badgeColor: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30',
      metric: 'Cabin Directions & Schedule'
    },
    {
      id: 'contact-details',
      title: 'Contact Details',
      subtitle: 'Directory of College Offices & Helplines',
      description: 'Access direct contact numbers, email addresses, and room numbers for Dean, Admissions, Examination, Accounts, and Medical clinic.',
      icon: PhoneCall,
      gradient: 'from-amber-600 via-orange-600 to-amber-700',
      badge: '24x7 Emergency Desk',
      badgeColor: 'bg-rose-400/20 text-rose-300 border-rose-400/30',
      metric: 'Intercom & Office Hours'
    },
    {
      id: 'inquiries',
      title: 'Inquiries & Concierge',
      subtitle: 'FAQs, AI Assistant & Official Help Tickets',
      description: 'Ask instant questions about admissions, transcripts, campus rules, scholarships, or generate an official kiosk inquiry reference ticket.',
      icon: HelpCircle,
      gradient: 'from-purple-600 via-indigo-600 to-purple-800',
      badge: 'Instant Answers',
      badgeColor: 'bg-purple-400/20 text-purple-300 border-purple-400/30',
      metric: 'Knowledge Concierge'
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-140px)] p-6 max-w-7xl mx-auto flex flex-col justify-between">
      
      {/* Top Welcome Banner for Visitor */}
      <div className="relative z-10 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <UserCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Visitor Checked In • {visitorSession?.category || 'Guest'}
              </span>
              <span className="text-xs text-slate-400">@ {visitorSession?.checkInTime || 'Today'}</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-1">
              Welcome, {visitorSession?.name || 'Visitor'}!
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
              <span className="text-slate-400">Purpose:</span>
              <span className="italic font-medium text-slate-200">"{visitorSession?.purpose || 'Campus Consultation'}"</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <button
            onClick={() => {
              triggerSound('click');
              endVisitorSession();
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-colors"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Finish Visit & Sign Out</span>
          </button>
        </div>
      </div>

      {/* The 4 Main Interactive Modules */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.id}
              onClick={() => handleSelectModule(mod.id)}
              role="button"
              tabIndex={0}
              className="group relative cursor-pointer rounded-3xl p-7 bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-blue-500/60 shadow-xl transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99] flex flex-col justify-between overflow-hidden min-h-[220px]"
            >
              {/* Subtle gradient corner glow */}
              <div className="absolute top-0 right-0 w-36 h-36 bg-blue-600/5 group-hover:bg-blue-600/15 rounded-full blur-2xl transition-all duration-500"></div>

              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${mod.gradient} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7" />
                  </div>

                  <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${mod.badgeColor}`}>
                    {mod.badge}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">
                  {mod.title}
                </h3>
                <p className="text-xs text-blue-300/80 font-semibold mt-0.5">
                  {mod.subtitle}
                </p>

                <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
                  {mod.description}
                </p>
              </div>

              <div className="pt-5 mt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{mod.metric}</span>
                </span>

                <div className="flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
                  <span>Enter Module</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Return Navigation */}
      <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 px-2">
        <span>Touch any module card above to launch.</span>
        <span>Kiosk Terminal #01 • BMS College of Commerce & Management</span>
      </div>

    </div>
  );
};
