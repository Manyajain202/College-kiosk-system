import React, { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import { 
  HelpCircle, 
  Search, 
  MessageSquare, 
  Send, 
  Sparkles, 
  ArrowLeft, 
  CheckCircle, 
  Bot, 
  FileCheck, 
  Ticket, 
  Printer, 
  X,
  ChevronRight,
  GraduationCap,
  CreditCard,
  FileText,
  AlertCircle,
  Building2
} from 'lucide-react';
import { faqList, bmsccmAdmissionInfo } from '../data/initialData';

export const InquiriesModule = () => {
  const { setCurrentScreen, triggerSound, visitorSession, showToast, collegeInfo } = useKiosk();

  const [activeTab, setActiveTab] = useState('concierge'); // 'concierge' | 'admissions-fees' | 'faqs'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Interactive Concierge Chat
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'bot',
      text: `Welcome ${visitorSession?.name || 'Visitor'} to BMS College of Commerce & Management (BMSCCM)! I am your interactive campus concierge. You can ask me about B.Com/BBA/BCA eligibility, fee payment modes, required documents, or meeting faculty.`,
      time: 'Just now'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [generatedTicket, setGeneratedTicket] = useState(null);

  const categories = ['All', 'Admissions', 'Fees', 'Meetings', 'Campus'];

  const filteredFaqs = faqList.filter(item => {
    const matchesSearch = item.q.toLowerCase().includes(searchQuery.toLowerCase()) || item.a.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleSendChat = (presetText) => {
    const textToSend = presetText || chatInput;
    if (!textToSend.trim()) return;

    triggerSound('click');
    const userMsg = {
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Generate intelligent contextual response for BMSCCM
    setTimeout(() => {
      triggerSound('notify');
      let botResponse = "For specific department inquiries, you can book a 15–30 minute meeting with the HOD or visit the Main Reception Desk at the ground floor.";
      const lower = textToSend.toLowerCase();

      if (lower.includes('fee') || lower.includes('payment') || lower.includes('dd') || lower.includes('draft') || lower.includes('cash')) {
        botResponse = "All fees at BMSCCM must be paid via Bank Draft (DD) in favour of 'BMS College of Commerce and Management' payable at Bangalore, or via NEFT/RTGS using official bank details from the accounts desk. Cash is strictly not accepted.";
      } else if (lower.includes('admission') || lower.includes('eligibility') || lower.includes('qualif') || lower.includes('puc') || lower.includes('10+2')) {
        botResponse = "Eligibility: Candidates who have completed 2-year Pre-University Course (PUC) of Karnataka State or 10+2 or its equivalent are eligible for B.Com, BBA, and BCA courses. Admissions are subject to approval by Bengaluru City University.";
      } else if (lower.includes('document') || lower.includes('certificate') || lower.includes('marksheet')) {
        botResponse = "Required Documents: SSLC/10th marks card photocopy, original PUC/10+2 marks card, Transfer Certificate (TC), Migration Certificate (for non-Karnataka/CBSE/ICSE), Aadhaar Card, Parent's PAN card copy, and passport-size photographs.";
      } else if (lower.includes('course') || lower.includes('bca') || lower.includes('bba') || lower.includes('b.com') || lower.includes('bcom')) {
        botResponse = "BMSCCM offers 3 premier undergraduate programs: B.Com (Commerce), BBA (Business Administration), and BCA (Computer Application), all affiliated to Bengaluru City University under the prestigious BMS Educational Trust.";
      } else if (lower.includes('principal') || lower.includes('dr. pankaj') || lower.includes('pankaj')) {
        botResponse = "Dr. Pankaj Choudhary is the Principal of BMSCCM. His office is located in the Heritage Wing, 1st Floor. Official email: principal@bmsccm.ac.in.";
      } else if (lower.includes('address') || lower.includes('where') || lower.includes('location') || lower.includes('phone')) {
        botResponse = "BMSCCM is located at No-97, Kavi Lakshmisha Rd, Opp to Jain College, Parvathipuram, Basavanagudi, Bengaluru 560004. College Phone: 080-26610174 | Website: www.bmsccm.ac.in.";
      } else if (lower.includes('meeting') || lower.includes('teacher') || lower.includes('hod') || lower.includes('faculty')) {
        botResponse = "You can schedule a consultation with any teacher or HOD right from this kiosk via the 'Book a Meeting' module. The faculty will receive an immediate notification on WhatsApp and Gmail.";
      }

      setChatMessages(prev => [...prev, {
        sender: 'bot',
        text: botResponse,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 500);
  };

  const handleGenerateTicket = () => {
    triggerSound('success');
    const ticketId = `BMS-INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    setGeneratedTicket({
      id: ticketId,
      name: visitorSession?.name || 'Visitor',
      phone: visitorSession?.phone || '080-26610174',
      subject: chatInput || visitorSession?.purpose || 'Admission & Fee Inquiry',
      desk: 'Admissions & Counseling Desk (Ground Floor)',
      createdAt: new Date().toLocaleString()
    });
    showToast(`Inquiry Ticket ${ticketId} issued.`, 'success');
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
          <span>Kiosk Module 04:</span>
          <span className="font-bold text-purple-400">Inquiries & Admissions Knowledgebase</span>
        </div>
      </div>

      {/* Hero Header with Navigation Tabs */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
            <HelpCircle className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Inquiries, Admissions & Fee Structure</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Official guidelines for Bengaluru City University courses at BMSCCM
            </p>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => {
              triggerSound('click');
              setActiveTab('concierge');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'concierge'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            AI Concierge
          </button>

          <button
            onClick={() => {
              triggerSound('click');
              setActiveTab('admissions-fees');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'admissions-fees'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Admissions & Fees</span>
          </button>

          <button
            onClick={() => {
              triggerSound('click');
              setActiveTab('faqs');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'faqs'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            FAQs
          </button>
        </div>
      </div>

      {/* VIEW 1: ADMISSIONS & FEES (Official BMSCCM Data from Project) */}
      {activeTab === 'admissions-fees' && (
        <div className="space-y-6">
          
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-blue-900/60 via-indigo-900/40 to-slate-900 border border-blue-500/30 rounded-3xl p-6 backdrop-blur-md shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                Official Regulations • Bengaluru City University
              </span>
              <h3 className="text-xl font-bold text-white mt-1">
                Admission Eligibility, Document Checklist & Fee Payment Regulations
              </h3>
              <p className="text-xs text-blue-200 mt-0.5">
                BMS College of Commerce and Management • Courses: B.Com, BBA, BCA
              </p>
            </div>

            <button
              onClick={handleGenerateTicket}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 shrink-0"
            >
              <Ticket className="w-4 h-4" />
              <span>Print Admissions Slip</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 1. Eligibility Criteria */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Course Eligibility Criteria</h4>
                  <p className="text-[11px] text-slate-400">Rules prescribed for candidate admission</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {bmsccmAdmissionInfo.eligibility.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Documents Required */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Required Documents Checklist</h4>
                  <p className="text-[11px] text-slate-400">Must be submitted at the time of admission</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {bmsccmAdmissionInfo.documents.map((doc, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-300 font-bold font-mono text-[11px] flex items-center justify-center shrink-0 border border-amber-500/30">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{doc}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* 3. Fee Structure & Payment Regulations */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Schedule of Fees & Payment Regulations</h4>
                <p className="text-[11px] text-slate-400">Official fee collection guidelines at BMSCCM</p>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
              <p className="font-semibold text-white mb-2">Schedule Notification:</p>
              <p>{bmsccmAdmissionInfo.scheduleOfFees}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  Accepted Modes of Payment
                </span>
                <ul className="space-y-2 text-xs text-slate-300">
                  {bmsccmAdmissionInfo.paymentRules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  Regulations & University Guidelines
                </span>
                <ul className="space-y-2 text-xs text-slate-300">
                  {bmsccmAdmissionInfo.paymentRegulations.map((reg, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-amber-400 font-bold">•</span>
                      <span>{reg}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* VIEW 2: AI CONCIERGE & FAQS */}
      {(activeTab === 'concierge' || activeTab === 'faqs') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Interactive Concierge AI Assistant */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex flex-col justify-between min-h-[550px]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Bot className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      BMSCCM Smart Concierge
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    </h3>
                    <p className="text-xs text-slate-400">Instant answers for admissions, faculty, courses & fee payments</p>
                  </div>
                </div>

                <button
                  onClick={handleGenerateTicket}
                  className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>Print Helpdesk Slip</span>
                </button>
              </div>

              {/* Quick Prompt Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-3 text-xs">
                <span className="text-[11px] text-slate-500 shrink-0">Ask:</span>
                {[
                  "What is the eligibility for BCA / BBA?",
                  "Can I pay fees by cash or DD?",
                  "What documents are needed for admission?",
                  "Where is Principal Dr. Pankaj Choudhary's office?"
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => handleSendChat(chip)}
                    className="px-3 py-1 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[11px] whitespace-nowrap transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Chat Messages */}
              <div className="space-y-3.5 max-h-[350px] overflow-y-auto p-2 pr-3">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 text-xs space-y-1 ${
                        msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-sm shadow-md'
                          : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-tl-sm'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.text}</p>
                      <span className={`text-[10px] block text-right ${msg.sender === 'user' ? 'text-blue-200' : 'text-slate-500'}`}>
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Input */}
            <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Ask about BMSCCM eligibility, DD payments, timings, or faculty..."
                className="flex-1 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 outline-none"
              />
              <button
                onClick={() => handleSendChat()}
                className="py-3 px-5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>Ask</span>
              </button>
            </div>
          </div>

          {/* Right: Searchable FAQs */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-purple-400" />
                  <span>Frequently Asked Questions</span>
                </h3>
                <span className="text-xs text-slate-500">{filteredFaqs.length} Guides</span>
              </div>

              {/* Category pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      triggerSound('click');
                      setSelectedCategory(cat);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                      selectedCategory === cat
                        ? 'bg-purple-600 text-white font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* FAQ List */}
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredFaqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800/80 space-y-1.5 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-white leading-snug">{faq.q}</h4>
                      <span className="text-[9px] uppercase font-bold text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded shrink-0">
                        {faq.category}
                      </span>
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Generated Inquiry Ticket Modal */}
      {generatedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto">
              <Ticket className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[10px] font-bold text-purple-300 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
                BMSCCM Official Helpdesk Slip
              </span>
              <h3 className="text-xl font-bold font-mono text-amber-400 mt-2">
                Ticket #{generatedTicket.id}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Please take this slip to the admissions or reception counter</p>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-left space-y-2 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Visitor:</span>
                <span className="text-white font-semibold">{generatedTicket.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Contact:</span>
                <span className="text-blue-400">{generatedTicket.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assigned Counter:</span>
                <span className="text-emerald-400 font-bold">{generatedTicket.desk}</span>
              </div>
              <div className="pt-2 border-t border-slate-800">
                <span className="text-slate-400 text-[11px]">Inquiry Topic:</span>
                <p className="text-slate-200 font-sans mt-0.5 text-xs">"{generatedTicket.subject}"</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  triggerSound('success');
                  window.print();
                }}
                className="py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Slip</span>
              </button>

              <button
                onClick={() => setGeneratedTicket(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
