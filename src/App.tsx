import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { UserProfile, UserRole } from './types';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { LayoutDashboard, Users, Wrench, FileText, MessageSquare, LogOut, Loader2, Menu, X } from 'lucide-react';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

// Pages (to be implemented)
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Repairs from './pages/Repairs';
import Invoices from './pages/Invoices';
import Messaging from './pages/Messaging';
import Login from './pages/Login';
import Signup from './pages/Signup';

function AppLayout({ user, children }: { user: UserProfile | null, children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      toast.error('Erreur lors de la déconnexion');
    }
  };

  const navItems = [
    { label: 'Tableau de bord', icon: LayoutDashboard, path: '/' },
    { label: 'Clients', icon: Users, path: '/clients' },
    { label: 'Réparations', icon: Wrench, path: '/repairs' },
    { label: 'Factures', icon: FileText, path: '/invoices' },
    { label: 'Messages', icon: MessageSquare, path: '/messages' },
  ];

  if (!user) return <div className="min-h-screen bg-app-bg text-text-bright">{children}</div>;

  return (
    <div className="flex h-screen bg-app-bg text-text-bright font-sans overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 glass transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-8 flex items-center gap-3">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center font-bold text-app-bg shadow-[0_0_20px_rgba(0,255,136,0.3)]">
              PC
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tighter">DOCTEUR PC</h1>
              <p className="text-[10px] text-text-dim uppercase tracking-widest font-bold">Maintenance</p>
            </div>
          </div>

          <nav className="flex-1 px-4 mt-4 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm border border-transparent hover:bg-white/5 hover:border-glass-border ${window.location.pathname === item.path ? 'bg-white/10 text-text-bright border-glass-border shadow-sm' : 'text-text-dim hover:text-text-bright'}`}
              >
                <item.icon size={18} className={window.location.pathname === item.path ? 'text-accent' : ''} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="p-6 border-t border-glass-border">
            <div className="flex items-center gap-3 px-2 py-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-text-bright font-bold border border-glass-border shadow-inner">
                {user.displayName?.charAt(0) || user.email.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate text-text-bright">{user.displayName || 'Utilisateur'}</p>
                <p className="text-[10px] text-text-dim truncate">{user.email}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 rounded-xl text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-6 lg:px-10 shrink-0 z-30">
          <button 
            className="lg:hidden p-2 text-text-dim hover:text-text-bright transition-colors" 
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex-1 flex justify-between items-center ml-4 lg:ml-0">
            <div className="hidden sm:block">
              <p className="text-xs text-text-dim font-medium">Portail de gestion - Abidjan, CI</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end mr-2">
                <span className="text-[10px] font-bold text-accent uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-accent/30 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                  Atlas Connecté
                </span>
                <span className="text-[10px] text-text-dim mt-0.5">docteur-pc.ci</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8">
          {children}
        </div>
        
        {/* Version Info Footer */}
        <div className="p-6 text-[10px] text-text-dim flex justify-between items-center border-t border-glass-border/30 bg-black/20">
          <div className="flex gap-4">
            <span>Version Pro 2.4.0</span>
            <span>Docteur PC Côte d'Ivoire</span>
          </div>
          <span>https://ais-pre-dev-project1.app</span>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else {
          // If no doc exists, create a default one (usually happens on first signup)
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName: user.displayName || '',
            role: UserRole.TECHNICIAN,
            createdAt: new Date(),
          };
          // We'll trust the signup flow to handle this, but for safety:
          setUserProfile(newProfile);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <Router>
      <AppLayout user={userProfile}>
        <Routes>
          <Route path="/login" element={!userProfile ? <Login /> : <Navigate to="/" />} />
          <Route path="/signup" element={!userProfile ? <Signup /> : <Navigate to="/" />} />
          
          <Route path="/" element={userProfile ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/clients" element={userProfile ? <Clients /> : <Navigate to="/login" />} />
          <Route path="/repairs" element={userProfile ? <Repairs /> : <Navigate to="/login" />} />
          <Route path="/invoices" element={userProfile ? <Invoices /> : <Navigate to="/login" />} />
          <Route path="/messages" element={userProfile ? <Messaging /> : <Navigate to="/login" />} />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AppLayout>
      <Toaster position="top-right" />
    </Router>
  );
}
