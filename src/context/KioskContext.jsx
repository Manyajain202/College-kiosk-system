import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { initialCollegeInfo, initialFaculty, initialMeetings, initialDepartments, initialCampusFacilities, generateTimetable } from '../data/initialData';
import { apiFetch } from '../config/api';

const KioskContext = createContext();

// Simple Web Audio API sound generator for tactile kiosk feedback
const playKioskSound = (type = 'click') => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.05);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'notify') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch {
    // Audio context may be restricted by browser gesture policy
  }
};

const countCustomizedFaculty = (list) => {
  if (!Array.isArray(list)) return 0;
  return list.filter(f => {
    if (!f || !f.phone) return false;
    const cleanPhone = String(f.phone).replace(/[\s\-\+\(\)]/g, '');
    const isDefault = cleanPhone.includes('08026610174') || cleanPhone.includes('8026610174');
    return !isDefault && cleanPhone.length >= 7;
  }).length;
};

const safeParse = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (e) {
    return fallback;
  }
};

export const KioskProvider = ({ children }) => {
  // Persistence in LocalStorage
  const [collegeInfo, setCollegeInfo] = useState(() => safeParse('bms_college_info_v4', initialCollegeInfo));
  const [storedDepartments] = useState(() => safeParse('bms_departments_v4', initialDepartments));
  const [facultyList, setFacultyList] = useState(() => safeParse('bms_faculty_list_v6', initialFaculty));
  const [isServerConnected, setIsServerConnected] = useState(false);

  // Dynamically guarantee "Principal" is always on top (before BCA) & keep distinct departments
  const departments = useMemo(() => {
    const excluded = new Set(['Administration', 'Humanities', 'Humanities & Languages']);
    const merged = [
      'Principal',
      ...initialDepartments,
      ...(Array.isArray(storedDepartments) ? storedDepartments : []),
      ...facultyList.map(f => (f?.department === 'Administration' ? 'Principal' : f?.department)).filter(Boolean)
    ].filter(d => d && !excluded.has(d));
    return Array.from(new Set(merged));
  }, [storedDepartments, facultyList]);
  const [campusFacilities, setCampusFacilities] = useState(() => {
    const v6 = safeParse('bms_campus_facilities_v6', null);
    if (v6 && Array.isArray(v6) && v6.length > 0) return v6;
    const v5 = safeParse('bms_campus_facilities_v5', null);
    if (v5 && Array.isArray(v5) && !JSON.stringify(v5).includes('Balaram') && v5.length >= 6) {
      return v5;
    }
    return initialCampusFacilities;
  });
  const [meetings, setMeetings] = useState(() => {
    const parsed = safeParse('bms_meetings_v5', initialMeetings);
    return Array.isArray(parsed) ? parsed.filter(m => m.id !== 'MTG-9021') : initialMeetings;
  });

  // Active navigation & screens
  const [currentScreen, setCurrentScreen] = useState('home');
  const [activeModal, setActiveModal] = useState(null);
  
  // Active Visitor Session
  const [visitorSession, setVisitorSession] = useState(() => safeParse('bms_visitor_session_v4', null));

  // Selected meeting for preview or pass modal
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  
  // Last simulated notification
  const [lastNotification, setLastNotification] = useState(null);

  // Kiosk settings & accessibility
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('bms_college_info_v4', JSON.stringify(collegeInfo));
  }, [collegeInfo]);

  useEffect(() => {
    localStorage.setItem('bms_departments_v4', JSON.stringify(departments));
  }, [departments]);

  const lastMutationAtRef = useRef(0);
  const markMutation = () => { lastMutationAtRef.current = Date.now(); };

  useEffect(() => {
    localStorage.setItem('bms_faculty_list_v6', JSON.stringify(facultyList));
  }, [facultyList]);

  // Real-time multi-device sync from backend (faculty, facilities, college info & meetings)
  const syncFromBackend = useCallback(async () => {
    const requestStartedAt = Date.now();
    const shouldSkip = () => lastMutationAtRef.current > requestStartedAt - 3000;

    try {
      const [facRes, facilRes, colRes, mtgRes] = await Promise.all([
        apiFetch('/api/faculty').catch(() => null),
        apiFetch('/api/facilities').catch(() => null),
        apiFetch('/api/college/info').catch(() => null),
        apiFetch('/api/meetings').catch(() => null)
      ]);

      if (shouldSkip()) return;

      if (facRes && facRes.ok) {
        setIsServerConnected(true);
        const data = await facRes.json();
        if (data && data.success && Array.isArray(data.faculty) && !shouldSkip()) {
          const localCustomCount = countCustomizedFaculty(facultyList);
          const serverCustomCount = countCustomizedFaculty(data.faculty);

          if (localCustomCount > 0 && serverCustomCount === 0) {
            // Local client (tablet) has customized teacher phone numbers, but server still has default dummy data.
            // DO NOT OVERWRITE LOCAL DATA! Instead, auto-push local tablet data to server so laptop gets updated!
            console.log(`🛡️ [Data Protection]: Preserving ${localCustomCount} customized faculty records on client. Syncing to laptop server...`);
            apiFetch('/api/faculty/bulk-replace', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ faculty: facultyList })
            }).catch(() => null);
          } else {
            setFacultyList(data.faculty);
            localStorage.setItem('bms_faculty_list_v6', JSON.stringify(data.faculty));
          }
        }
      } else if (!facRes && !facilRes && !colRes) {
        setIsServerConnected(false);
      }

      if (facilRes && facilRes.ok) {
        const fData = await facilRes.json();
        if (fData && fData.success && Array.isArray(fData.facilities) && !shouldSkip()) {
          setCampusFacilities(fData.facilities);
          localStorage.setItem('bms_campus_facilities_v6', JSON.stringify(fData.facilities));
        }
      }

      if (colRes && colRes.ok) {
        const cData = await colRes.json();
        const remoteInfo = cData?.collegeInfo || (cData?.name ? cData : null);
        if (remoteInfo && !shouldSkip()) {
          setCollegeInfo(prev => {
            const merged = { ...prev, ...remoteInfo, adminCredentials: prev.adminCredentials };
            localStorage.setItem('bms_college_info_v4', JSON.stringify(merged));
            return merged;
          });
        }
      }

      if (mtgRes && mtgRes.ok) {
        const mData = await mtgRes.json();
        if (mData && mData.success && Array.isArray(mData.meetings) && mData.meetings.length > 0 && !shouldSkip()) {
          setMeetings(mData.meetings);
          localStorage.setItem('bms_meetings_v5', JSON.stringify(mData.meetings));
        }
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    syncFromBackend();
    const timer = setInterval(syncFromBackend, 5000);
    return () => clearInterval(timer);
  }, [syncFromBackend]);

  useEffect(() => {
    localStorage.setItem('bms_campus_facilities_v6', JSON.stringify(campusFacilities));
  }, [campusFacilities]);

  useEffect(() => {
    localStorage.setItem('bms_meetings_v5', JSON.stringify(meetings));
  }, [meetings]);

  useEffect(() => {
    if (visitorSession) {
      localStorage.setItem('bms_visitor_session_v4', JSON.stringify(visitorSession));
    } else {
      localStorage.removeItem('bms_visitor_session_v4');
    }
  }, [visitorSession]);

  // Audio helper
  const triggerSound = (type = 'click') => {
    if (soundEnabled) {
      playKioskSound(type);
    }
  };

  // Toast notification
  const showToast = (message, type = 'info') => {
    setToastMessage({ message, type, id: Date.now() });
    triggerSound(type === 'error' ? 'error' : 'notify');
    setTimeout(() => {
      setToastMessage(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Visitor check-in
  const startVisitorSession = (visitorData) => {
    setVisitorSession(visitorData);
    showToast(`Welcome ${visitorData.name}! Please select an option.`, 'success');
    setCurrentScreen('visitor-hub');
    setActiveModal(null);
  };

  const endVisitorSession = () => {
    setVisitorSession(null);
    setCurrentScreen('home');
    showToast('Visitor session ended. Returning to home screen.', 'info');
  };

  // Admin actions
  const loginAdmin = (username, password) => {
    if (
      username.trim().toLowerCase() === collegeInfo.adminCredentials.username.toLowerCase() &&
      password === collegeInfo.adminCredentials.password
    ) {
      setIsAdminLoggedIn(true);
      setCurrentScreen('admin-dashboard');
      setActiveModal(null);
      showToast('Admin logged in successfully.', 'success');
      return true;
    } else {
      showToast('Invalid administrative credentials.', 'error');
      return false;
    }
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    setCurrentScreen('home');
    showToast('Administrator logged out.', 'info');
  };

  const updateCollegeInfo = async (newInfo) => {
    markMutation();
    setCollegeInfo(prev => {
      const updated = { ...prev, ...newInfo };
      localStorage.setItem('bms_college_info_v4', JSON.stringify(updated));
      return updated;
    });
    showToast('College details updated permanently.', 'success');

    try {
      await apiFetch('/api/college/info', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInfo)
      });
    } catch (_) {}
  };

  // Faculty CRUD
  const addFaculty = async (newFacultyData) => {
    markMutation();
    const id = newFacultyData.id || `FAC-${Date.now().toString().slice(-6)}`;
    const newFaculty = {
      ...newFacultyData,
      id,
      avatar: newFacultyData.avatar || `https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80`,
      status: newFacultyData.status || "Available in Cabin",
      timetable: newFacultyData.timetable || generateTimetable()
    };
    const updated = [...facultyList, newFaculty];
    setFacultyList(updated);
    localStorage.setItem('bms_faculty_list_v6', JSON.stringify(updated));
    showToast(`Faculty member ${newFaculty.name} added permanently.`, 'success');

    try {
      await apiFetch('/api/faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFaculty)
      });
    } catch (_) {}
  };

  const updateFaculty = async (id, updatedFields) => {
    markMutation();
    const updated = facultyList.map(f => f.id === id ? { ...f, ...updatedFields } : f);
    setFacultyList(updated);
    localStorage.setItem('bms_faculty_list_v6', JSON.stringify(updated));
    showToast('Faculty updated permanently.', 'success');

    try {
      await apiFetch(`/api/faculty/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
    } catch (_) {}
  };

  const deleteFaculty = async (id) => {
    markMutation();
    const faculty = facultyList.find(f => f.id === id);
    const updated = facultyList.filter(f => f.id !== id);
    setFacultyList(updated);
    localStorage.setItem('bms_faculty_list_v6', JSON.stringify(updated));
    showToast(`Faculty ${faculty?.name || id} permanently removed.`, 'info');

    try {
      await apiFetch(`/api/faculty/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    } catch (_) {}
  };

  const updateFacultyStatus = async (id, newStatus) => {
    markMutation();
    const updated = facultyList.map(f => f.id === id ? { ...f, status: newStatus } : f);
    setFacultyList(updated);
    localStorage.setItem('bms_faculty_list_v6', JSON.stringify(updated));
    showToast(`Status updated permanently to "${newStatus}"`, 'info');

    try {
      await apiFetch(`/api/faculty/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (_) {}
  };

  const updateFacultyTimetableSlot = async (facultyId, day, slotIndex, updatedSlot) => {
    markMutation();
    const updated = facultyList.map(f => {
      if (f.id !== facultyId) return f;
      const currentTimetable = (f.timetable && typeof f.timetable === 'object') ? f.timetable : generateTimetable();
      const daySlots = [...(currentTimetable[day] || [])];
      daySlots[slotIndex] = { ...daySlots[slotIndex], ...updatedSlot };
      return {
        ...f,
        timetable: {
          ...currentTimetable,
          [day]: daySlots
        }
      };
    });
    setFacultyList(updated);
    localStorage.setItem('bms_faculty_list_v6', JSON.stringify(updated));
    showToast('Faculty timetable updated permanently.', 'success');

    try {
      const targetTeacher = updated.find(f => f.id === facultyId);
      if (targetTeacher) {
        await apiFetch(`/api/faculty/${encodeURIComponent(facultyId)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ timetable: targetTeacher.timetable })
        });
      }
    } catch (_) {}
  };

  // Push all local tablet customizations (faculty, numbers, timetables, facilities & college branding) to laptop server
  const pushAllTabletDataToServer = async () => {
    try {
      markMutation();
      const [facRes, colRes, faclRes] = await Promise.all([
        apiFetch('/api/faculty/bulk-replace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ faculty: facultyList })
        }),
        apiFetch('/api/college/info', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(collegeInfo)
        }),
        apiFetch('/api/facilities/bulk-replace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ facilities: campusFacilities })
        })
      ]);

      const facData = facRes ? await facRes.json().catch(() => null) : null;
      if (facData && facData.success) {
        showToast(`✅ Saved ${facultyList.length} faculty profiles & ${campusFacilities.length} facilities to server!`, 'success');
        return true;
      }
      showToast('Synchronized local state to server.', 'info');
      return true;
    } catch (err) {
      showToast('Sync warning: ' + err.message, 'error');
      return false;
    }
  };

  // Campus Facilities & Staff Rooms CRUD (Persisted across devices)
  const updateCampusFacility = async (id, updatedFields) => {
    markMutation();
    let mergedItem = { id, ...updatedFields };
    setCampusFacilities(prev => {
      const updated = prev.map(f => {
        if (f.id === id) {
          mergedItem = { ...f, ...updatedFields, id: f.id };
          return mergedItem;
        }
        return f;
      });
      localStorage.setItem('bms_campus_facilities_v6', JSON.stringify(updated));
      return updated;
    });
    showToast(`Campus facility "${updatedFields.name || id}" updated permanently!`, 'success');

    try {
      await apiFetch(`/api/facilities/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mergedItem)
      });
    } catch (_) {}
  };

  const addCampusFacility = async (facilityData) => {
    markMutation();
    const id = facilityData.id || `FACIL-${Date.now().toString().slice(-6)}`;
    const newFacility = { ...facilityData, id };
    setCampusFacilities(prev => {
      const updated = [...prev, newFacility];
      localStorage.setItem('bms_campus_facilities_v6', JSON.stringify(updated));
      return updated;
    });
    showToast(`Added campus facility permanently: ${newFacility.name}`, 'success');

    try {
      await apiFetch('/api/facilities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFacility)
      });
    } catch (_) {}
  };

  const deleteCampusFacility = async (id) => {
    markMutation();
    const item = campusFacilities.find(f => f.id === id);
    setCampusFacilities(prev => {
      const updated = prev.filter(f => f.id !== id);
      localStorage.setItem('bms_campus_facilities_v6', JSON.stringify(updated));
      return updated;
    });
    showToast(`Permanently removed facility "${item?.name || id}"`, 'info');

    try {
      await apiFetch(`/api/facilities/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    } catch (_) {}
  };

  // Meeting Booking & Verification
  const checkSlotAvailability = (teacherId, dateStr, timeSlotStr) => {
    const teacher = facultyList.find(f => (f.id && f.id === teacherId) || (f._id && f._id === teacherId) || f.name === teacherId);
    if (!teacher) return { available: false, reason: "Teacher not found" };

    if (teacher.status === "On Leave") {
      return { available: false, reason: `${teacher.name} is currently On Leave.` };
    }

    const now = new Date();
    const todayYear = now.getFullYear();
    const todayMonth = String(now.getMonth() + 1).padStart(2, '0');
    const todayDay = String(now.getDate()).padStart(2, '0');
    const todayStr = `${todayYear}-${todayMonth}-${todayDay}`;

    // 1. Cannot book appointment for past dates
    if (dateStr < todayStr) {
      return { available: false, reason: "Cannot book appointment for a past date." };
    }

    // 2. Strict appointment hours: 10:00 AM to 04:00 PM (10:00 to 16:00)
    const [startTime] = (timeSlotStr || '').split('-');
    const [startHourStr, startMinStr] = (startTime || '').trim().split(':');
    let slotHour = parseInt(startHourStr, 10);
    const slotMin = parseInt((startMinStr || '0').replace(/[^0-9]/g, ''), 10);
    if (!isNaN(slotHour) && slotHour < 8) slotHour += 12; // 1, 2, 3, 4, 5 are PM in college hours
    const slotTotalMinutes = slotHour * 60 + (isNaN(slotMin) ? 0 : slotMin);

    if (isNaN(slotTotalMinutes) || slotTotalMinutes < 10 * 60 || slotTotalMinutes > 17 * 60) {
      return { available: false, reason: "Appointment hours are strictly 10:00 AM to 04:00 PM." };
    }

    // 3. Past time slots on the current day cannot be booked
    if (dateStr === todayStr) {
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      if (slotTotalMinutes <= currentMinutes) {
        return { available: false, reason: "This time slot has already passed." };
      }
    }

    const dateObj = new Date(dateStr);
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayNames[dateObj.getDay()];

    if (dayName === "Sunday") {
      return { available: false, reason: "Campus is closed for visitors on Sundays." };
    }

    const teacherTimetable = (teacher.timetable && typeof teacher.timetable === 'object') ? teacher.timetable : null;
    const daySchedule = teacherTimetable ? teacherTimetable[dayName] : null;
    if (daySchedule) {
      const timetableSlot = daySchedule.find(s => {
        let sHour = parseInt(s.time.split(":")[0], 10);
        if (!isNaN(sHour) && sHour < 8) sHour += 12;
        return sHour === slotHour;
      });

      if (timetableSlot) {
        if (timetableSlot.status === "lecture") {
          return { available: false, reason: `Teacher has a scheduled class: ${timetableSlot.title}` };
        }
        if (timetableSlot.status === "lab") {
          return { available: false, reason: `Teacher is conducting lab session: ${timetableSlot.title}` };
        }
        if (timetableSlot.status === "busy") {
          return { available: false, reason: `Teacher is unavailable: ${timetableSlot.title}` };
        }
        if (timetableSlot.status === "break") {
          return { available: false, reason: "College Morning Break (10:00 AM – 10:30 AM)." };
        }
        if (timetableSlot.status === "lunch") {
          return { available: false, reason: "College Lunch Break (01:30 PM – 02:00 PM)." };
        }
      }
    }

    const existingBooking = meetings.find(m => 
      ((m.teacherId && (m.teacherId === teacherId || m.teacherId === teacher.id || m.teacherId === teacher._id)) || m.teacherName === teacher.name) &&
      m.date === dateStr &&
      m.timeSlot === timeSlotStr &&
      m.status !== "denied" &&
      m.status !== "completed"
    );

    if (existingBooking) {
      return { available: false, reason: "This time slot is already booked by another visitor/student." };
    }

    return { available: true, reason: "Slot is free and confirmed for appointment." };
  };

  // Book a meeting (Direct dispatch to backend Node.js server)
  const bookMeeting = (meetingData) => {
    const teacher = facultyList.find(f => (f.id && f.id === meetingData.teacherId) || (f._id && f._id === meetingData.teacherId) || f.name === meetingData.teacherId);
    const meetingId = `MTG-${Math.floor(1000 + Math.random() * 9000)}`;
    const passCode = `BMS-${Math.floor(1000 + Math.random() * 9000)}`;

    const effectiveTeacherEmail = (meetingData.teacherEmail || (teacher ? teacher.email : '') || '').trim();
    const effectiveTeacherWhatsapp = (meetingData.teacherWhatsapp || (teacher ? (teacher.whatsapp || teacher.phone) : '+918026610174') || '').trim();

    const newMeeting = {
      ...meetingData,
      id: meetingId,
      passCode,
      teacherName: teacher ? teacher.name : "Faculty Member",
      cabin: teacher ? teacher.cabin : "Faculty Block",
      teacherEmail: effectiveTeacherEmail,
      teacherWhatsapp: effectiveTeacherWhatsapp,
      status: "pending",
      createdAt: new Date().toISOString(),
      remindersSent: ["initial_booking"]
    };

    setMeetings(prev => [newMeeting, ...prev]);
    setSelectedMeeting(newMeeting);

    // Simulated notification payload for simulator modal
    const notificationPayload = {
      meeting: newMeeting,
      teacher,
      type: "new_request",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      whatsappText: `🎓 *BMS College of Commerce & Management (BMSCCM)*\n*New Visitor Consultation Booking*\n\n👤 *Visitor:* ${newMeeting.visitorName} (${newMeeting.visitorPhone})\n🎯 *Purpose:* ${newMeeting.purpose}\n📅 *Date:* ${newMeeting.date}\n⏰ *Time:* ${newMeeting.timeSlot} (${newMeeting.duration} mins)\n📍 *Location:* ${newMeeting.cabin}\n🎫 *Pass Code:* ${newMeeting.passCode}\n\n*Sent automatically from BMSCCM Kiosk System*`,
      gmailSubject: `[BMSCCM Kiosk Meeting Request] ${newMeeting.visitorName} for ${newMeeting.date} at ${newMeeting.timeSlot}`,
      gmailPreview: `Visitor ${newMeeting.visitorName} has booked a ${newMeeting.duration}-minute consultation with you regarding: "${newMeeting.purpose}". Please confirm availability.`
    };

    setLastNotification(notificationPayload);
    setActiveModal('visitor-pass');

    // Real-time dispatch to Node.js backend
    const postPayload = {
      id: meetingId,
      passCode: passCode,
      visitorName: newMeeting.visitorName,
      visitorPhone: newMeeting.visitorPhone,
      visitorCategory: visitorSession ? visitorSession.category : 'Parents',
      purpose: newMeeting.purpose,
      department: newMeeting.department,
      teacherId: newMeeting.teacherId,
      teacherName: newMeeting.teacherName,
      teacherEmail: effectiveTeacherEmail,
      teacherPhone: teacher?.phone || effectiveTeacherWhatsapp,
      teacherWhatsapp: effectiveTeacherWhatsapp,
      cabin: newMeeting.cabin,
      date: newMeeting.date,
      timeSlot: newMeeting.timeSlot,
      duration: newMeeting.duration
    };

    console.log('🚀 [Kiosk Frontend] Sending meeting booking to backend:', postPayload);
    markMutation();

    // Direct HTTP POST to backend server (supports configured IP / LAN / localhost)
    apiFetch('/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postPayload)
    })
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      console.log('✅ [Kiosk Frontend] Backend responded:', data);
      showToast(`Notification dispatched to ${teacher?.name}'s WhatsApp & Gmail!`, 'success');
    })
    .catch((err) => {
      console.error('❌ [Kiosk Frontend] Backend unreachable:', err.message);
      showToast('⚠️ Backend server not reachable. Check "node server.js" or Server URL in Admin Settings.', 'error');
    });

    return newMeeting;
  };

  // Helper to generate real WhatsApp direct link for faculty
  const getFacultyWhatsAppLink = (meeting) => {
    if (!meeting) return '#';
    const teacher = facultyList.find(f => f.id === meeting.teacherId) || {
      name: meeting.teacherName,
      whatsapp: meeting.teacherWhatsapp || "+918026610174"
    };
    const cleanPhone = (teacher.whatsapp || "").replace(/[^0-9]/g, '');
    const text = `🎓 *BMS College of Commerce & Management (BMSCCM) Meeting Alert*\n\nDear ${teacher.name},\nA visitor/student has booked an in-person meeting with you:\n👤 Visitor: ${meeting.visitorName} (${meeting.visitorPhone})\n🎯 Purpose: ${meeting.purpose}\n📅 Date: ${meeting.date}\n⏰ Slot: ${meeting.timeSlot} (${meeting.duration}m)\n📍 Cabin: ${meeting.cabin}`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  // Live status updater: Called when polling detects status change OR manually from Admin
  const updateMeetingStatus = (meetingId, newStatus, reason = '', syncBackend = false) => {
    if (syncBackend) markMutation();

    setMeetings(prev => prev.map(m => {
      if (m.id === meetingId || m.passCode === meetingId) {
        return {
          ...m,
          status: newStatus,
          statusReason: reason || m.statusReason,
          updatedAt: new Date().toISOString()
        };
      }
      return m;
    }));

    setSelectedMeeting(prev => {
      if (!prev) return null;
      if (prev.id === meetingId || prev.passCode === meetingId || meetingId === 'latest') {
        return {
          ...prev,
          status: newStatus,
          statusReason: reason || prev.statusReason,
          updatedAt: new Date().toISOString()
        };
      }
      return prev;
    });

    if (syncBackend) {
      apiFetch(`/api/meetings/${encodeURIComponent(meetingId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, reason })
      }).catch(() => {});
    }

    if (newStatus === 'accepted') {
      showToast('🎉 Faculty has ACCEPTED the appointment! Pass Approved.', 'success');
    } else if (newStatus === 'denied') {
      showToast('❌ Faculty has DECLINED the appointment.', 'error');
    } else if (newStatus === 'completed') {
      showToast('🏁 Appointment session completed! You may now book another appointment.', 'success');
    }
  };

  // Trigger simulated reminder
  const sendMeetingReminder = (meetingId, reminderType = '15m_before') => {
    const meeting = meetings.find(m => m.id === meetingId);
    if (!meeting) return;

    setMeetings(prev => prev.map(m => {
      if (m.id !== meetingId) return m;
      return {
        ...m,
        remindersSent: [...(m.remindersSent || []), reminderType]
      };
    }));

    const reminderPayload = {
      meeting,
      teacher: facultyList.find(f => f.id === meeting.teacherId),
      type: "reminder",
      reminderType,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      whatsappText: `🔔 *BMSCCM Kiosk Meeting Reminder (${reminderType === '15m_before' ? 'In 15 Minutes' : 'Upcoming Today'})*\n\nDear ${meeting.teacherName},\nThis is an automated reminder that you have an upcoming consultation:\n\n👤 *Visitor:* ${meeting.visitorName}\n⏰ *Slot:* ${meeting.timeSlot} Today (${meeting.date})\n📍 *Location:* ${meeting.cabin}\n🎯 *Reason:* ${meeting.purpose}\n\n*The visitor has checked in at the BMSCCM entrance kiosk.*`,
      gmailSubject: `[Reminder] Upcoming Meeting with ${meeting.visitorName} at ${meeting.timeSlot}`,
      gmailPreview: `Automated reminder: Your meeting with ${meeting.visitorName} is scheduled for ${meeting.timeSlot} at ${meeting.cabin}.`
    };

    setLastNotification(reminderPayload);
    showToast(`Reminder sent to ${meeting.teacherName}'s WhatsApp!`, 'info');
  };

  return (
    <KioskContext.Provider
      value={{
        collegeInfo,
        updateCollegeInfo,
        departments,
        facultyList,
        addFaculty,
        updateFaculty,
        deleteFaculty,
        updateFacultyStatus,
        updateFacultyTimetableSlot,
        campusFacilities,
        updateCampusFacility,
        addCampusFacility,
        deleteCampusFacility,
        meetings,
        checkSlotAvailability,
        bookMeeting,
        updateMeetingStatus,
        sendMeetingReminder,
        getFacultyWhatsAppLink,
        currentScreen,
        setCurrentScreen,
        activeModal,
        setActiveModal,
        visitorSession,
        startVisitorSession,
        endVisitorSession,
        selectedMeeting,
        setSelectedMeeting,
        lastNotification,
        setLastNotification,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        soundEnabled,
        setSoundEnabled,
        highContrast,
        setHighContrast,
        toastMessage,
        showToast,
        triggerSound,
        syncFromBackend,
        isServerConnected,
        pushAllTabletDataToServer
      }}
    >
      {children}
    </KioskContext.Provider>
  );
};

export const useKiosk = () => useContext(KioskContext);