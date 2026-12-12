import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  Users, 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  XCircle, 
  X,
  Building2, 
  Search, 
  Settings, 
  FileText, 
  Bell, 
  Save, 
  ShieldCheck, 
  LogOut, 
  Send, 
  MapPin, 
  Phone, 
  Mail, 
  UserPlus, 
  Sparkles,
  Layers,
  UploadCloud,
  Copy,
  Check
} from 'lucide-react';
import { hierarchyLevels, generateTimetable } from '../data/initialData';
import { apiFetch, getApiBaseUrl, setApiBaseUrl } from '../config/api';

export const AdminDashboard = () => {
  const { 
    collegeInfo, 
    updateCollegeInfo, 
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
    updateMeetingStatus, 
    sendMeetingReminder,
    getFacultyWhatsAppLink,
    departments, 
    logoutAdmin, 
    triggerSound, 
    showToast,
    setActiveModal,
    syncFromBackend,
    pushAllTabletDataToServer
  } = useKiosk();

  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState('faculty'); // 'faculty' | 'timetable' | 'facilities' | 'meetings' | 'settings' | 'import-export'
  
  // Faculty Search & Filters
  const [facultySearch, setFacultySearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  // Campus Facility (Third Floor Staff Room, Computer Labs, Phone, Email) State
  const [editingCampusFacility, setEditingCampusFacility] = useState(null);
  const [showAddFacilityModal, setShowAddFacilityModal] = useState(false);
  const [facilitySearch, setFacilitySearch] = useState('');
  const [facilityCategoryFilter, setFacilityCategoryFilter] = useState('All');
  const [newFacilityForm, setNewFacilityForm] = useState({
    name: '',
    category: 'Staff Room',
    floor: '3rd Floor',
    room: 'Room 303',
    wing: 'Academic Block',
    phone: '080-26610174',
    email: 'staff.3rdfloor@bmsccm.ac.in',
    inCharge: 'BCA & Humanities Faculty',
    description: 'Faculty workstation, meeting desks, and student consultation area.'
  });

  // Add Faculty Modal State
  const [showAddFacultyModal, setShowAddFacultyModal] = useState(false);
  const [newFaculty, setNewFaculty] = useState({
    name: '',
    hierarchyLevel: 3,
    hierarchyTitle: 'Assistant Professor',
    designation: 'Assistant Professor',
    department: departments[0],
    email: '',
    phone: '',
    whatsapp: '',
    cabin: 'Block A - Room 201',
    status: 'Available in Cabin',
    specialization: 'Artificial Intelligence & Systems'
  });

  // Editing Faculty State (Dynamic editing for phone, email, cabin room/floor)
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [editCabinDetails, setEditCabinDetails] = useState({
    room: '',
    floor: '1st Floor',
    block: 'Main Academic Block'
  });

  const handleOpenEditFaculty = (teacher) => {
    triggerSound('click');
    setEditingFaculty({ ...teacher });
    const cabinStr = teacher.cabin || '';
    
    // Parse existing cabin string if possible
    const roomMatch = cabinStr.match(/(?:Room|No\.?|#)\s*([A-Za-z0-9-]+)/i);
    const floorMatch = cabinStr.match(/(Ground|\d+(?:st|nd|rd|th)?)\s*Floor/i);
    const blockPart = cabinStr.includes('-') ? cabinStr.split('-')[0]?.trim() : '';

    setEditCabinDetails({
      room: roomMatch ? roomMatch[0] : '',
      floor: floorMatch ? floorMatch[0] : '1st Floor',
      block: blockPart || (teacher.department?.includes('Commerce') ? 'Commerce Wing' : teacher.department?.includes('BBA') ? 'BBA Faculty Room' : ['English', 'Kannada', 'Hindi', 'Sanskrit'].includes(teacher.department) ? 'Language Departments Wing' : 'Main Academic Block')
    });
  };

  const updateCabinHelper = (field, value) => {
    const updated = { ...editCabinDetails, [field]: value };
    setEditCabinDetails(updated);

    const parts = [];
    if (updated.block) parts.push(updated.block);
    
    const roomAndFloor = [];
    if (updated.room) {
      roomAndFloor.push(updated.room.toLowerCase().startsWith('room') ? updated.room : `Room ${updated.room}`);
    }
    if (updated.floor) roomAndFloor.push(updated.floor);

    let finalCabin = '';
    if (parts.length > 0 && roomAndFloor.length > 0) {
      finalCabin = `${parts[0]} - ${roomAndFloor.join(', ')}`;
    } else if (parts.length > 0) {
      finalCabin = parts[0];
    } else {
      finalCabin = roomAndFloor.join(', ');
    }

    setEditingFaculty(prev => prev ? ({ ...prev, cabin: finalCabin || prev.cabin }) : null);
  };

  const handleSaveEditFaculty = (e) => {
    e.preventDefault();
    if (!editingFaculty) return;
    if (!editingFaculty.name.trim()) {
      showToast('Faculty name is required.', 'error');
      return;
    }
    if (!editingFaculty.phone.trim()) {
      showToast('Phone number is required.', 'error');
      return;
    }

    triggerSound('success');
    const updatedTier = hierarchyLevels.find(h => h.level === Number(editingFaculty.hierarchyLevel));

    updateFaculty(editingFaculty.id, {
      name: editingFaculty.name.trim(),
      phone: editingFaculty.phone.trim(),
      whatsapp: editingFaculty.phone.trim(),
      email: editingFaculty.email.trim(),
      cabin: editingFaculty.cabin.trim(),
      department: editingFaculty.department,
      designation: editingFaculty.designation.trim(),
      hierarchyLevel: Number(editingFaculty.hierarchyLevel) || 3,
      hierarchyTitle: updatedTier ? updatedTier.title : editingFaculty.designation,
      status: editingFaculty.status,
      specialization: editingFaculty.specialization?.trim()
    });

    setEditingFaculty(null);
    showToast(`Successfully updated details for ${editingFaculty.name}!`, 'success');
  };

  // Facility handlers (Third Floor Staff Room, Computer Labs, Phone, Email)
  const handleSaveEditFacility = (e) => {
    e.preventDefault();
    if (!editingCampusFacility) return;
    if (!editingCampusFacility.name.trim()) {
      showToast('Facility name is required.', 'error');
      return;
    }
    triggerSound('success');
    updateCampusFacility(editingCampusFacility.id, {
      ...editingCampusFacility,
      name: editingCampusFacility.name.trim(),
      floor: editingCampusFacility.floor.trim(),
      room: editingCampusFacility.room.trim(),
      wing: editingCampusFacility.wing?.trim() || '',
      phone: editingCampusFacility.phone.trim(),
      email: editingCampusFacility.email.trim(),
      inCharge: editingCampusFacility.inCharge?.trim() || '',
      description: editingCampusFacility.description?.trim() || ''
    });
    setEditingCampusFacility(null);
  };

  const handleAddFacilitySubmit = (e) => {
    e.preventDefault();
    if (!newFacilityForm.name.trim()) {
      showToast('Facility name is required.', 'error');
      return;
    }
    triggerSound('success');
    addCampusFacility(newFacilityForm);
    setShowAddFacilityModal(false);
    setNewFacilityForm({
      name: '',
      category: 'Staff Room',
      floor: '3rd Floor',
      room: 'Room 303',
      wing: 'Academic Block',
      phone: '080-26610174',
      email: 'staff@bmsccm.ac.in',
      inCharge: '',
      description: ''
    });
  };

  // Timetable Editor State
  const [selectedTeacherId, setSelectedTeacherId] = useState(facultyList[0]?.id || '');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [editingSlotIndex, setEditingSlotIndex] = useState(null);
  const [slotForm, setSlotForm] = useState({ time: '', title: '', status: 'lecture' });

  const activeTeacher = facultyList.find(f => f.id === selectedTeacherId) || facultyList[0] || null;
  const activeTeacherTimetable = (activeTeacher?.timetable && typeof activeTeacher.timetable === 'object')
    ? activeTeacher.timetable
    : generateTimetable();
  const daySlots = activeTeacherTimetable[selectedDay] || [];

  // College settings state
  const [collegeSettingsForm, setCollegeSettingsForm] = useState({
    name: collegeInfo.name,
    tagline: collegeInfo.tagline,
    emergencyPhone: collegeInfo.emergencyPhone,
    announcements: collegeInfo.announcements.join('\n')
  });
  const [serverUrlInput, setServerUrlInput] = useState(() => {
    const current = getApiBaseUrl();
    if (!current || current.includes('192.168.') || current.includes('localhost') || current.includes(':5000')) {
      return 'https://manya.tail616ef0.ts.net';
    }
    return current;
  });

  // Bulk JSON Import / Export text (includes all full details, phones, timetables & subjects)
  const [bulkJsonText, setBulkJsonText] = useState(() => {
    return JSON.stringify({
      collegeInfo: {
        name: collegeInfo.name,
        shortName: collegeInfo.shortName,
        tagline: collegeInfo.tagline,
        emergencyPhone: collegeInfo.emergencyPhone,
        campusAddress: collegeInfo.campusAddress,
        announcements: collegeInfo.announcements
      },
      departments: departments,
      faculty: facultyList.map(f => ({
        id: f.id,
        name: f.name,
        hierarchyLevel: f.hierarchyLevel || 3,
        designation: f.designation,
        department: f.department,
        email: f.email,
        phone: f.phone,
        whatsapp: f.whatsapp || f.phone,
        cabin: f.cabin,
        floor: f.floor || '',
        room: f.room || '',
        status: f.status,
        specialization: f.specialization || '',
        timetable: f.timetable || null
      }))
    }, null, 2);
  });

  const [isSendingReport, setIsSendingReport] = useState(false);

  const handleTriggerDailyReports = async () => {
    try {
      setIsSendingReport(true);
      triggerSound('notify');
      const res = await apiFetch('/api/meetings/send-daily-report');
      const data = await res.json();
      if (data && data.success) {
        triggerSound('success');
        showToast(`✅ Dispatched daily visitor reports to ${data.dispatchedCount || 0} faculty member(s)!`, 'success');
      } else {
        showToast(data?.message || 'Daily report check completed.', 'info');
      }
    } catch (err) {
      showToast('Error dispatching daily reports: ' + err.message, 'error');
    } finally {
      setIsSendingReport(false);
    }
  };

  const [copied, setCopied] = useState(false);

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

  // Filtered faculty
  const filteredFaculty = facultyList.filter(f => {
    const matchesSearch = 
      f.name.toLowerCase().includes(facultySearch.toLowerCase()) || 
      f.department.toLowerCase().includes(facultySearch.toLowerCase()) ||
      (f.cabin && f.cabin.toLowerCase().includes(facultySearch.toLowerCase())) ||
      (f.phone && f.phone.includes(facultySearch)) ||
      (f.email && f.email.toLowerCase().includes(facultySearch.toLowerCase()));

    const matchesDept = selectedDept === 'All' || f.department === selectedDept;

    return matchesSearch && matchesDept;
  });

  // Handle Add Faculty
  const handleAddFacultySubmit = (e) => {
    e.preventDefault();
    if (!newFaculty.name.trim()) {
      showToast('Faculty name is required.', 'error');
      return;
    }
    triggerSound('success');
    addFaculty({
      ...newFaculty,
      timetable: generateTimetable()
    });
    setShowAddFacultyModal(false);
    setNewFaculty({
      name: '',
      hierarchyLevel: 3,
      hierarchyTitle: 'Assistant Professor',
      designation: 'Assistant Professor',
      department: departments[0],
      email: '',
      phone: '',
      whatsapp: '',
      cabin: 'Block A - Room 201',
      status: 'Available in Cabin',
      specialization: 'Artificial Intelligence & Systems'
    });
  };

  // Handle Timetable slot update
  const handleSlotSave = (slotIndex) => {
    triggerSound('success');
    const targetTeacherId = activeTeacher?.id || selectedTeacherId;
    updateFacultyTimetableSlot(targetTeacherId, selectedDay, slotIndex, {
      time: slotForm.time,
      title: slotForm.title,
      status: slotForm.status
    });
    setEditingSlotIndex(null);
  };

  // Handle College Settings Save
  const handleSaveCollegeSettings = (e) => {
    e.preventDefault();
    triggerSound('success');
    if (serverUrlInput !== undefined) {
      setApiBaseUrl(serverUrlInput);
    }
    updateCollegeInfo({
      name: collegeSettingsForm.name,
      tagline: collegeSettingsForm.tagline,
      emergencyPhone: collegeSettingsForm.emergencyPhone,
      announcements: collegeSettingsForm.announcements.split('\n').filter(s => s.trim().length > 0)
    });
    if (syncFromBackend) syncFromBackend();
  };

  // Handle Bulk JSON Apply
  const handleApplyBulkJson = async () => {
    try {
      const parsed = JSON.parse(bulkJsonText);
      if (parsed.collegeInfo) {
        await updateCollegeInfo(parsed.collegeInfo);
      }
      if (parsed.faculty && Array.isArray(parsed.faculty)) {
        for (const fac of parsed.faculty) {
          await addFaculty(fac);
        }
        localStorage.setItem('bms_faculty_list_v6', JSON.stringify(parsed.faculty));
      }
      triggerSound('success');
      showToast('College details & faculty roster permanently saved!', 'success');
    } catch (err) {
      triggerSound('error');
      showToast('Invalid JSON format: ' + err.message, 'error');
    }
  };

  const handleCopyTemplate = () => {
    triggerSound('click');
    navigator.clipboard.writeText(bulkJsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('College data structure copied to clipboard!', 'info');
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Admin Executive Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                Administrator Console
              </span>
              <span className="text-xs text-emerald-400 font-semibold">• Live Kiosk Synced</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-1">Campus Staff & Timetable Command</h2>
            <p className="text-xs text-slate-400">
              Manage faculty roster, department hierarchy, class schedules & kiosk appointment logs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={async () => {
              triggerSound('click');
              setIsSyncing(true);
              await pushAllTabletDataToServer();
              setIsSyncing(false);
            }}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border border-emerald-500/40 text-xs font-bold shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
            title="Upload all customized faculty, phone numbers, timetables, and college branding from tablet to laptop server"
          >
            <UploadCloud className="w-4 h-4 text-emerald-200" />
            <span>{isSyncing ? 'Syncing to Laptop...' : '📤 Push Tablet Data to Server'}</span>
          </button>

          <button
            onClick={() => {
              triggerSound('click');
              logoutAdmin();
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-300 hover:text-rose-300 border border-slate-700 text-xs font-bold transition-all"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Sign Out Admin</span>
          </button>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800 text-xs">
        {[
          { id: 'faculty', label: 'Faculty Roster', icon: Users, count: facultyList.length },
          { id: 'timetable', label: 'Alter Weekly Timetables', icon: Clock },
          { id: 'facilities', label: 'Staff Rooms & Computer Labs', icon: Building2, count: (campusFacilities || []).length },
          { id: 'meetings', label: 'Meetings & Dispatch Logs', icon: Calendar, count: meetings.length },
          { id: 'settings', label: 'College Branding & Ticker', icon: Settings },
          { id: 'import-export', label: 'Bulk Setup & College Import', icon: UploadCloud }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                triggerSound('click');
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold transition-all whitespace-nowrap border ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: FACULTY MANAGEMENT (NO pictures - pure contact & availability) */}
      {activeTab === 'faculty' && (
        <div className="space-y-6">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={facultySearch}
                  onChange={(e) => setFacultySearch(e.target.value)}
                  placeholder="Filter teachers by name, dept..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                />
              </div>

              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
              >
                <option value="All">All Departments</option>
                {departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                triggerSound('click');
                setShowAddFacultyModal(true);
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Faculty Member</span>
            </button>
          </div>

          {/* Faculty Roster Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Faculty & Hierarchy</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5">Cabin Room</th>
                    <th className="px-4 py-3.5">Live Availability Status</th>
                    <th className="px-4 py-3.5">Phone & Email</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredFaculty.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Name & Initials Badge */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleOpenEditFaculty(teacher)}
                          className="flex items-center gap-3 text-left group hover:opacity-90 transition-opacity"
                          title="Click to alter faculty profile & contact info"
                        >
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white font-bold font-mono text-xs border border-blue-400/40 shrink-0 group-hover:border-blue-400 shadow-sm">
                            {getInitials(teacher.name)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-white text-sm group-hover:text-blue-300 transition-colors">{teacher.name}</p>
                              <Edit3 className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            {teacher.designation === 'HOD' ? (
                              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 inline-block mt-0.5">
                                HOD
                              </span>
                            ) : teacher.designation === 'Principal' ? (
                              <span className="text-[10px] text-purple-300 font-bold bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30 inline-block mt-0.5">
                                Principal
                              </span>
                            ) : (
                              <p className="text-[11px] text-blue-400 mt-0.5 font-medium">{teacher.designation || 'Assistant Professor'}</p>
                            )}
                          </div>
                        </button>
                      </td>

                      {/* Department */}
                      <td className="px-4 py-4 font-medium text-slate-300">
                        <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg text-slate-200 border border-slate-700/60 inline-block">
                          {teacher.department}
                        </span>
                      </td>

                      {/* Cabin */}
                      <td className="px-4 py-4">
                        <button
                          onClick={() => handleOpenEditFaculty(teacher)}
                          className="text-left group/cabin hover:bg-slate-800/80 p-1.5 -m-1.5 rounded-xl transition-all block w-full border border-transparent hover:border-slate-700"
                          title="Click to alter cabin room, floor & wing"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-slate-300 flex items-center gap-1.5 font-sans text-xs group-hover/cabin:text-blue-300">
                              <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                              <span className="font-medium">{teacher.cabin}</span>
                            </span>
                            <Edit3 className="w-3 h-3 text-slate-500 opacity-0 group-hover/cabin:opacity-100 transition-opacity shrink-0" />
                          </div>
                        </button>
                      </td>

                      {/* Live Availability Toggle */}
                      <td className="px-4 py-4">
                        <select
                          value={teacher.status}
                          onChange={(e) => {
                            triggerSound('click');
                            updateFacultyStatus(teacher.id, e.target.value);
                          }}
                          className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border outline-none cursor-pointer transition-colors ${
                            teacher.status === 'Available in Cabin'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40'
                              : teacher.status === 'In Lecture'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/40'
                              : teacher.status === 'On Leave'
                              ? 'bg-slate-800 text-slate-400 border-slate-700'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/40'
                          }`}
                        >
                          <option value="Available in Cabin" className="bg-slate-900 text-white">Available in Cabin</option>
                          <option value="In Lecture" className="bg-slate-900 text-white">In Lecture</option>
                          <option value="In Faculty Meeting" className="bg-slate-900 text-white">In Faculty Meeting</option>
                          <option value="On Leave" className="bg-slate-900 text-white">On Leave</option>
                        </select>
                      </td>

                      {/* Contact: Phone & Email */}
                      <td className="px-4 py-4 text-[11px] font-mono text-slate-400">
                        <button
                          onClick={() => handleOpenEditFaculty(teacher)}
                          className="text-left group/contact hover:bg-slate-800/80 p-1.5 -m-1.5 rounded-xl transition-all block w-full border border-transparent hover:border-slate-700"
                          title="Click to alter phone number / WhatsApp and official email"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-blue-400 font-semibold group-hover/contact:underline flex items-center gap-1">
                              <Phone className="w-3 h-3 text-emerald-400" />
                              {teacher.phone}
                            </span>
                            <Edit3 className="w-3 h-3 text-slate-500 opacity-0 group-hover/contact:opacity-100 transition-opacity shrink-0" />
                          </div>
                          <div className="flex items-center gap-1 text-slate-300 mt-0.5">
                            <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate max-w-[170px]">{teacher.email}</span>
                          </div>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditFaculty(teacher)}
                            title="Alter Faculty Member Profile, Contact & Cabin"
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-semibold transition-all shadow-sm group"
                          >
                            <Edit3 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            <span className="font-sans">Alter Details</span>
                          </button>

                          <button
                            onClick={() => {
                              triggerSound('click');
                              setSelectedTeacherId(teacher.id);
                              setActiveTab('timetable');
                            }}
                            title="Edit Weekly Schedule & Timetable"
                            className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-colors"
                          >
                            <Clock className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to remove ${teacher.name}?`)) {
                                triggerSound('error');
                                deleteFaculty(teacher.id);
                              }
                            }}
                            title="Delete Faculty Member"
                            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: TIMETABLE ALTERATION SCHEDULER */}
      {activeTab === 'timetable' && activeTeacher && (
        <div className="space-y-6">
          
          {/* Teacher Selector Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold font-mono text-base border border-blue-400">
                {getInitials(activeTeacher.name)}
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Configuring Timetable for:</span>
                <h3 className="text-lg font-bold text-white">{activeTeacher.name}</h3>
                <p className="text-xs text-blue-400">{activeTeacher.designation} • {activeTeacher.department}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-xs text-slate-400 shrink-0">Switch Faculty:</span>
              <select
                value={selectedTeacherId}
                onChange={(e) => {
                  triggerSound('click');
                  setSelectedTeacherId(e.target.value);
                  setEditingSlotIndex(null);
                }}
                className="w-full sm:w-64 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
              >
                {facultyList.map(f => (
                  <option key={f.id} value={f.id}>{f.name} ({f.department})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Days of Week Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) => (
              <button
                key={day}
                onClick={() => {
                  triggerSound('click');
                  setSelectedDay(day);
                  setEditingSlotIndex(null);
                }}
                className={`px-4 py-2 rounded-xl font-bold transition-all border ${
                  selectedDay === day
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Timetable Slots Matrix for Selected Day */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h4 className="text-base font-bold text-white">
                  {selectedDay} Schedule Configuration
                </h4>
                <p className="text-xs text-slate-400">
                  Alter slot status (Lecture, Lab, Office Hours, Free) and course titles.
                </p>
              </div>
              <span className="text-xs text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20 font-mono">
                {daySlots.length} Slots
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {daySlots.map((slot, index) => {
                const isEditing = editingSlotIndex === index;

                return (
                  <div
                    key={index}
                    className={`p-4 rounded-2xl border transition-all ${
                      isEditing
                        ? 'bg-blue-950/30 border-blue-500 shadow-lg'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {!isEditing ? (
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-white">{slot.time}</span>
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              slot.status === 'lecture' ? 'bg-rose-500/20 text-rose-400' :
                              slot.status === 'lab' ? 'bg-purple-500/20 text-purple-400' :
                              slot.status === 'office_hours' ? 'bg-emerald-500/20 text-emerald-400' :
                              slot.status === 'free' ? 'bg-blue-500/20 text-blue-400' :
                              slot.status === 'lunch' ? 'bg-slate-800 text-slate-400' :
                              'bg-amber-500/20 text-amber-400'
                            }`}>
                              {slot.status.replace('_', ' ')}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 font-medium">{slot.title}</p>
                          <p className="text-[10px] text-slate-500">
                            Kiosk Booking Status: {slot.status === 'free' || slot.status === 'office_hours' ? '🟢 Available' : '🔴 Blocked'}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            triggerSound('click');
                            setEditingSlotIndex(index);
                            setSlotForm({ time: slot.time, title: slot.title, status: slot.status });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Alter</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-blue-400">Editing Slot: {slot.time}</span>
                          <span className="text-[10px] text-slate-400">Alter Details</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">Time Range:</label>
                            <input
                              type="text"
                              value={slotForm.time}
                              onChange={(e) => setSlotForm({ ...slotForm, time: e.target.value })}
                              placeholder="e.g. 08:00 - 09:00"
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono outline-none focus:border-blue-500"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">Slot Type:</label>
                            <select
                              value={slotForm.status}
                              onChange={(e) => setSlotForm({ ...slotForm, status: e.target.value })}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                            >
                              <option value="lecture">Class Lecture (Busy)</option>
                              <option value="lab">Laboratory Session (Busy)</option>
                              <option value="break">Morning Break</option>
                              <option value="lunch">Lunch Break</option>
                              <option value="office_hours">Office Hours (Consultation)</option>
                              <option value="free">Free / Available for Appointments</option>
                              <option value="busy">Meeting / Unavailable</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">Subject / Description:</label>
                            <input
                              type="text"
                              value={slotForm.title}
                              onChange={(e) => setSlotForm({ ...slotForm, title: e.target.value })}
                              placeholder="e.g. CS401 Lecture or Tea Break"
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingSlotIndex(null)}
                            className="px-3 py-1 rounded-lg text-xs text-slate-400 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSlotSave(index)}
                            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Alteration</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* TAB: STAFF ROOMS, COMPUTER LABS & CAMPUS FACILITIES */}
      {activeTab === 'facilities' && (
        <div className="space-y-6">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={facilitySearch}
                  onChange={(e) => setFacilitySearch(e.target.value)}
                  placeholder="Search staff room, computer lab, floor..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                />
              </div>

              <select
                value={facilityCategoryFilter}
                onChange={(e) => setFacilityCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Staff Room">Staff Rooms</option>
                <option value="Computer Lab">Computer Labs</option>
                <option value="Administration">Administration</option>
                <option value="Library">Library</option>
              </select>
            </div>

            <button
              onClick={() => {
                triggerSound('click');
                setShowAddFacilityModal(true);
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Facility / Room</span>
            </button>
          </div>

          {/* Quick Notice about Live Alterations */}
          <div className="bg-blue-950/40 border border-blue-500/30 rounded-2xl p-4 flex items-center gap-3 text-xs text-blue-200">
            <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="font-semibold text-white">Dynamic Location & Contact Controller</p>
              <p className="text-[11px] text-blue-300/80">
                Altering the third floor staff room, computer labs, or room numbers here updates the visitor campus directory, contact cards, and printed QR passes immediately without needing to touch source code.
              </p>
            </div>
          </div>

          {/* Facilities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(campusFacilities || [])
              .filter(f => {
                const matchesSearch = 
                  f.name.toLowerCase().includes(facilitySearch.toLowerCase()) ||
                  f.floor.toLowerCase().includes(facilitySearch.toLowerCase()) ||
                  f.room.toLowerCase().includes(facilitySearch.toLowerCase()) ||
                  (f.phone && f.phone.includes(facilitySearch)) ||
                  (f.email && f.email.toLowerCase().includes(facilitySearch.toLowerCase()));
                const matchesCat = facilityCategoryFilter === 'All' || f.category === facilityCategoryFilter;
                return matchesSearch && matchesCat;
              })
              .map((facility) => {
                const isSpecialTarget = 
                  facility.name.toLowerCase().includes('staff room') || 
                  facility.name.toLowerCase().includes('computer lab') ||
                  facility.floor.toLowerCase().includes('3rd');

                return (
                  <div
                    key={facility.id}
                    className={`rounded-3xl p-5 border flex flex-col justify-between shadow-xl backdrop-blur-md transition-all ${
                      isSpecialTarget
                        ? 'bg-slate-900/95 border-blue-500/40 hover:border-blue-400 ring-1 ring-blue-500/20'
                        : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-3">
                      
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                            facility.category === 'Computer Lab'
                              ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30'
                              : facility.category === 'Staff Room'
                              ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/30'
                              : 'bg-blue-600/20 text-blue-400 border-blue-500/30'
                          }`}>
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm leading-snug">{facility.name}</h4>
                            <span className="text-[10px] text-blue-400 font-medium">
                              {facility.category} • {facility.inCharge || 'Department Venue'}
                            </span>
                          </div>
                        </div>

                        <span className="text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20 font-mono font-bold shrink-0">
                          {facility.floor}
                        </span>
                      </div>

                      {/* Location Details Box */}
                      <div className="bg-slate-950/90 rounded-2xl p-3 border border-slate-800/80 space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span className="font-semibold text-white">{facility.room}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400 truncate">{facility.wing || facility.floor}</span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 pt-1 border-t border-slate-800/60">
                          <div className="flex items-center gap-1.5 text-emerald-400">
                            <Phone className="w-3 h-3 shrink-0" />
                            <span>{facility.phone || '080-26610174'}</span>
                          </div>
                          <span className="text-[10px] text-emerald-500/80 bg-emerald-500/10 px-1.5 py-0.2 rounded font-sans">
                            Direct Line
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300 truncate">
                          <Mail className="w-3 h-3 text-blue-400 shrink-0" />
                          <span className="truncate">{facility.email || 'info@bmsccm.ac.in'}</span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                        {facility.description || 'Facility room for students and faculty consultation.'}
                      </p>

                    </div>

                    {/* Actions */}
                    <div className="pt-4 mt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          triggerSound('click');
                          setEditingCampusFacility({ ...facility });
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm group cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                        <span>Alter Location & Contacts</span>
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to remove ${facility.name}?`)) {
                            triggerSound('error');
                            deleteCampusFacility(facility.id);
                          }
                        }}
                        title="Delete facility"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                );
              })}
          </div>

        </div>
      )}

      {/* TAB 3: MEETINGS LOG */}
      {activeTab === 'meetings' && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white">Live Kiosk Visitor Appointments</h3>
                <p className="text-xs text-slate-400">Review status, trigger reminders, or accept/deny meetings</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="http://localhost:5000/api/gmail/auth"
                  target="_blank"
                  rel="noreferrer"
                  title="Authorize / Re-Link College Gmail Gateway"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Link Gmail</span>
                </a>
                <button
                  onClick={handleTriggerDailyReports}
                  disabled={isSendingReport}
                  title="Dispatch End-of-Day Visitor Summary Report to all Teachers"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{isSendingReport ? 'Sending Reports...' : 'Dispatch Daily Reports'}</span>
                </button>
                <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                  {meetings.length} Total Bookings
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 mt-4">
              {meetings.map((m) => {
                const isPending = m.status === 'pending';
                const isAccepted = m.status === 'accepted';
                const isDenied = m.status === 'denied';

                return (
                  <div key={m.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-amber-400">{m.passCode || m.id}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isAccepted ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          isDenied ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                        }`}>
                          {m.status}
                        </span>
                        <span className="text-[11px] text-slate-400">• {m.date} @ {m.timeSlot} ({m.duration}m)</span>
                      </div>

                      <h4 className="text-sm font-bold text-white">
                        {m.visitorName} <span className="text-blue-400 text-xs font-mono">({m.visitorPhone})</span>
                      </h4>

                      <p className="text-xs text-slate-300">
                        Requested Faculty: <strong className="text-white">{m.teacherName}</strong> ({m.department})
                      </p>

                      <p className="text-xs text-slate-400 italic">
                        "{m.purpose}"
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isPending && (
                        <>
                          <button
                            onClick={() => {
                              triggerSound('success');
                              updateMeetingStatus(m.id, 'accepted', '', true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>

                          <button
                            onClick={() => {
                              triggerSound('error');
                              updateMeetingStatus(m.id, 'denied', 'Declined via Admin Portal', true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Deny</span>
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => {
                          triggerSound('notify');
                          sendMeetingReminder(m.id, '15m_before');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1 border border-slate-700"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>Send 15m Reminder</span>
                      </button>

                      <button
                        onClick={async () => {
                          triggerSound('notify');
                          try {
                            const res = await apiFetch('/api/meetings/trigger-followup', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ meetingId: m.id })
                            });
                            const data = await res.json();
                            if (data && data.success) {
                              triggerSound('success');
                              showToast(`Follow-up prompt dispatched to visitor (${m.visitorName}) on WhatsApp!`, 'success');
                            } else {
                              showToast('Could not send follow-up prompt. Check if WhatsApp is online.', 'error');
                            }
                          } catch (err) {
                            showToast('Error: ' + err.message, 'error');
                          }
                        }}
                        title="Simulate / Trigger Follow-up Prompt ('Are you done with appointment?') to Visitor on WhatsApp"
                        className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 text-xs font-semibold flex items-center gap-1 border border-indigo-500/30 transition-colors cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Trigger Follow-up</span>
                      </button>

                      <a
                        href={getFacultyWhatsAppLink ? getFacultyWhatsAppLink(m) : '#'}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => triggerSound('click')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 text-xs font-semibold flex items-center gap-1 border border-emerald-500/30 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Direct WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveCollegeSettings} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400" />
              <span>Campus Kiosk Brand & Announcement Configurations</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">College Official Name</label>
                <input
                  type="text"
                  value={collegeSettingsForm.name}
                  onChange={(e) => setCollegeSettingsForm({ ...collegeSettingsForm, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Campus Emergency Hotline</label>
                <input
                  type="text"
                  value={collegeSettingsForm.emergencyPhone}
                  onChange={(e) => setCollegeSettingsForm({ ...collegeSettingsForm, emergencyPhone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Motto & Tagline</label>
              <input
                type="text"
                value={collegeSettingsForm.tagline}
                onChange={(e) => setCollegeSettingsForm({ ...collegeSettingsForm, tagline: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Live Announcement Ticker (One announcement per line)
              </label>
              <textarea
                rows={4}
                value={collegeSettingsForm.announcements}
                onChange={(e) => setCollegeSettingsForm({ ...collegeSettingsForm, announcements: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl p-3 text-xs text-white outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Central College Server URL (Auto-Connected & Synchronized)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={serverUrlInput}
                  onChange={(e) => setServerUrlInput(e.target.value)}
                  placeholder="https://manya.tail616ef0.ts.net"
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={async () => {
                    triggerSound('click');
                    const target = serverUrlInput.trim() || 'https://manya.tail616ef0.ts.net';
                    const saved = setApiBaseUrl(target);
                    setServerUrlInput(saved);
                    try {
                      const r = await apiFetch('/api/college/health');
                      if (r.ok) {
                        triggerSound('success');
                        showToast(`✅ Connected to server: ${saved}`, 'success');
                        if (syncFromBackend) syncFromBackend();
                      } else {
                        showToast(`⚠️ Server responded with error at ${saved}`, 'error');
                      }
                    } catch (err) {
                      showToast(`❌ Cannot reach ${saved}. Check Wi-Fi & Laptop Backend.`, 'error');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0"
                >
                  Save & Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerSound('click');
                    const defaultUrl = setApiBaseUrl('https://manya.tail616ef0.ts.net');
                    setServerUrlInput(defaultUrl);
                    showToast('🔄 Restored permanent cloud URL: https://manya.tail616ef0.ts.net', 'info');
                    if (syncFromBackend) syncFromBackend();
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs shrink-0"
                >
                  Reset Default
                </button>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                🌐 Permanent Gateway: <span className="text-emerald-400 font-mono">https://manya.tail616ef0.ts.net</span> — All phones, tablets, and kiosks automatically connect here. Zero manual configuration required.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30"
              >
                <Save className="w-4 h-4" />
                <span>Save College Settings</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: BULK SETUP & COLLEGE IMPORT */}
      {activeTab === 'import-export' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-blue-400" />
                <span>Bulk College Data Setup & Hierarchy Import</span>
              </h3>
              <p className="text-xs text-slate-400">
                You can paste your college's faculty list, hierarchy, and contact numbers below or copy this template to send in chat!
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerSound('click');
                  const freshJson = JSON.stringify({
                    collegeInfo: {
                      name: collegeInfo.name,
                      shortName: collegeInfo.shortName,
                      tagline: collegeInfo.tagline,
                      emergencyPhone: collegeInfo.emergencyPhone,
                      campusAddress: collegeInfo.campusAddress,
                      announcements: collegeInfo.announcements
                    },
                    departments: departments,
                    faculty: facultyList.map(f => ({
                      id: f.id,
                      name: f.name,
                      hierarchyLevel: f.hierarchyLevel || 3,
                      designation: f.designation,
                      department: f.department,
                      email: f.email,
                      phone: f.phone,
                      whatsapp: f.whatsapp || f.phone,
                      cabin: f.cabin,
                      floor: f.floor || '',
                      room: f.room || '',
                      status: f.status,
                      specialization: f.specialization || '',
                      timetable: f.timetable || null
                    }))
                  }, null, 2);
                  setBulkJsonText(freshJson);
                  navigator.clipboard.writeText(freshJson);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                  showToast('Full raw backup (teachers, timetables & numbers) copied to clipboard!', 'success');
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-500/40 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-blue-400" />}
                <span>{copied ? 'Copied Full Backup!' : '📋 Copy Full Backup'}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={14}
            value={bulkJsonText}
            onChange={(e) => setBulkJsonText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl p-4 text-xs font-mono text-slate-200 outline-none leading-relaxed"
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              * Click "Push Tablet Data to Server" to save all tablet customizations to your laptop database.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  triggerSound('click');
                  setIsSyncing(true);
                  await pushAllTabletDataToServer();
                  setIsSyncing(false);
                }}
                disabled={isSyncing}
                className="py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>{isSyncing ? 'Uploading...' : '📤 Push Tablet Data to Server'}</span>
              </button>
              <button
                type="button"
                onClick={handleApplyBulkJson}
                className="py-3 px-5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Apply & Update College Data</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Faculty Modal */}
      {showAddFacultyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-400" />
                <h3 className="text-base font-bold text-white">Add New Faculty Member</h3>
              </div>
              <button
                onClick={() => setShowAddFacultyModal(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddFacultySubmit} className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 mb-1 block">Full Name & Title</label>
                <input
                  type="text"
                  value={newFaculty.name}
                  onChange={(e) => setNewFaculty({ ...newFaculty, name: e.target.value })}
                  placeholder="e.g. Dr. Alexander Pierce"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                />
              </div>

              {/* Hierarchy Tier */}
              <div>
                <label className="text-xs text-slate-300 mb-1 block">Institutional Hierarchy Tier</label>
                <select
                  value={newFaculty.hierarchyLevel}
                  onChange={(e) => {
                    const level = Number(e.target.value);
                    const tier = hierarchyLevels.find(h => h.level === level);
                    setNewFaculty({ 
                      ...newFaculty, 
                      hierarchyLevel: level,
                      hierarchyTitle: tier ? tier.title : 'Faculty'
                    });
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                >
                  {hierarchyLevels.map(h => (
                    <option key={h.level} value={h.level}>Tier {h.level}: {h.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 mb-1 block">Department</label>
                  <select
                    value={newFaculty.department}
                    onChange={(e) => setNewFaculty({ ...newFaculty, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    {departments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 mb-1 block">Designation / Role</label>
                  <input
                    type="text"
                    value={newFaculty.designation}
                    onChange={(e) => setNewFaculty({ ...newFaculty, designation: e.target.value })}
                    placeholder="e.g. Associate Professor & HOD"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 mb-1 block">Official Email</label>
                  <input
                    type="email"
                    value={newFaculty.email}
                    onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })}
                    placeholder="faculty@college.edu"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 mb-1 block">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={newFaculty.phone}
                    onChange={(e) => setNewFaculty({ ...newFaculty, phone: e.target.value, whatsapp: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 mb-1 block">Cabin Venue / Room Number</label>
                <input
                  type="text"
                  value={newFaculty.cabin}
                  onChange={(e) => setNewFaculty({ ...newFaculty, cabin: e.target.value })}
                  placeholder="e.g. Ramanujan Block - Room 302, 3rd Floor"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFacultyModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                >
                  Save Faculty Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ALTER / EDIT FACULTY MODAL */}
      {editingFaculty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-2xl p-6 shadow-2xl space-y-5 my-6 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Alter Faculty Profile & Details</span>
                    <span className="text-xs font-mono font-normal text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-lg border border-blue-500/20">
                      {editingFaculty.id}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Modify official contact numbers, email, cabin venue, room/floor, and schedule.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  triggerSound('click');
                  setEditingFaculty(null);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditFaculty} className="space-y-4">
              
              {/* Row 1: Faculty Name & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    Faculty Full Name *
                  </label>
                  <input
                    type="text"
                    value={editingFaculty.name}
                    onChange={(e) => setEditingFaculty({ ...editingFaculty, name: e.target.value })}
                    placeholder="e.g. Dr. Pankaj Choudhary"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300 block">
                      Academic Designation *
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingFaculty({ ...editingFaculty, designation: 'HOD' })}
                        className={`text-[10px] px-2 py-0.5 rounded font-bold border transition-colors cursor-pointer ${
                          editingFaculty.designation === 'HOD'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                        }`}
                      >
                        HOD
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFaculty({ ...editingFaculty, designation: 'Assistant Professor' })}
                        className={`text-[10px] px-2 py-0.5 rounded font-bold border transition-colors cursor-pointer ${
                          editingFaculty.designation === 'Assistant Professor'
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                        }`}
                      >
                        Assistant Professor
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFaculty({ ...editingFaculty, designation: 'Principal' })}
                        className={`text-[10px] px-2 py-0.5 rounded font-bold border transition-colors cursor-pointer ${
                          editingFaculty.designation === 'Principal'
                            ? 'bg-purple-600 text-white border-purple-500'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                        }`}
                      >
                        Principal
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={editingFaculty.designation}
                    onChange={(e) => setEditingFaculty({ ...editingFaculty, designation: e.target.value })}
                    placeholder="e.g. HOD or Assistant Professor"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                    required
                  />
                </div>
              </div>

              {/* Row 2: Department */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  Academic Department *
                </label>
                <select
                  value={editingFaculty.department}
                  onChange={(e) => setEditingFaculty({ ...editingFaculty, department: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
                >
                  {departments.map(d => (
                    <option key={d} value={d} className="bg-slate-900 text-white">{d}</option>
                  ))}
                </select>
              </div>

              {/* Contact Information Box (Prominent for Phone & Email) */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-blue-500/30 space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Direct Contact & Notification Routing
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                      <span>Phone / WhatsApp Number *</span>
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
                        WhatsApp Active
                      </span>
                    </label>
                    <input
                      type="tel"
                      value={editingFaculty.phone}
                      onChange={(e) => setEditingFaculty({ 
                        ...editingFaculty, 
                        phone: e.target.value, 
                        whatsapp: e.target.value 
                      })}
                      placeholder="e.g. 080-26610174 or +91 98860 00000"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                      required
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Kiosk dispatches real-time WhatsApp meeting booking invites & reminders to this number.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-400" />
                      <span>Official College Email *</span>
                    </label>
                    <input
                      type="email"
                      value={editingFaculty.email}
                      onChange={(e) => setEditingFaculty({ ...editingFaculty, email: e.target.value })}
                      placeholder="e.g. faculty@bmsccm.ac.in"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                      required
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Kiosk routes meeting invites, schedule confirmations, and calendar reminders here.
                    </p>
                  </div>
                </div>
              </div>

              {/* Cabin Location & Floor Breakdown */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Cabin Location & Walking Venue
                    </span>
                  </div>
                  <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20">
                    Floor & Room Mapping
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Floor Level
                    </label>
                    <select
                      value={editCabinDetails.floor}
                      onChange={(e) => updateCabinHelper('floor', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                    >
                      <option value="Ground Floor">Ground Floor</option>
                      <option value="1st Floor">1st Floor</option>
                      <option value="2nd Floor">2nd Floor</option>
                      <option value="3rd Floor">3rd Floor</option>
                      <option value="4th Floor">4th Floor</option>
                      <option value="5th Floor">5th Floor</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Block / Wing
                    </label>
                    <select
                      value={editCabinDetails.block}
                      onChange={(e) => updateCabinHelper('block', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                    >
                      <option value="Main Academic Block">Main Academic Block</option>
                      <option value="Commerce Wing">Commerce Wing</option>
                      <option value="BBA Faculty Wing">BBA Faculty Wing</option>
                      <option value="Language Departments Wing">Language Departments Wing</option>
                      <option value="Computer Science Lab">Computer Science Lab</option>
                      <option value="Principal Chambers">Principal Chambers</option>
                      <option value="Administrative Wing">Administrative Wing</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Room / Desk Number
                    </label>
                    <input
                      type="text"
                      value={editCabinDetails.room}
                      onChange={(e) => updateCabinHelper('room', e.target.value)}
                      placeholder="e.g. Room 302, 208"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    Full Cabin Description (Shown to Visitors & on Passes)
                  </label>
                  <input
                    type="text"
                    value={editingFaculty.cabin}
                    onChange={(e) => setEditingFaculty({ ...editingFaculty, cabin: e.target.value })}
                    placeholder="e.g. English Dept - Room 209, 2nd Floor"
                    className="w-full bg-slate-900 border border-slate-700 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-medium"
                    required
                  />
                </div>
              </div>

              {/* Row 4: Live Status & Specialization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    Live Availability Status
                  </label>
                  <select
                    value={editingFaculty.status}
                    onChange={(e) => setEditingFaculty({ ...editingFaculty, status: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer font-bold"
                  >
                    <option value="Available in Cabin" className="bg-slate-900 text-emerald-400">Available in Cabin</option>
                    <option value="In Lecture" className="bg-slate-900 text-rose-400">In Lecture</option>
                    <option value="In Faculty Meeting" className="bg-slate-900 text-amber-400">In Faculty Meeting</option>
                    <option value="On Leave" className="bg-slate-900 text-slate-400">On Leave</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    Specialization / Subjects Handled
                  </label>
                  <input
                    type="text"
                    value={editingFaculty.specialization || ''}
                    onChange={(e) => setEditingFaculty({ ...editingFaculty, specialization: e.target.value })}
                    placeholder="e.g. Business Economics, Kannada Sahitya"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              {/* Shortcut to Timetable */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTeacherId(editingFaculty.id);
                    setActiveTab('timetable');
                    setEditingFaculty(null);
                    showToast(`Opened weekly timetable configuration for ${editingFaculty.name}`, 'info');
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-all group"
                >
                  <Clock className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                  <span>Configure Weekly Timetable Slots for {editingFaculty.name}</span>
                </button>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    triggerSound('click');
                    setEditingFaculty(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-900/40 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Alterations</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ALTER CAMPUS FACILITY / STAFF ROOM / COMPUTER LAB MODAL */}
      {editingCampusFacility && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-xl p-6 shadow-2xl space-y-5 my-6 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Alter Facility / Room Location</span>
                    <span className="text-xs font-mono font-normal text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-lg border border-blue-500/20">
                      {editingCampusFacility.id}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Change floor level, room venue, direct phone number, and official email ID.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  triggerSound('click');
                  setEditingCampusFacility(null);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditFacility} className="space-y-4">
              
              {/* Facility Name */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  Facility / Room Name *
                </label>
                <input
                  type="text"
                  value={editingCampusFacility.name}
                  onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, name: e.target.value })}
                  placeholder="e.g. Third Floor Staff Room (Faculty Lounge) or Computer Lab 1"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  required
                />
              </div>

              {/* Category & In-charge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    Facility Category
                  </label>
                  <select
                    value={editingCampusFacility.category}
                    onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="Staff Room">Staff Room / Faculty Lounge</option>
                    <option value="Computer Lab">Computer Lab</option>
                    <option value="Administration">Administration & Secretariat</option>
                    <option value="Library">Library & Reading Hall</option>
                    <option value="Academic Wing">Academic Wing</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    In-Charge Person / Department
                  </label>
                  <input
                    type="text"
                    value={editingCampusFacility.inCharge || ''}
                    onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, inCharge: e.target.value })}
                    placeholder="e.g. BCA Faculty / Mr. Balaram M"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              {/* Location: Floor Level & Room Number */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Location Mapping (Floor, Room & Wing)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Floor Level *
                    </label>
                    <select
                      value={editingCampusFacility.floor}
                      onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, floor: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                    >
                      <option value="Ground Floor">Ground Floor</option>
                      <option value="1st Floor">1st Floor</option>
                      <option value="2nd Floor">2nd Floor</option>
                      <option value="3rd Floor">3rd Floor</option>
                      <option value="4th Floor">4th Floor</option>
                      <option value="5th Floor">5th Floor</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Room / Lab Number *
                    </label>
                    <input
                      type="text"
                      value={editingCampusFacility.room}
                      onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, room: e.target.value })}
                      placeholder="e.g. Room 303 or Lab 305"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Block / Wing
                    </label>
                    <input
                      type="text"
                      value={editingCampusFacility.wing || ''}
                      onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, wing: e.target.value })}
                      placeholder="e.g. BCA Tech Wing"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information (Phone number & Email ID) */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Direct Phone Number & Official Email
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Direct Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={editingCampusFacility.phone}
                      onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, phone: e.target.value })}
                      placeholder="e.g. 080-26610174 or +91 98860 00000"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                      required
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Direct extension or phone for this staff room / lab.</p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Direct Email ID *
                    </label>
                    <input
                      type="email"
                      value={editingCampusFacility.email}
                      onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, email: e.target.value })}
                      placeholder="e.g. staff.3rdfloor@bmsccm.ac.in"
                      className="w-full bg-slate-900 border border-slate-700 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                      required
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Official email for laboratory or staff room notifications.</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  Description / Amenities / Consultation Details
                </label>
                <textarea
                  rows={2}
                  value={editingCampusFacility.description || ''}
                  onChange={(e) => setEditingCampusFacility({ ...editingCampusFacility, description: e.target.value })}
                  placeholder="e.g. Systems equipped with Python, Java, SQL, Cloud IDEs. Open for student lab practicals."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl p-3 text-xs text-white outline-none resize-none"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    triggerSound('click');
                    setEditingCampusFacility(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-900/40 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Facility Alterations</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ADD CAMPUS FACILITY / ROOM MODAL */}
      {showAddFacilityModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl p-6 shadow-2xl space-y-5 my-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Add New Campus Facility or Lab</h3>
                  <p className="text-xs text-slate-400">Configure floor, room, phone, and email details.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddFacilityModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddFacilitySubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Facility Name *</label>
                <input
                  type="text"
                  value={newFacilityForm.name}
                  onChange={(e) => setNewFacilityForm({ ...newFacilityForm, name: e.target.value })}
                  placeholder="e.g. Third Floor Staff Room or Computer Lab 3"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Category</label>
                  <select
                    value={newFacilityForm.category}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="Staff Room">Staff Room</option>
                    <option value="Computer Lab">Computer Lab</option>
                    <option value="Administration">Administration</option>
                    <option value="Library">Library</option>
                    <option value="Academic Wing">Academic Wing</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">In-Charge</label>
                  <input
                    type="text"
                    value={newFacilityForm.inCharge}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, inCharge: e.target.value })}
                    placeholder="e.g. BCA Dept"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Floor Level *</label>
                  <select
                    value={newFacilityForm.floor}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, floor: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="Ground Floor">Ground Floor</option>
                    <option value="1st Floor">1st Floor</option>
                    <option value="2nd Floor">2nd Floor</option>
                    <option value="3rd Floor">3rd Floor</option>
                    <option value="4th Floor">4th Floor</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Room Number *</label>
                  <input
                    type="text"
                    value={newFacilityForm.room}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, room: e.target.value })}
                    placeholder="e.g. Room 303"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Block / Wing</label>
                  <input
                    type="text"
                    value={newFacilityForm.wing}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, wing: e.target.value })}
                    placeholder="e.g. BCA Wing"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Direct Phone Number *</label>
                  <input
                    type="tel"
                    value={newFacilityForm.phone}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, phone: e.target.value })}
                    placeholder="080-26610174"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Direct Email ID *</label>
                  <input
                    type="email"
                    value={newFacilityForm.email}
                    onChange={(e) => setNewFacilityForm({ ...newFacilityForm, email: e.target.value })}
                    placeholder="staff.3rdfloor@bmsccm.ac.in"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Description</label>
                <textarea
                  rows={2}
                  value={newFacilityForm.description}
                  onChange={(e) => setNewFacilityForm({ ...newFacilityForm, description: e.target.value })}
                  placeholder="Facility details, equipment, and consulting hours..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white outline-none resize-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddFacilityModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                >
                  Save Facility
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
