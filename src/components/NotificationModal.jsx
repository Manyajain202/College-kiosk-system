import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  X, 
  MessageSquare, 
  Mail, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Bell, 
  Send, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Sparkles,
  Smartphone,
  ExternalLink
} from 'lucide-react';

export const NotificationModal = () => {
  const { 
    activeModal, 
    setActiveModal, 
    lastNotification, 
    meetings, 
    updateMeetingStatus, 
    sendMeetingReminder,
    triggerSound,
    showToast
  } = useKiosk();

  const [activeTab, setActiveTab] = useState('whatsapp'); // 'whatsapp' | 'gmail'
  const [declineReason, setDeclineReason] = useState('');
  const [showDeclinePrompt, setShowDeclinePrompt] = useState(false);

  if (activeModal !== 'whatsapp-gmail-simulator') return null;

  // Find the meeting referenced
  const meeting = lastNotification?.meeting || (meetings.length > 0 ? meetings[0] : null);
  if (!meeting) return null;

  const teacher = lastNotification?.teacher || {
    name: meeting?.teacherName || "Faculty Member",
    whatsapp: meeting?.teacherWhatsapp || "+91 80 2661 0174",
    email: meeting?.teacherEmail || "faculty@bmsccm.ac.in",
    cabin: meeting?.cabin || "Faculty Block",
    department: meeting?.department || "Administration"
  };

  const isPending = meeting?.status === 'pending';
  const isAccepted = meeting?.status === 'accepted';
  const isDenied = meeting?.status === 'denied';

  const handleAccept = () => {
    triggerSound('success');
    if (meeting) {
      updateMeetingStatus(meeting.id, 'accepted');
    }
  };

  const handleDeclineSubmit = () => {
    triggerSound('error');
    if (meeting) {
      updateMeetingStatus(meeting.id, 'denied', declineReason || 'Engaged in unexpected laboratory work.');
      setShowDeclinePrompt(false);
    }
  };

  const handleReminder = (type) => {
    triggerSound('notify');
    if (meeting) {
      sendMeetingReminder(meeting.id, type);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden my-6">
        
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-md">
              <Smartphone className="w-5 h-5 font-bold" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Faculty Live Notification & Dispatch Simulator
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Live Dispatch
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Interactive preview of messages sent to teacher's WhatsApp & official Gmail
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal(null);
            }}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers: WhatsApp vs Gmail */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/50 px-6 py-2.5">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                triggerSound('click');
                setActiveTab('whatsapp');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'whatsapp'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Message</span>
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
            </button>

            <button
              onClick={() => {
                triggerSound('click');
                setActiveTab('gmail');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'gmail'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Gmail Notification</span>
              <span className="w-2 h-2 rounded-full bg-rose-300"></span>
            </button>
          </div>

          {/* Quick status pill */}
          {meeting && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Meeting Status:</span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                isAccepted ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                isDenied ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse'
              }`}>
                {meeting.status}
              </span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6">
          {!meeting ? (
            <div className="text-center py-12 text-slate-400">
              <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-base font-semibold">No recent meeting requests dispatched yet.</p>
              <p className="text-xs text-slate-500">Book a meeting through the kiosk to see WhatsApp & Gmail live preview.</p>
            </div>
          ) : (
            <>
              {/* WhatsApp View */}
              {activeTab === 'whatsapp' && (
                <div className="max-w-xl mx-auto bg-[#0b141a] rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden font-sans">
                  
                  {/* WhatsApp Header */}
                  <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between text-white border-b border-[#2a3942]">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold font-mono text-sm border-2 border-emerald-400">
                          {teacher.name ? teacher.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').substring(0, 2).toUpperCase() : 'FC'}
                        </div>
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#202c33]"></span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold leading-tight">{teacher.name}</p>
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                        </div>
                        <p className="text-[11px] text-emerald-400 font-medium">online • WhatsApp Business</p>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      {teacher.whatsapp || "+1 (555) 234-8890"}
                    </div>
                  </div>

                  {/* WhatsApp Chat Body */}
                  <div className="p-4 bg-[#0b141a] bg-opacity-95 space-y-4 max-h-[420px] overflow-y-auto">
                    
                    {/* Timestamp chip */}
                    <div className="text-center">
                      <span className="text-[11px] bg-[#182229] text-[#8696a0] px-3 py-1 rounded-lg">
                        Today • BMSCCM Smart Kiosk Dispatch
                      </span>
                    </div>

                    {/* Bot Message Bubble */}
                    <div className="flex flex-col items-start max-w-[90%]">
                      <div className="bg-[#202c33] text-[#e9edef] rounded-2xl rounded-tl-sm p-4 shadow-md border border-[#2a3942] space-y-3">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-700/60">
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                            BMSCCM Kiosk • New Meeting Booking
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          Hello <strong className="text-white">{teacher.name}</strong>, a visitor/student has submitted a consultation request at the entrance kiosk:
                        </p>

                        <div className="bg-[#111b21] p-3 rounded-xl border border-slate-800 text-xs space-y-1.5 font-mono">
                          <div className="flex justify-between">
                            <span className="text-slate-400">👤 Visitor:</span>
                            <span className="text-white font-semibold">{meeting.visitorName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">📞 Contact:</span>
                            <span className="text-blue-400">{meeting.visitorPhone}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">📅 Date:</span>
                            <span className="text-amber-300">{meeting.date}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">⏰ Slot:</span>
                            <span className="text-emerald-400 font-bold">{meeting.timeSlot} ({meeting.duration}m)</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">📍 Cabin:</span>
                            <span className="text-slate-300">{meeting.cabin}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-800 text-left">
                            <span className="text-slate-400">🎯 Purpose:</span>
                            <p className="text-slate-200 font-sans mt-0.5 italic">"{meeting.purpose}"</p>
                          </div>
                        </div>

                        {/* Interactive WhatsApp buttons: Accept / Deny */}
                        <div className="pt-2">
                          <p className="text-[11px] text-slate-400 mb-2 font-medium">
                            Please respond to update the visitor's kiosk pass:
                          </p>

                          {isPending && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={handleAccept}
                                className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                              >
                                <CheckCircle className="w-4 h-4" />
                                <span>ACCEPT MEETING</span>
                              </button>

                              <button
                                onClick={() => setShowDeclinePrompt(!showDeclinePrompt)}
                                className="w-full py-2.5 px-3 bg-rose-600/80 hover:bg-rose-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                              >
                                <XCircle className="w-4 h-4" />
                                <span>DENY / BUSY</span>
                              </button>
                            </div>
                          )}

                          {showDeclinePrompt && isPending && (
                            <div className="mt-3 p-3 bg-slate-900 rounded-xl border border-rose-500/40 space-y-2">
                              <label className="text-[11px] text-rose-300 font-semibold block">
                                Reason for Declining (sent to kiosk visitor):
                              </label>
                              <input
                                type="text"
                                value={declineReason}
                                onChange={(e) => setDeclineReason(e.target.value)}
                                placeholder="e.g. In urgent departmental meeting with Dean"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                              />
                              <div className="flex justify-end gap-2 pt-1">
                                <button
                                  onClick={() => setShowDeclinePrompt(false)}
                                  className="text-xs text-slate-400 hover:text-white px-2 py-1"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={handleDeclineSubmit}
                                  className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-rose-500"
                                >
                                  Confirm Decline
                                </button>
                              </div>
                            </div>
                          )}

                          {isAccepted && (
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center gap-2">
                              <CheckCircle className="w-4 h-4" />
                              <span>You ACCEPTED this meeting. Kiosk badge confirmed!</span>
                            </div>
                          )}

                          {isDenied && (
                            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-400 text-xs font-bold flex items-center gap-2">
                              <XCircle className="w-4 h-4" />
                              <span>You DECLINED this request. Reason: {meeting.statusReason || 'Engaged in other duties'}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-end gap-1 text-[10px] text-[#8696a0] pt-1">
                          <span>{meeting.createdAt ? new Date(meeting.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '11:42 AM'}</span>
                          <span className="text-cyan-400 font-bold">✓✓</span>
                        </div>
                      </div>
                    </div>

                    {/* Teacher's Simulated WhatsApp Reply */}
                    {(isAccepted || isDenied) && (
                      <div className="flex flex-col items-end">
                        <div className="bg-[#005c4b] text-[#e9edef] rounded-2xl rounded-tr-sm p-3 max-w-[80%] text-xs space-y-1 shadow">
                          <p className="font-medium">
                            {isAccepted 
                              ? `Meeting accepted for ${meeting.timeSlot}. Please send visitor to ${meeting.cabin}.` 
                              : `Declined: ${meeting.statusReason || 'Unable to take appointments currently.'}`}
                          </p>
                          <div className="flex items-center justify-end gap-1 text-[10px] text-[#8696a0]">
                            <span>Just now</span>
                            <span className="text-cyan-400">✓✓</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Reminder Bubbles if sent */}
                    {meeting.remindersSent && meeting.remindersSent.length > 1 && (
                      <div className="flex flex-col items-start max-w-[90%]">
                        <div className="bg-[#202c33] text-[#e9edef] rounded-2xl rounded-tl-sm p-3 border border-amber-500/30 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                            <Bell className="w-3.5 h-3.5 animate-bounce" />
                            <span>Automated Meeting Reminder</span>
                          </div>
                          <p className="text-slate-300">
                            Reminder: Your appointment with <strong>{meeting.visitorName}</strong> begins in {meeting.remindersSent.includes('15m_before') ? '15 minutes' : 'shortly'} at {meeting.cabin}.
                          </p>
                          <div className="flex items-center justify-end text-[10px] text-[#8696a0]">
                            <span>Just now</span>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* WhatsApp Footer: Quick trigger reminder */}
                  <div className="bg-[#202c33] px-4 py-3 border-t border-[#2a3942] flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">Simulate Upcoming Reminder:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReminder('1hr_before')}
                        className="text-xs bg-slate-800 hover:bg-slate-700 text-blue-300 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>1 Hour Prior</span>
                      </button>
                      <button
                        onClick={() => handleReminder('15m_before')}
                        className="text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-3 py-1.5 rounded-lg border border-amber-500/40 font-bold flex items-center gap-1"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>15 Mins Prior</span>
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* Gmail View */}
              {activeTab === 'gmail' && (
                <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden font-sans">
                  
                  {/* Gmail Top Bar */}
                  <div className="bg-slate-950 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center text-white font-bold text-sm shadow">
                        M
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white leading-tight">Google Workspace Mail</p>
                        <p className="text-[11px] text-slate-400">To: {teacher.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">Inbox • Kiosk Alert</span>
                  </div>

                  {/* Email Body */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h4 className="text-base font-bold text-white">
                        [BMSCCM Kiosk Meeting Request] {meeting.visitorName} • {meeting.date} ({meeting.timeSlot})
                      </h4>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                        <span className="font-semibold text-slate-200">From: BMSCCM Kiosk Gateway</span>
                        <span>&lt;kiosk-dispatch@bmsccm.ac.in&gt;</span>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                          BMS COLLEGE OF COMMERCE AND MANAGEMENT
                        </span>
                        <span className="text-xs text-amber-400 font-mono font-bold">
                          Pass #{meeting.passCode || 'BMS-9021'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300">
                        A visitor has booked a <strong>{meeting.duration}-minute in-person consultation</strong> with you. Details are summarized below:
                      </p>

                      <div className="grid grid-cols-2 gap-3 text-xs bg-slate-900 p-3 rounded-lg border border-slate-800">
                        <div>
                          <p className="text-slate-400">Visitor Name</p>
                          <p className="font-semibold text-white">{meeting.visitorName}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Contact Number</p>
                          <p className="font-semibold text-blue-400">{meeting.visitorPhone}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Meeting Date & Time</p>
                          <p className="font-semibold text-emerald-400">{meeting.date} @ {meeting.timeSlot}</p>
                        </div>
                        <div>
                          <p className="text-slate-400">Designated Venue</p>
                          <p className="font-semibold text-slate-300">{meeting.cabin}</p>
                        </div>
                      </div>

                      <div className="text-xs bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                        <p className="text-slate-400 font-medium">Stated Purpose / Inquiry:</p>
                        <p className="text-slate-200 font-medium mt-1">"{meeting.purpose}"</p>
                      </div>

                      {/* Google Calendar Style RSVP Buttons */}
                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-400">Will you be available in your cabin?</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleAccept}
                            disabled={isAccepted}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                              isAccepted 
                                ? 'bg-emerald-600 text-white' 
                                : 'bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white border border-emerald-500/40'
                            }`}
                          >
                            {isAccepted ? '✓ Accepted' : 'Yes, Accept'}
                          </button>
                          <button
                            onClick={() => {
                              updateMeetingStatus(meeting.id, 'denied', 'Unavailable during requested slot.');
                            }}
                            disabled={isDenied}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                              isDenied 
                                ? 'bg-rose-600 text-white' 
                                : 'bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40'
                            }`}
                          >
                            {isDenied ? '✕ Declined' : 'Decline'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 italic">
                      * Automated notification dispatched via the BMSCCM Campus Entrance Kiosk Terminal. Continuous reminders will be delivered prior to scheduled time.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Bottom Close */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Simulated live push notification delivered in real-time.
          </p>
          <button
            onClick={() => {
              triggerSound('click');
              setActiveModal(null);
            }}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            Close Notification Preview
          </button>
        </div>

      </div>
    </div>
  );
};
