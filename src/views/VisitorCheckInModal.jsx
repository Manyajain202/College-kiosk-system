import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  X, 
  User, 
  Phone, 
  FileText, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Keyboard as KeyboardIcon,
  GraduationCap
} from 'lucide-react';
import { VirtualKeyboard } from '../components/VirtualKeyboard';

export const VisitorCheckInModal = () => {
  const { 
    activeModal, 
    setActiveModal, 
    checkInVisitor, 
    startVisitorSession, 
    setCurrentScreen,
    triggerSound, 
    showToast 
  } = useKiosk();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [category, setCategory] = useState('Parents');
  const [activeField, setActiveField] = useState('name');
  const [showKeyboard, setShowKeyboard] = useState(false);

  if (activeModal !== 'visitor-checkin') return null;

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!name.trim()) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (!phone.trim()) {
      showToast('Please enter your contact phone number.', 'error');
      return;
    }
    if (!purpose.trim()) {
      showToast('Please enter the primary purpose of your meeting.', 'error');
      return;
    }

    triggerSound('success');

    const sessionPayload = {
      name: name.trim(),
      phone: phone.trim(),
      purpose: purpose.trim(),
      category,
      checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Save visitor session
    if (typeof checkInVisitor === 'function') {
      checkInVisitor(sessionPayload);
    } else if (typeof startVisitorSession === 'function') {
      startVisitorSession(sessionPayload);
    }

    // Dismiss modal and open Campus Modules Hub
    setActiveModal(null);
    setCurrentScreen('visitor-hub');
  };

  // Quick fill demo buttons
  const handleDemoFill = (type) => {
    triggerSound('click');
    if (type === 'parent') {
      setName('Eleanor Vance');
      setPhone('9845012345');
      setPurpose('Parent-Teacher consultation regarding academic evaluation and attendance.');
      setCategory('Parents');
    } else {
      setName('Liam Chen');
      setPhone('9845067890');
      setPurpose('Inquiry regarding BCA Lab research and semester enrollment verification.');
      setCategory('Student');
    }
  };

  // Virtual keyboard callbacks
  const handleVirtualKeyPress = (char) => {
    if (activeField === 'name') setName(prev => prev + char);
    else if (activeField === 'phone') setPhone(prev => prev + char);
    else if (activeField === 'purpose') setPurpose(prev => prev + char);
  };

  const handleVirtualBackspace = () => {
    if (activeField === 'name') setName(prev => prev.slice(0, -1));
    else if (activeField === 'phone') setPhone(prev => prev.slice(0, -1));
    else if (activeField === 'purpose') setPurpose(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white relative">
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
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
              Visitor & Student Kiosk Check-in
            </span>
          </div>

          <h2 className="text-2xl font-bold font-display">Welcome to BMSCCM</h2>
          <p className="text-xs text-blue-100 mt-1">
            Please register your details to access the campus visitor hub & consultation modules.
          </p>

          {/* Quick Demo Pre-fill Pills */}
          <div className="flex items-center gap-2 pt-3">
            <span className="text-[10px] text-blue-200 uppercase font-semibold">Quick Demo Fill:</span>
            <button
              type="button"
              onClick={() => handleDemoFill('parent')}
              className="text-[11px] bg-white/10 hover:bg-white/20 border border-white/20 px-2.5 py-1 rounded-lg text-white font-medium transition-colors"
            >
              Fill Parent Visit
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('student')}
              className="text-[11px] bg-white/10 hover:bg-white/20 border border-white/20 px-2.5 py-1 rounded-lg text-white font-medium transition-colors"
            >
              Fill Student Inquiry
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Visitor Category Tabs */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              Visitor Classification
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Parents', label: 'Parents / Guardian' },
                { id: 'Student', label: 'Student / Scholar' },
                { id: 'Guest', label: 'Official Guest / Vendor' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    triggerSound('click');
                    setCategory(item.id);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                    category === item.id
                      ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-600/30'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span>Full Name</span>
                <span className="text-rose-400">*</span>
              </span>
              <span className="text-[10px] text-slate-500">Printed on entrance badge</span>
            </label>
            <input
              type="text"
              value={name}
              onFocus={() => setActiveField('name')}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-400" />
                <span>Contact Phone Number</span>
                <span className="text-rose-400">*</span>
              </span>
              <span className="text-[10px] text-slate-500">Used for pass confirmation</span>
            </label>
            <input
              type="tel"
              value={phone}
              onFocus={() => setActiveField('phone')}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all font-mono"
            />
          </div>

          {/* Purpose of Meeting */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Purpose of Meeting / Visit</span>
                <span className="text-rose-400">*</span>
              </span>
              <span className="text-[10px] text-slate-500">Shared with faculty</span>
            </label>
            <textarea
              rows={3}
              value={purpose}
              onFocus={() => setActiveField('purpose')}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Discussing project submission, admission counseling, or academic consultation..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl p-4 text-sm text-white placeholder-slate-600 outline-none transition-all resize-none"
            />
          </div>

          {/* Virtual Keyboard Toggle */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                triggerSound('click');
                setShowKeyboard(!showKeyboard);
              }}
              className="text-xs text-slate-400 hover:text-blue-400 flex items-center gap-1.5 font-medium"
            >
              <KeyboardIcon className="w-4 h-4 text-blue-400" />
              <span>{showKeyboard ? 'Hide Touch Screen Keyboard' : 'Open On-Screen Touch Keyboard'}</span>
            </button>
            <span className="text-[11px] text-slate-500">All fields required</span>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <span>Submit & Open Campus Modules</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </form>

      </div>

      {/* Touch Kiosk Virtual Keyboard */}
      <VirtualKeyboard
        isOpen={showKeyboard}
        onKeyPress={handleVirtualKeyPress}
        onBackspace={handleVirtualBackspace}
        onClose={() => setShowKeyboard(false)}
      />
    </div>
  );
};