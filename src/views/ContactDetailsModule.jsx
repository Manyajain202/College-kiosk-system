import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  PhoneCall, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldAlert, 
  Building, 
  ArrowLeft, 
  PhoneForwarded, 
  CheckCircle, 
  Sparkles,
  Phone,
  Globe,
  ExternalLink,
  Building2,
  X
} from 'lucide-react';
import { campusOffices } from '../data/initialData';

export const ContactDetailsModule = () => {
  const { setCurrentScreen, triggerSound, collegeInfo, campusFacilities, showToast } = useKiosk();
  const [callingOffice, setCallingOffice] = useState(null);

  const displayOffices = (campusFacilities && campusFacilities.length > 0)
    ? campusFacilities.map(f => ({
        name: f.name,
        head: f.inCharge || f.category,
        location: `${f.floor} • ${f.room}${f.wing ? ` (${f.wing})` : ''}`,
        timing: f.timing || "09:30 AM - 05:00 PM",
        phone: f.phone || "080-26610174",
        email: f.email || "principal.bmsccm@gmail.com",
        services: f.description || "Campus academic, staff, & student facility"
      }))
    : campusOffices;

  const handleSimulateCall = (office) => {
    triggerSound('notify');
    setCallingOffice(office);
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Top Breadcrumb & Return */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            triggerSound('click');
            setCurrentScreen('visitor-hub');
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-bold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Visitor Modules</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Kiosk Module 03:</span>
          <span className="font-bold text-amber-400">Official Campus Directory & Contact Desk</span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
            <PhoneCall className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Contact & Institutional Directory</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Official communication channels, department desks & administrative contacts for {collegeInfo.name}
            </p>
          </div>
        </div>

        {/* Emergency Speed Dial Highlight */}
        <div className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/30 p-3 rounded-2xl">
          <ShieldAlert className="w-6 h-6 text-rose-400 animate-pulse" />
          <div className="text-left text-xs">
            <span className="text-rose-300 font-bold block uppercase tracking-wider">Campus Emergency & Helpline</span>
            <span className="text-white font-mono font-bold text-sm">{collegeInfo.emergencyPhone}</span>
          </div>
        </div>
      </div>

      {/* Primary College Contact Cards Banner (Address, Phone, Email, Website) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. College Address */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-4 h-4" />
            <span>Campus Address</span>
          </div>
          <p className="text-xs text-white leading-relaxed font-medium">
            {collegeInfo.campusAddress}
          </p>
        </div>

        {/* 2. College Phone */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Phone className="w-4 h-4" />
            <span>College Phone</span>
          </div>
          <p className="text-base text-white font-bold font-mono">
            {collegeInfo.generalPhone}
          </p>
          <a
            href={`tel:${collegeInfo.generalPhone}`}
            className="text-[11px] text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 font-semibold"
          >
            <span>Touch to Dial Hotline</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* 3. Official Email */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Mail className="w-4 h-4" />
            <span>Official Email</span>
          </div>
          <p className="text-xs text-white font-mono truncate font-medium">
            {collegeInfo.email}
          </p>
          <p className="text-[11px] text-slate-400 font-mono truncate">
            {collegeInfo.principalEmail}
          </p>
        </div>

        {/* 4. Official Website */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2 backdrop-blur-md shadow-lg">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Globe className="w-4 h-4" />
            <span>College Website</span>
          </div>
          <p className="text-sm text-white font-bold font-mono">
            {collegeInfo.website}
          </p>
          <a
            href={collegeInfo.websiteUrl || `https://${collegeInfo.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 font-semibold"
          >
            <span>Visit Official Portal</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

      </div>

      {/* Campus Offices & Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayOffices.map((office, idx) => (
          <div
            key={idx}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 shadow-xl backdrop-blur-md flex flex-col justify-between transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Building className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-semibold">
                  Official Counter
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white leading-tight">{office.name}</h3>
                <p className="text-xs text-blue-400 font-medium mt-0.5">{office.head}</p>
              </div>

              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
                <div className="flex items-start gap-2 text-slate-300">
                  <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{office.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{office.timing}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300 font-mono">
                  <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>{office.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="truncate">{office.email}</span>
                </div>
              </div>

              <p className="text-slate-400 text-xs italic">
                Services: {office.services}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800">
              <button
                onClick={() => handleSimulateCall(office)}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 transition-all active:scale-95"
              >
                <PhoneForwarded className="w-4 h-4" />
                <span>Kiosk Intercom Direct Dial</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Kiosk Intercom Simulator Modal */}
      {callingOffice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl text-center space-y-5 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 mx-auto animate-pulse">
              <PhoneCall className="w-8 h-8 animate-bounce" />
            </div>

            <div>
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                Kiosk Intercom Active
              </span>
              <h3 className="text-lg font-bold text-white mt-2">{callingOffice.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{callingOffice.phone} • {callingOffice.location}</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-emerald-300">"Connecting to BMSCCM reception desk..."</p>
              <p className="text-slate-400 text-[11px]">Please speak clearly into the kiosk microphone below the touchscreen.</p>
            </div>

            <button
              onClick={() => {
                triggerSound('click');
                setCallingOffice(null);
                showToast('Intercom call disconnected.', 'info');
              }}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all"
            >
              End Intercom Call
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
