import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  Users, 
  Search, 
  MapPin, 
  Mail, 
  Phone, 
  Calendar, 
  Clock, 
  ArrowLeft, 
  Building2, 
  Sparkles, 
  Compass, 
  ChevronDown, 
  ChevronUp, 
  X,
  Award,
  Layers,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { hierarchyLevels } from '../data/initialData';

export const FacultyDirectoryModule = () => {
  const { 
    facultyList, 
    departments, 
    setCurrentScreen, 
    triggerSound, 
    showToast 
  } = useKiosk();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedTeacherId, setExpandedTeacherId] = useState(null);
  const [campusMapCabin, setCampusMapCabin] = useState(null);

  // Filter faculty
  const filteredFaculty = facultyList.filter(f => {
    const matchesSearch = 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.cabin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.phone.includes(searchQuery);

    const matchesDept = selectedDept === 'All' || f.department === selectedDept;
    const matchesStatus = statusFilter === 'All' || f.status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const handleBookWithFaculty = (facultyId) => {
    triggerSound('success');
    setCurrentScreen('book-meeting');
  };

  // Helper for faculty initials badge
  const getInitials = (name) => {
    return name
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
      .split(' ')
      .map(part => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const getHierarchyBadgeColor = (level) => {
    switch (level) {
      case 1:
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 2:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 3:
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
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
          <span>Kiosk Module 02:</span>
          <span className="font-bold text-emerald-400">Faculty & Staff Directory</span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Faculty & Staff Directory</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              BMSCCM faculty roster • Real-time cabin availability, official emails & phone numbers
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, email, cabin..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Department & Presence Filters */}
      <div className="space-y-3">
        
        {/* Department Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] flex items-center gap-1 shrink-0">
            <Building2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Department:</span>
          </span>
          <button
            onClick={() => {
              triggerSound('click');
              setSelectedDept('All');
            }}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border ${
              selectedDept === 'All'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            All Departments ({facultyList.length})
          </button>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => {
                triggerSound('click');
                setSelectedDept(dept);
              }}
              className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all border ${
                selectedDept === dept
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-md font-bold'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Presence / Availability Status */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold text-[11px]">Live Availability:</span>
          {['All', 'Available in Cabin', 'In Lecture', 'In Faculty Meeting', 'On Leave'].map((st) => (
            <button
              key={st}
              onClick={() => {
                triggerSound('click');
                setStatusFilter(st);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                statusFilter === st
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

      </div>

      {/* Faculty Cards Grid - Pure typography and clean badges, NO pictures */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFaculty.map((teacher) => {
          const isAvail = teacher.status === "Available in Cabin";
          const isExpanded = expandedTeacherId === teacher.id;
          const initials = getInitials(teacher.name);

          return (
            <div
              key={teacher.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-xl backdrop-blur-md flex flex-col justify-between transition-all"
            >
              <div>
                
                {/* Header: Initials Badge + Name + Availability */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    {/* Sleek Typography Initials Avatar */}
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 flex items-center justify-center text-white font-extrabold font-mono text-base border border-blue-400/40 shadow-inner shrink-0">
                      {initials}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white leading-tight">{teacher.name}</h3>
                      {teacher.designation === 'HOD' ? (
                        <span className="text-[11px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 inline-block mt-0.5">
                          HOD
                        </span>
                      ) : teacher.designation === 'Principal' ? (
                        <span className="text-[11px] text-purple-300 font-bold bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30 inline-block mt-0.5">
                          Principal
                        </span>
                      ) : (
                        <p className="text-xs text-blue-400 font-medium mt-0.5">{teacher.designation || 'Assistant Professor'}</p>
                      )}
                    </div>
                  </div>

                  {/* Real-time Availability Pill */}
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 border ${
                      isAvail ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' :
                      teacher.status === 'On Leave' ? 'bg-slate-800 text-slate-400 border-slate-700' :
                      'bg-amber-500/20 text-amber-400 border-amber-500/40'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${
                        isAvail ? 'bg-emerald-400 animate-pulse' :
                        teacher.status === 'On Leave' ? 'bg-slate-500' : 'bg-amber-400'
                      }`}></span>
                      <span>{teacher.status}</span>
                    </span>
                  </div>
                </div>

                {/* Department Tag (Clean, no redundant hierarchy tags) */}
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-medium text-slate-300 bg-slate-950 px-2.5 py-0.5 rounded-md border border-slate-800">
                    {teacher.department}
                  </span>
                </div>

                {/* Contact & Cabin Information Card */}
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/90 space-y-2 text-xs font-mono">
                  
                  {/* Phone */}
                  <div className="flex items-center justify-between text-slate-300">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="font-semibold">{teacher.phone}</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-sans">WhatsApp Active</span>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-2 text-slate-300 truncate">
                    <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{teacher.email}</span>
                  </div>

                  {/* Cabin Location */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-300 font-sans">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span className="text-xs font-medium">{teacher.cabin}</span>
                    </div>
                    <button
                      onClick={() => {
                        triggerSound('click');
                        setCampusMapCabin(teacher);
                      }}
                      title="Show Walking Route on Campus Map"
                      className="p-1 text-[10px] bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded border border-blue-500/30 flex items-center gap-1 font-sans"
                    >
                      <Compass className="w-3 h-3" />
                      <span>Route</span>
                    </button>
                  </div>
                </div>

                {/* Timetable Accordion */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5">
                    <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                      Weekly Schedule Overview (Monday):
                    </p>
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {teacher.timetable?.Monday?.slice(0, 5).map((slot, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[10px] bg-slate-950 px-2 py-1 rounded border border-slate-800">
                          <span className="font-mono text-slate-300">{slot.time}</span>
                          <span className="text-slate-200 font-medium truncate max-w-[140px]">{slot.title}</span>
                          <span className={`text-[9px] font-bold uppercase ${slot.status === 'free' ? 'text-blue-400' : 'text-slate-500'}`}>
                            {slot.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Bottom Actions */}
              <div className="pt-4 mt-4 border-t border-slate-800 flex items-center gap-2">
                <button
                  onClick={() => {
                    triggerSound('click');
                    setExpandedTeacherId(isExpanded ? null : teacher.id);
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <span>{isExpanded ? 'Hide Schedule' : 'View Timetable'}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleBookWithFaculty(teacher.id)}
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-md shadow-blue-600/30 transition-all active:scale-95"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Meet</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {filteredFaculty.length === 0 && (
        <div className="text-center py-12 bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-400">
          <p className="text-base font-bold">No faculty members found matching your search.</p>
          <p className="text-xs text-slate-500 mt-1">Try resetting the department, tier, or status filter.</p>
        </div>
      )}

      {/* Campus Cabin Route Map Modal */}
      {campusMapCabin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Cabin Navigation Route</h3>
              </div>
              <button
                onClick={() => setCampusMapCabin(null)}
                className="w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold font-mono">
                  {getInitials(campusMapCabin.name)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{campusMapCabin.name}</h4>
                  <p className="text-xs text-blue-400">{campusMapCabin.cabin}</p>
                </div>
              </div>

              {/* Step-by-Step Directions */}
              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-start gap-2 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 font-bold flex items-center justify-center shrink-0">1</span>
                  <span>From this Entrance Kiosk, proceed straight through the <strong>Central Atrium</strong>.</span>
                </div>
                <div className="flex items-start gap-2 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 font-bold flex items-center justify-center shrink-0">2</span>
                  <span>Take the <strong>North Elevator / Stairs</strong> to the designated floor.</span>
                </div>
                <div className="flex items-start gap-2 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 font-bold flex items-center justify-center shrink-0">3</span>
                  <span>Locate the door sign for <strong>{campusMapCabin.cabin}</strong>. Contact: {campusMapCabin.phone}.</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setCampusMapCabin(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
            >
              Close Navigation
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
