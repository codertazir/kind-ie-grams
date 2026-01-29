
import React, { useState, useEffect } from 'react';
import { ViewMode, Submission } from './types';
import ContactForm from './components/ContactForm';
import AdminDashboard from './components/AdminDashboard';
import AdminLoginModal from './components/AdminLoginModal';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.USER_FORM);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchOrders = async () => {
    setIsSyncing(true);
    const data = await storageService.getGlobalSubmissions();
    setSubmissions(data);
    setIsSyncing(false);
  };

  useEffect(() => {
    if (view === ViewMode.ADMIN_DASHBOARD) {
      fetchOrders();
      // Set up polling for real-time updates every 10 seconds
      const interval = setInterval(fetchOrders, 10000);
      return () => clearInterval(interval);
    }
  }, [view]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setIsLoginModalOpen(false);
    setView(ViewMode.ADMIN_DASHBOARD);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setView(ViewMode.USER_FORM);
  };

  return (
    <div className="h-screen w-full bg-[#FAFAFA] relative overflow-hidden flex flex-col items-center justify-center font-inter">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-400 via-red-600 to-rose-700 z-50"></div>
      <div className="absolute -top-48 -left-48 w-[40rem] h-[40rem] bg-red-100/30 rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-blob"></div>
      <div className="absolute top-0 -right-24 w-[35rem] h-[35rem] bg-rose-100/30 rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-48 left-1/4 w-[45rem] h-[45rem] bg-rose-50/40 rounded-full mix-blend-multiply filter blur-[120px] opacity-60 animate-blob animation-delay-4000"></div>

      <main className="relative z-10 w-full max-w-4xl px-4 py-4 h-full flex items-center justify-center">
        {view === ViewMode.USER_FORM ? (
          <ContactForm onAdminClick={() => setIsLoginModalOpen(true)} />
        ) : (
          <div className="h-[85vh] overflow-y-auto w-full max-w-6xl mx-auto p-8 bg-white/90 backdrop-blur-xl rounded-[2.5rem] border border-white shadow-[0_32px_64px_-15px_rgba(0,0,0,0.1)] relative">
             {isSyncing && (
                <div className="absolute top-6 right-6 flex items-center space-x-2 text-[10px] font-black text-red-500 uppercase tracking-widest animate-pulse">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                  <span>Syncing Cloud Storage</span>
                </div>
             )}
             <AdminDashboard 
              submissions={submissions} 
              onLogout={handleLogout} 
              onRefresh={fetchOrders}
            />
          </div>
        )}
      </main>

      {/* Hidden Admin Trigger */}
      <footer className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => isAuthenticated ? setView(ViewMode.ADMIN_DASHBOARD) : setIsLoginModalOpen(true)}
          className="p-3 text-red-200 hover:text-red-500 transition-all duration-500 hover:rotate-90 focus:outline-none"
          title="Admin Access"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
          </svg>
        </button>
      </footer>

      {isLoginModalOpen && (
        <AdminLoginModal 
          onClose={() => setIsLoginModalOpen(false)} 
          onSuccess={handleLoginSuccess} 
        />
      )}
    </div>
  );
};

export default App;
