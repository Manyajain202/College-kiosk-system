import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  X, 
  Calendar, 
  Search, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Printer, 
  MapPin, 
  User, 
  Phone, 
  ArrowRight,
  Sparkles,
  Eye
} from 'lucide-react';

export const QuickMeetingLookupModal = () => {
  const { 
    activeModal, 
    setActiveModal, 
    meetings, 
    setSelectedMeeting, 
    triggerSound,
    showToast 
  } = useKiosk();

  const [lookupCode, setLookupCode] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searched, setSearched] = useState(false);

  if (activeModal !== 'quick-meeting-lookup') return null;

  const handleSearch = (code) => {
    const term = (code || lookupCode).trim().toLowerCase();
    if (!term) return;

    triggerSound('click');
    setSearched(true);
    const found = meetings.find(m => 
      (m.passCode && m.passCode.toLowerCase().includes(term)) ||
      (m.id && m.id.toLowerCase().includes(term)) ||
      (m.visitorPhone && m.visitorPhone.includes(term)) ||
      (m.visitorName && m.visitorName.toLowerCase().includes(term))
    );

    setSearchResult(found || null);
  };

  const handleOpenPass = (meeting) => {
    triggerSound('click');
    setSelectedMeeting(meeting);
    setActiveModal('visitor-pass');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 p-6 text-white relative">
          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal(null);
            }}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-200 bg-white/15 px-2.5 py-0.5 rounded-full border border-white/20">
              Visitor Meeting Tracker
            </span>
          </div>

          <h2 className="text-2xl font-extrabold font-display">Track Meeting & Gate Pass</h2>
          <p className="text-xs text-amber-100 mt-1 font-medium">
            Enter your Pass Code or phone number to check faculty approval status
          </p>
        </div>

        {/* Search Bar */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter Pass Code (e.g. APX-9021) or Visitor Phone..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>
            <button
              onClick={() => handleSearch()}
              className="py-3 px-6 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-amber-600/30 transition-all active:scale-95"
            >
              <span>Search</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Result Card */}
          {searchResult ? (
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pass Identifier</span>
                  <span className="text-base font-mono font-bold text-amber-400">{searchResult.passCode || searchResult.id}</span>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  searchResult.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                  searchResult.status === 'denied' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                  'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                }`}>
                  {searchResult.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Visitor Name</span>
                  <span className="text-white font-bold">{searchResult.visitorName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Faculty Member</span>
                  <span className="text-white font-bold">{searchResult.teacherName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Date & Time</span>
                  <span className="text-emerald-400 font-bold">{searchResult.date} @ {searchResult.timeSlot}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Cabin Venue</span>
                  <span className="text-slate-300">{searchResult.cabin}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  onClick={() => handleOpenPass(searchResult)}
                  className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>View & Print Gate Pass</span>
                </button>
              </div>
            </div>
          ) : searched ? (
            <div className="text-center py-6 bg-slate-950 rounded-2xl border border-slate-800 text-slate-400 text-xs">
              <p className="font-semibold text-rose-400">No meeting found matching "{lookupCode}".</p>
              <p className="text-slate-500 mt-1">Please verify your Pass ID or phone number.</p>
            </div>
          ) : null}

          {/* Quick List of Active Appointments */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Recent Today's Scheduled Appointments:
            </span>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {meetings.map((m) => (
                <div
                  key={m.id}
                  onClick={() => {
                    setLookupCode(m.passCode || m.id);
                    handleSearch(m.passCode || m.id);
                  }}
                  className="p-3 bg-slate-950/70 hover:bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs transition-colors"
                >
                  <div>
                    <span className="font-bold text-white">{m.visitorName}</span>
                    <span className="text-slate-400"> with </span>
                    <span className="text-blue-400 font-semibold">{m.teacherName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400">{m.timeSlot}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      m.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-400' :
                      m.status === 'denied' ? 'bg-rose-500/20 text-rose-400' :
                      'bg-amber-500/20 text-amber-400'
                    }`}>
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
