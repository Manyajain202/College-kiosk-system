import React, { useState, useEffect } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  FileText, 
  Building2, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  ArrowLeft, 
  Send, 
  Sparkles, 
  ShieldCheck, 
  Info,
  MapPin,
  CalendarCheck2,
  Mail,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const BookMeetingModule = () => {
  const { 
    visitorSession, 
    facultyList, 
    departments, 
    checkSlotAvailability, 
    bookMeeting, 
    setCurrentScreen, 
    triggerSound, 
    showToast,
    setActiveModal,
    isServerConnected
  } = useKiosk();

  // Form State
  const [visitorName, setVisitorName] = useState(visitorSession?.name || '');
  const [visitorPhone, setVisitorPhone] = useState(visitorSession?.phone || '');
  const [purpose, setPurpose] = useState(visitorSession?.purpose || '');
  
  const [selectedDepartment, setSelectedDepartment] = useState(departments[0]);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  
  // Date selection (default today)
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  
  // Duration: 15 or 30 mins
  const [duration, setDuration] = useState(30);
  
  // Selected time slot
  const [selectedSlot, setSelectedSlot] = useState('11:00 - 11:30');

  // Helper to reliably extract unique teacher identifier
  const getTeacherId = (t) => t?.id || t?._id || t?.email || t?.name;

  // Filter teachers strictly by selected department (supporting legacy Administration under Principal)
  const departmentTeachers = facultyList.filter(f =>
    f.department === selectedDepartment ||
    (selectedDepartment === 'Principal' && f.department === 'Administration')
  );

  // Default selected teacher - selects only if current selection is invalid or not in department
  useEffect(() => {
    if (departmentTeachers.length > 0) {
      const exists = departmentTeachers.some(f => getTeacherId(f) === selectedTeacherId);
      if (!selectedTeacherId || !exists) {
        setSelectedTeacherId(getTeacherId(departmentTeachers[0]));
      }
    }
  }, [selectedDepartment, facultyList]);

  const currentTeacher = facultyList.find(f => getTeacherId(f) === selectedTeacherId);

  // Helper for faculty initials badge
  const getInitials = (name) => {
    if (!name) return 'FC';
    return name
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
      .split(' ')
      .map(part => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  // Official BMSCCM Appointment Hours are strictly 10:00 AM to 04:00 PM (10:00 to 16:00)
  const generateSlots = () => {
    if (duration === 15) {
      return [
        '10:00 - 10:15', '10:15 - 10:30', '10:30 - 10:45', '10:45 - 11:00',
        '11:00 - 11:15', '11:15 - 11:30', '11:30 - 11:45', '11:45 - 12:00',
        '12:00 - 12:15', '12:15 - 12:30', '12:30 - 12:45', '12:45 - 13:00',
        '13:00 - 13:15', '13:15 - 13:30',
        '14:00 - 14:15', '14:15 - 14:30', '14:30 - 14:45', '14:45 - 15:00',
        '15:00 - 15:15', '15:15 - 15:30', '15:30 - 15:45', '15:45 - 16:00'
      ];
    }
    return [
      '10:00 - 10:30', '10:30 - 11:00',
      '11:00 - 11:30', '11:30 - 12:00',
      '12:00 - 12:30', '12:30 - 13:00',
      '13:00 - 13:30',
      '14:00 - 14:30', '14:30 - 15:00',
      '15:00 - 15:30', '15:30 - 16:00'
    ];
  };

  // Helper to test if a slot has already passed for a given date
  const isSlotPast = (slotStr, dateStr) => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
    const currentDay = String(now.getDate()).padStart(2, '0');
    const currentDateStr = `${currentYear}-${currentMonth}-${currentDay}`;

    if (dateStr < currentDateStr) return true;
    if (dateStr > currentDateStr) return false;

    // Same day: check if start time of slot is <= current time
    const [startTime] = (slotStr || '').split('-');
    let [hours, minutes] = (startTime || '').trim().split(':').map(Number);
    if (!isNaN(hours) && hours < 8) hours += 12; // 1, 2, 3, 4, 5 are PM in college hours
    const slotMinutes = (hours || 0) * 60 + (minutes || 0);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return slotMinutes <= currentMinutes;
  };

  const rawSlots = generateSlots();
  // Filter out past slots when booking for today so they do not show
  const slots = selectedDate === todayStr 
    ? rawSlots.filter(s => !isSlotPast(s, selectedDate))
    : rawSlots;

  // Auto-select first available upcoming slot
  useEffect(() => {
    if (slots.length > 0) {
      if (!selectedSlot || !slots.includes(selectedSlot)) {
        setSelectedSlot(slots[0]);
      }
    } else {
      setSelectedSlot('');
    }
  }, [selectedDate, duration, slots]);

  // Validate active selection
  const availability = (selectedTeacherId && selectedSlot) 
    ? checkSlotAvailability(selectedTeacherId, selectedDate, selectedSlot)
    : { available: false, reason: slots.length === 0 ? "All appointment slots for today have concluded. Please select tomorrow or an upcoming date." : "Select a teacher and valid time slot" };

  // Get day of week for selected date
  const dateObj = new Date(selectedDate);
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayName = dayNames[dateObj.getDay()];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!visitorName.trim()) {
      showToast('Please enter visitor name.', 'error');
      return;
    }
    if (!visitorPhone.trim()) {
      showToast('Please enter contact number.', 'error');
      return;
    }
    if (!purpose.trim()) {
      showToast('Please enter purpose of meeting.', 'error');
      return;
    }

    if (!selectedSlot || isSlotPast(selectedSlot, selectedDate)) {
      showToast('Please select a valid upcoming consultation time slot.', 'error');
      return;
    }

    if (!availability.available) {
      showToast(`Selected slot is unavailable: ${availability.reason}`, 'error');
      return;
    }

    triggerSound('success');

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}

    const meeting = bookMeeting({
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      purpose: purpose.trim(),
      department: selectedDepartment,
      teacherId: selectedTeacherId,
      teacherEmail: currentTeacher?.email || "",
      teacherWhatsapp: currentTeacher?.whatsapp || currentTeacher?.phone,
      date: selectedDate,
      timeSlot: selectedSlot,
      duration
    });

    showToast(`Registering appointment with ${currentTeacher?.name}...`, 'info');
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Top Breadcrumb & Navigation */}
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

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] border ${
            isServerConnected
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
          }`}>
            {isServerConnected ? '● Server Online' : '● Server Offline (Check Admin Settings)'}
          </span>
          <span className="hidden sm:inline">Kiosk Module 01: <strong className="text-blue-400">Book a Meeting</strong></span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Visitor Details + Selection */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md">
            
            <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <CalendarCheck2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Book an In-Person Faculty Appointment</h2>
                <p className="text-xs text-slate-400">
                  Select department, choose faculty, check timetable slot availability (15–30m) & dispatch notifications
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              
              {/* Row 1: Visitor Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    <span>Visitor / Student Name</span>
                  </label>
                  <input
                    type="text"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-blue-400" />
                    <span>Phone Number</span>
                  </label>
                  <input
                    type="tel"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="e.g. +1 (555) 000-0000"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 outline-none font-mono"
                    required
                  />
                </div>
              </div>

              {/* Purpose of Meeting */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>Purpose of Meeting / Inquiry</span>
                </label>
                <textarea
                  rows={2}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Specify discussion topic (e.g. Academic grading, Capstone advice, Admission documents...)"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl p-3 text-xs text-white placeholder-slate-600 outline-none resize-none"
                  required
                />
              </div>

              {/* Department Selection */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Select Academic Department</span>
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => {
                    triggerSound('click');
                    setSelectedDepartment(e.target.value);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept} className="bg-slate-900 text-white">
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Teacher Selection - Clean Typography Cards (NO pictures) */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                  Select Faculty Member ({departmentTeachers.length} available in this department)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto p-1">
                  {departmentTeachers.map((teacher) => {
                    const tId = getTeacherId(teacher);
                    const isSelected = Boolean(selectedTeacherId && tId === selectedTeacherId);
                    const isAvail = teacher.status === "Available in Cabin";
                    return (
                      <div
                        key={tId}
                        onClick={() => {
                          triggerSound('click');
                          setSelectedTeacherId(tId);
                        }}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-500 text-white shadow-md ring-2 ring-blue-500/50'
                            : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white font-bold font-mono text-xs border border-blue-400/40 shrink-0">
                          {getInitials(teacher.name)}
                        </div>
                        <div className="overflow-hidden flex-1">
                          <p className="text-xs font-bold truncate leading-tight">{teacher.name}</p>
                          <p className="text-[10px] text-blue-400 truncate">{teacher.designation}</p>
                          <div className="flex items-center justify-between gap-1.5 mt-1">
                            <span className={`text-[9px] font-semibold flex items-center gap-1 ${
                              isAvail ? 'text-emerald-400' :
                              teacher.status === 'On Leave' ? 'text-slate-500' : 'text-amber-400'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                isAvail ? 'bg-emerald-400 animate-pulse' :
                                teacher.status === 'On Leave' ? 'bg-slate-500' : 'bg-amber-400'
                              }`}></span>
                              <span>{teacher.status}</span>
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">{teacher.phone.split(' ')[0]}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Date & Duration Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    <span>Appointment Date</span>
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={selectedDate}
                    onChange={(e) => {
                      triggerSound('click');
                      setSelectedDate(e.target.value);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Day: <strong className="text-amber-400">{dayName}</strong>
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span>Slot Duration</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[15, 30].map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => {
                          triggerSound('click');
                          setDuration(dur);
                        }}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                          duration === dur
                            ? 'bg-blue-600 text-white border-blue-400 shadow'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {dur} Minutes
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Time Slots Grid (15 or 30 min intervals) */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Select Consultation Time Slot (10:00 AM – 04:00 PM)</span>
                  <span className="text-[10px] text-blue-400 font-mono font-semibold">Strict Faculty Hours</span>
                </label>
                {slots.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <p className="font-bold">All Consultation Slots for Today Have Passed</p>
                      <p className="text-slate-300 text-[11px] mt-0.5">
                        Consultation hours are strictly 10:00 AM – 04:00 PM. Please select tomorrow or an upcoming date to schedule your appointment.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
                    {slots.map((slot) => {
                      const isSelected = selectedSlot === slot;
                      const check = selectedTeacherId ? checkSlotAvailability(selectedTeacherId, selectedDate, slot) : { available: true };
                      const isSlotAvail = check.available;

                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            triggerSound('click');
                            setSelectedSlot(slot);
                          }}
                          className={`py-2 px-1.5 rounded-xl text-[11px] font-mono font-bold transition-all border flex flex-col items-center justify-center gap-0.5 ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-400 shadow-lg scale-105'
                              : isSlotAvail
                              ? 'bg-slate-950 text-slate-200 border-slate-800 hover:border-blue-500/50'
                              : 'bg-slate-950/40 text-slate-500 border-rose-900/40 line-through opacity-60'
                          }`}
                        >
                          <span>{slot}</span>
                          <span className={`text-[9px] font-sans font-semibold ${
                            isSelected ? 'text-amber-200' : isSlotAvail ? 'text-emerald-400' : 'text-rose-400'
                          }`}>
                            {isSlotAvail ? 'Available' : 'Busy'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Real-time Timetable Availability Feedback Banner */}
              <div className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                availability.available
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                {availability.available ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="text-xs">
                  <p className="font-bold">
                    {availability.available ? 'Slot Confirmed Available!' : 'Slot Unavailable / Timetable Conflict'}
                  </p>
                  <p className="text-slate-300 text-[11px] mt-0.5">
                    {availability.available
                      ? `${currentTeacher?.name} is free at ${selectedSlot} on ${dayName}. Meeting dispatch will trigger instant WhatsApp/Gmail alerts.`
                      : availability.reason}
                  </p>
                </div>
              </div>

              {/* Submit Meeting Booking */}
              <button
                type="submit"
                disabled={!availability.available || !selectedSlot}
                className={`w-full py-3.5 px-6 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-xl transition-all ${
                  availability.available && selectedSlot
                    ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/30 hover:scale-[1.01] active:scale-[0.99]'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>Dispatch Request to Teacher's WhatsApp & Gmail</span>
              </button>

            </form>

          </div>
        </div>

        {/* Right Panel: Teacher Profile & Live Day Timetable Inspector */}
        <div className="lg:col-span-5 space-y-6">
          
          {currentTeacher && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-900 border border-blue-400/40 flex items-center justify-center text-white font-extrabold font-mono text-lg shadow-md shrink-0">
                  {getInitials(currentTeacher.name)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{currentTeacher.name}</h3>
                  <p className="text-xs text-blue-400 font-medium">{currentTeacher.designation}</p>
                  <p className="text-[11px] text-slate-400">{currentTeacher.department}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      currentTeacher.status === 'Available in Cabin' ? 'bg-emerald-400 animate-pulse' :
                      currentTeacher.status === 'On Leave' ? 'bg-slate-500' : 'bg-amber-400'
                    }`}></span>
                    <span className="text-xs font-bold text-slate-200">{currentTeacher.status}</span>
                  </div>
                </div>
              </div>

              {/* Contact Details */}
              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 text-xs space-y-2 font-mono">
                <div className="flex items-center justify-between text-slate-300">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{currentTeacher.phone}</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-sans">WhatsApp</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300 truncate">
                  <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">{currentTeacher.email}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-300 pt-1 border-t border-slate-800/80 font-sans">
                  <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span className="font-semibold text-white">{currentTeacher.cabin}</span>
                </div>
              </div>

              {/* Weekly Timetable Preview for Selected Day */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span>{dayName}'s Schedule</span>
                  </span>
                  <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                    Live Sync
                  </span>
                </div>

                <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                  {currentTeacher.timetable && currentTeacher.timetable[dayName] ? (
                    currentTeacher.timetable[dayName].map((slot, idx) => {
                      const isLecture = slot.status === 'lecture';
                      const isLab = slot.status === 'lab';
                      const isLunch = slot.status === 'lunch';
                      const isOfficeHours = slot.status === 'office_hours';
                      const isFree = slot.status === 'free';

                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                            isLecture ? 'bg-rose-950/30 border-rose-900/40 text-rose-200' :
                            isLab ? 'bg-purple-950/30 border-purple-900/40 text-purple-200' :
                            isLunch ? 'bg-slate-950 border-slate-800 text-slate-500' :
                            isOfficeHours ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-200 font-semibold' :
                            isFree ? 'bg-blue-950/30 border-blue-900/40 text-blue-200' :
                            'bg-amber-950/30 border-amber-900/40 text-amber-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-slate-300">{slot.time}</span>
                            <span className="truncate max-w-[170px] text-[11px]">{slot.title}</span>
                          </div>

                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            isOfficeHours ? 'bg-emerald-500/20 text-emerald-400' :
                            isFree ? 'bg-blue-500/20 text-blue-400' :
                            isLecture ? 'bg-rose-500/20 text-rose-400' :
                            isLab ? 'bg-purple-500/20 text-purple-400' :
                            isLunch ? 'bg-slate-800 text-slate-400' :
                            'bg-amber-500/20 text-amber-400'
                          }`}>
                            {slot.status.replace('_', ' ')}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-slate-500 py-3 text-center">No schedule found for this day.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          <div className="p-4 bg-gradient-to-br from-slate-900 to-blue-950/60 rounded-3xl border border-blue-900/40 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-blue-300 font-bold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Simulated WhatsApp & Gmail Alerts</span>
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Upon booking, the kiosk delivers an instant alert to <strong>{currentTeacher?.name}'s WhatsApp ({currentTeacher?.phone}) & Gmail ({currentTeacher?.email})</strong>, where they can click Accept or Deny. Continuous scheduled reminders fire 15m prior.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};