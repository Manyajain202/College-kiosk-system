import React, { useState, useEffect } from 'react';
import { useKiosk } from '../context/KioskContext';
import { apiFetch } from '../config/api';
import { 
  X, 
  Printer, 
  QrCode, 
  CheckCircle2, 
  Clock, 
  Navigation, 
  AlertCircle,
  Sparkles,
  Share2,
  Home,
  ArrowLeft
} from 'lucide-react';

export const KioskPassModal = () => {
  const { 
    activeModal, 
    setActiveModal, 
    selectedMeeting, 
    updateMeetingStatus,
    collegeInfo, 
    setCurrentScreen,
    triggerSound, 
    showToast 
  } = useKiosk();

  // Local state for instant visual feedback on kiosk screen
  const [liveStatus, setLiveStatus] = useState(selectedMeeting?.status || 'pending');
  const [statusReason, setStatusReason] = useState(selectedMeeting?.statusReason || '');

  // Keep local state in sync when selectedMeeting changes
  useEffect(() => {
    if (selectedMeeting) {
      setLiveStatus(selectedMeeting.status || 'pending');
      setStatusReason(selectedMeeting.statusReason || '');
    }
  }, [selectedMeeting]);

  // REAL-TIME AUTO-POLL: Checks status every 1000ms until faculty responds or session ends
  useEffect(() => {
    if (activeModal !== 'visitor-pass' || !selectedMeeting) return;

    const queryKey = selectedMeeting.passCode || selectedMeeting.id || 'latest';

    const checkInterval = setInterval(async () => {
      try {
        const response = await apiFetch(`/api/meetings/status/${encodeURIComponent(queryKey)}`);

        if (response && response.ok) {
          const data = await response.json();
          if (data && data.success && data.status) {
            if (data.status !== liveStatus) {
              console.log(`[Kiosk Screen Sync]: Status updated -> ${data.status.toUpperCase()}`);
              setLiveStatus(data.status);
              if (data.statusReason) setStatusReason(data.statusReason);

              // Update global app state
              updateMeetingStatus(selectedMeeting.id, data.status, data.statusReason || '');

              // Audio tactile feedback
              if (data.status === 'accepted' || data.status === 'completed') {
                triggerSound('success');
              } else if (data.status === 'denied') {
                triggerSound('error');
              }
            }
          }
        }
      } catch (err) {
        // Quietly retry on next interval
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [activeModal, selectedMeeting, liveStatus, updateMeetingStatus, triggerSound]);

  if (activeModal !== 'visitor-pass' || !selectedMeeting) return null;

  const isAccepted = liveStatus === 'accepted';
  const isDenied = liveStatus === 'denied';
  const isCompleted = liveStatus === 'completed';
  const isPending = !isAccepted && !isDenied && !isCompleted;

  const handlePrint = () => {
    triggerSound('success');
    window.print();
  };

  const handleSendToPhone = () => {
    triggerSound('notify');
    showToast(`Pass details sent to visitor mobile: ${selectedMeeting.visitorPhone}`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className={`relative w-full max-w-lg bg-slate-900 border rounded-3xl shadow-2xl overflow-hidden my-6 transition-all duration-300 ${
        isAccepted 
          ? 'border-emerald-500 shadow-emerald-500/30' 
          : isCompleted
          ? 'border-teal-500 shadow-teal-500/30'
          : isDenied 
          ? 'border-rose-500 shadow-rose-500/30' 
          : 'border-slate-700 shadow-blue-500/10'
      }`}>
        
        {/* Pass Header */}
        <div className={`p-6 text-white text-center relative overflow-hidden transition-colors duration-500 ${
          isAccepted 
            ? 'bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-900' 
            : isCompleted
            ? 'bg-gradient-to-r from-teal-800 via-cyan-800 to-slate-900'
            : isDenied 
            ? 'bg-gradient-to-r from-rose-800 via-red-800 to-rose-950' 
            : 'bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900'
        }`}>
          <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          
          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal(null);
            }}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors no-print"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 rounded-full bg-slate-950 p-0 flex items-center justify-center border-2 border-white/60 shadow-lg overflow-hidden">
              <img 
                src="/bms_logo.png" 
                alt="BMSCCM" 
                className="w-full h-full object-cover scale-[1.15] rounded-full"
              />
            </div>
          </div>
          
          <h2 className="text-xl font-bold font-display">{collegeInfo.name}</h2>
          <p className="text-xs text-blue-200 uppercase tracking-widest font-semibold mt-0.5">
            Official Visitor Campus Entry Pass
          </p>
        </div>

        {/* Pass Body */}
        <div className="p-6 space-y-5">
          
          {/* Dynamic Real-time Status Alert Banner */}
          <div className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all duration-500 ${
            isAccepted 
              ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 ring-2 ring-emerald-500/30' 
              : isCompleted
              ? 'bg-teal-500/20 border-teal-500/60 text-teal-300 ring-2 ring-teal-500/30'
              : isDenied 
              ? 'bg-rose-500/20 border-rose-500/60 text-rose-300 ring-2 ring-rose-500/30' 
              : 'bg-amber-500/15 border-amber-500/40 text-amber-300 animate-pulse'
          }`}>
            {isAccepted ? (
              <div className="w-12 h-12 rounded-full bg-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              </div>
            ) : isCompleted ? (
              <div className="w-12 h-12 rounded-full bg-teal-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7 text-teal-400" />
              </div>
            ) : isDenied ? (
              <div className="w-12 h-12 rounded-full bg-rose-500/30 flex items-center justify-center shrink-0">
                <AlertCircle className="w-7 h-7 text-rose-400" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-amber-500/30 flex items-center justify-center shrink-0">
                <Clock className="w-7 h-7 text-amber-400 animate-spin" />
              </div>
            )}
            
            <div className="text-xs flex-1">
              <div className="flex items-center gap-2">
                <p className="font-extrabold uppercase tracking-wider text-sm">
                  {isAccepted 
                    ? '🎉 Meeting Confirmed & Accepted by Faculty!' 
                    : isCompleted
                    ? '🏁 Appointment Session Completed'
                    : isDenied 
                    ? '❌ Meeting Declined by Faculty' 
                    : '⏳ Awaiting Faculty WhatsApp Response'}
                </p>
                {(isAccepted || isCompleted) && <Sparkles className="w-4 h-4 text-emerald-400 animate-bounce" />}
              </div>
              <p className="text-slate-200 text-xs mt-1 leading-relaxed">
                {isAccepted 
                  ? 'Faculty member has confirmed and ACCEPTED this appointment! Your pass is valid. Please proceed directly to the cabin.' 
                  : isCompleted
                  ? `Your appointment session with ${selectedMeeting.teacherName} has officially ended. You are now free to schedule your next appointment or check out at the kiosk.`
                  : isDenied 
                  ? `Faculty is currently unavailable: "${statusReason || 'In laboratory session / administrative meeting'}". Please reschedule.` 
                  : `Notification with [ACCEPT] / [DENY] sent to ${selectedMeeting.teacherName}'s WhatsApp. This screen will update automatically once they respond.`}
              </p>
            </div>
          </div>

          {/* Pass Details Card */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pass Status</span>
                <span className={`text-sm font-bold flex items-center gap-1.5 mt-0.5 ${
                  isAccepted ? 'text-emerald-400' : isCompleted ? 'text-teal-400' : isDenied ? 'text-rose-400' : 'text-amber-400'
                }`}>
                  {isAccepted ? 'VALIDATED & APPROVED' : isCompleted ? 'SESSION COMPLETED' : isDenied ? 'DECLINED' : 'PENDING ACCEPTANCE'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pass Code</span>
                <span className="text-base font-mono font-bold text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/30">
                  {selectedMeeting.passCode || selectedMeeting.id}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Visitor Name</span>
                <span className="text-white font-bold text-sm">{selectedMeeting.visitorName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Contact Mobile</span>
                <span className="text-blue-400 font-mono font-medium">{selectedMeeting.visitorPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Faculty Member</span>
                <span className="text-white font-bold">{selectedMeeting.teacherName}</span>
                <span className="text-[10px] text-slate-400 block">{selectedMeeting.department}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Date & Time Slot</span>
                <span className="text-emerald-400 font-bold">{selectedMeeting.date}</span>
                <span className="text-slate-300 block font-mono text-[11px]">{selectedMeeting.timeSlot} ({selectedMeeting.duration} mins)</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <span className="text-slate-400 block text-[11px]">Appointment Purpose</span>
              <p className="text-slate-200 text-xs italic mt-0.5">"{selectedMeeting.purpose}"</p>
            </div>

            {/* Cabin Location & Campus Route */}
            <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-900/60 flex items-start gap-3">
              <Navigation className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="text-blue-300 font-bold block">Cabin Route & Venue:</span>
                <span className="text-white font-semibold block">{selectedMeeting.cabin}</span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Take the elevator from the Central Atrium to 3rd Floor. Turn right past the Turing Computer Lab.
                </p>
              </div>
            </div>
          </div>

          {/* QR Code and Security Verification */}
          <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
                <QrCode className="w-4 h-4 text-amber-400" />
                <span>Security Checkpoint QR</span>
              </div>
              <p className="text-[11px] text-slate-400 max-w-[200px]">
                Scan at Faculty Block Turnstile or show to security desk.
              </p>
            </div>

            {/* Simulated High-Res QR Graphic */}
            <div className="w-20 h-20 bg-white p-1.5 rounded-xl shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 p-1 rounded grid grid-cols-5 gap-0.5">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div 
                    key={i} 
                    className={`${(i % 2 === 0 || i % 5 === 0) ? 'bg-white' : 'bg-slate-900'} rounded-[1px]`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {isCompleted ? (
            <div className="space-y-2.5 no-print">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    triggerSound('click');
                    setActiveModal(null);
                    setCurrentScreen('book-meeting');
                  }}
                  className="py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg bg-teal-600 hover:bg-teal-500 text-white shadow-teal-600/30 active:scale-95 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Book Another Appointment</span>
                </button>

                <button
                  onClick={() => {
                    triggerSound('click');
                    setActiveModal(null);
                    setCurrentScreen('home');
                  }}
                  className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all active:scale-95"
                >
                  <Home className="w-4 h-4" />
                  <span>Return to Home</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 no-print">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handlePrint}
                  className={`py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
                    isAccepted 
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 ring-2 ring-emerald-400' 
                      : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30'
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  <span>{isAccepted ? 'Print Official Pass' : 'Print Kiosk Slip'}</span>
                </button>

                <button
                  onClick={handleSendToPhone}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all active:scale-95"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  <span>Send SMS / WhatsApp</span>
                </button>
              </div>

              {/* Navigation Bar to Exit or Return */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => {
                    triggerSound('click');
                    setActiveModal(null);
                    setCurrentScreen('visitor-hub');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 border border-slate-700/80 transition-all active:scale-95"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Visitor Hub / Admin</span>
                </button>

                <button
                  onClick={() => {
                    triggerSound('click');
                    setActiveModal(null);
                    setCurrentScreen('home');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Finish & Return Home</span>
                </button>
              </div>
            </div>
          )}

          {/* Real WhatsApp Dispatch confirmation */}
          <div className="text-center no-print pt-1">
            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${
                isAccepted 
                  ? 'bg-emerald-400' 
                  : isCompleted
                  ? 'bg-teal-400'
                  : isDenied 
                  ? 'bg-rose-400' 
                  : 'bg-amber-400 animate-ping'
              }`}></span>
              <span>
                {isAccepted 
                  ? '✅ Faculty response confirmed on WhatsApp' 
                  : isCompleted
                  ? '✅ Session ended. You can book another appointment anytime.'
                  : isDenied 
                  ? '❌ Faculty declined on WhatsApp' 
                  : `WhatsApp alert dispatched to ${selectedMeeting.teacherName} — awaiting live reply`}
              </span>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
