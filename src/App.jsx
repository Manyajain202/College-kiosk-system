import React from 'react';
import { KioskProvider, useKiosk } from './context/KioskContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeScreen } from './views/HomeScreen';
import { VisitorHub } from './views/VisitorHub';
import { BookMeetingModule } from './views/BookMeetingModule';
import { FacultyDirectoryModule } from './views/FacultyDirectoryModule';
import { ContactDetailsModule } from './views/ContactDetailsModule';
import { InquiriesModule } from './views/InquiriesModule';
import { AdminDashboard } from './views/AdminDashboard';
import { VisitorCheckInModal } from './views/VisitorCheckInModal';
import { AdminLoginModal } from './views/AdminLoginModal';
import { NotificationModal } from './components/NotificationModal';
import { KioskPassModal } from './components/KioskPassModal';
import { InformationModal } from './views/InformationModal';
import { QuickMeetingLookupModal } from './views/QuickMeetingLookupModal';
import { Bell, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

const KioskMainApp = () => {
  const { currentScreen, toastMessage, highContrast } = useKiosk();

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-blue-600 selection:text-white ${
      highContrast ? 'contrast-125 brightness-110' : ''
    }`}>
      
      {/* Kiosk Sticky Navigation Header */}
      <Header />

      {/* Main Dynamic Screen View */}
      <main className="flex-1 w-full relative overflow-x-hidden">
        {currentScreen === 'home' && <HomeScreen />}
        {currentScreen === 'visitor-hub' && <VisitorHub />}
        {currentScreen === 'book-meeting' && <BookMeetingModule />}
        {currentScreen === 'faculty-directory' && <FacultyDirectoryModule />}
        {currentScreen === 'contact-details' && <ContactDetailsModule />}
        {currentScreen === 'inquiries' && <InquiriesModule />}
        {currentScreen === 'admin-dashboard' && <AdminDashboard />}
      </main>

      {/* Persistent Kiosk Footer */}
      <Footer />

      {/* Modals & Dialogs */}
      <VisitorCheckInModal />
      <AdminLoginModal />
      <NotificationModal />
      <KioskPassModal />
      <InformationModal />
      <QuickMeetingLookupModal />

      {/* Touch-Friendly Global Kiosk Toast */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 max-w-md animate-in slide-in-from-top-4 duration-300">
          <div className={`p-4 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-3 ${
            toastMessage.type === 'error'
              ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
              : toastMessage.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
              : 'bg-blue-950/90 border-blue-500/50 text-blue-200'
          }`}>
            {toastMessage.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <Info className="w-5 h-5 text-blue-400 shrink-0" />
            )}
            <p className="text-xs font-semibold leading-snug">{toastMessage.message}</p>
          </div>
        </div>
      )}

    </div>
  );
};

export default function App() {
  return (
    <KioskProvider>
      <KioskMainApp />
    </KioskProvider>
  );
}
