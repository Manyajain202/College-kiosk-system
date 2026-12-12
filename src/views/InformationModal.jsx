import React from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  X, 
  Building2, 
  Award, 
  MapPin, 
  Clock, 
  Calendar, 
  Compass, 
  BookOpen, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Globe,
  ExternalLink
} from 'lucide-react';

export const InformationModal = () => {
  const { activeModal, setActiveModal, collegeInfo, campusFacilities, triggerSound } = useKiosk();

  if (activeModal !== 'information') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 p-6 text-white relative">
          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal(null);
            }}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-14 h-14 rounded-full bg-slate-950 p-0 flex items-center justify-center border-2 border-amber-400 shadow overflow-hidden shrink-0">
              <img src="/bms_logo.png" alt="BMSCCM" className="w-full h-full object-cover scale-[1.15] rounded-full" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
                Institutional Profile & Guide
              </span>
              <p className="text-xs text-blue-200 mt-0.5">BMS Educational Trust (BMSET)</p>
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold font-display leading-tight">{collegeInfo.name}</h2>
          <p className="text-xs text-blue-200 mt-1 font-medium italic">
            "{collegeInfo.tagline}"
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Recognition & Accreditations */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-1">
              <Award className="w-6 h-6 text-amber-400 mx-auto" />
              <p className="text-sm font-bold text-white">BMS Educational Trust</p>
              <p className="text-[10px] text-slate-400">Pioneers in Higher Education since 1950s</p>
            </div>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-1">
              <ShieldCheck className="w-6 h-6 text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-white">Bengaluru City University</p>
              <p className="text-[10px] text-slate-400">Permanently Affiliated Under GOK</p>
            </div>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-1">
              <Sparkles className="w-6 h-6 text-blue-400 mx-auto" />
              <p className="text-sm font-bold text-white">B.Com, BBA & BCA</p>
              <p className="text-[10px] text-slate-400">Premier UG Professional Programs</p>
            </div>
          </div>

          {/* Campus Visiting Guidelines */}
          <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Campus Operating Hours & Visiting Protocols</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Visiting Hours for Parents & Guests: <strong>10:00 AM – 04:30 PM</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Administrative & Accounts Desk: <strong>09:30 AM – 05:00 PM</strong></span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>All visitors must carry a digital or printed <strong>Kiosk Entry Pass</strong>.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Principal Consultations: Heritage Wing (Prior booking recommended).</span>
              </div>
            </div>
          </div>

          {/* Interactive Campus Buildings Directory */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>BMSCCM Basavanagudi Campus Directory</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {(campusFacilities || []).map((building) => (
                <div key={building.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1 hover:border-slate-700 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      {building.name}
                    </span>
                    <span className="text-[10px] text-blue-400 font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{building.floor}</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{building.description || `${building.room} • ${building.wing}`}</p>
                  {(building.phone || building.email) && (
                    <div className="flex items-center gap-3 pt-1 text-[10px] font-mono text-slate-400 border-t border-slate-800/60">
                      {building.phone && <span>📞 {building.phone}</span>}
                      {building.email && <span className="truncate">✉️ {building.email}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Official Online Links */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Globe className="w-4 h-4 text-blue-400" />
              <span>Official Website: <strong>{collegeInfo.website}</strong></span>
            </div>
            <a
              href={collegeInfo.websiteUrl || `https://${collegeInfo.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 font-semibold inline-flex items-center gap-1"
            >
              <span>Visit Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal(null);
            }}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
          >
            Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
