import React, { useState, useEffect, useRef } from 'react';
import { SignupForm } from './components/SignupForm';
import { LoginForm } from './components/LoginForm';
import { Dashboard } from './components/Dashboard';
import { ProfileView } from './components/ProfileView';
import { ChatView } from './components/ChatView';
import { MindsetView } from './components/MindsetView';
import { WaterView } from './components/WaterView';
import { MealView } from './components/MealView';
import { MedicationView } from './components/MedicationView';
import { WorkoutTracker } from './components/WorkoutTracker';
import { GoalsView } from './components/GoalsView';
import { DocumentView } from './components/DocumentView';
import { ProtocolView } from './components/ProtocolView';
import { SettingsView } from './components/SettingsView';
import { TimelineView } from './components/TimelineView';
import { AuthGuard } from './components/AuthGuard';
import { Logo } from './components/Logo';
import { WomensHealthView } from './components/WomensHealthView';
import { Button } from './components/Button';

type Page = 'landing' | 'login' | 'signup' | 'dashboard' | 'profile' | 'chat' | 'mindset' | 'water' | 'meals' | 'meds' | 'workouts' | 'goals' | 'documents' | 'protocol' | 'settings' | 'timeline' | 'womens_health';
type Theme = 'light' | 'dark' | 'sea';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [userName, setUserName] = useState<string>('');
  const [theme, setTheme] = useState<Theme>('light');

  // Handle Theme and Persistence
  useEffect(() => {
    const savedTheme = localStorage.getItem('medsage_theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    }
    
    const storedName = localStorage.getItem('medsage_user_name');
    if (storedName) setUserName(storedName);
  }, []);

  // Update DOM when theme changes
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    // Only set dashboard mesh on non-signup, non-login, non-landing pages
    const isAuthPage = ['landing', 'login', 'signup'].includes(currentPage);
    if (!isAuthPage) {
      document.body.className = theme === 'light' ? 'dashboard-mesh' : '';
    } else {
      document.body.className = '';
    }
  }, [theme, currentPage]);

  const handleLogout = () => {
    localStorage.removeItem('medsage_user_id');
    localStorage.removeItem('medsage_user_name');
    localStorage.removeItem('medsage_user_email');
    setUserName('');
    setCurrentPage('login');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing': return <Landing onNavigate={handleNavigate} />;
      case 'signup': return <SignupForm onNavigate={handleNavigate} />;
      case 'login': return <LoginForm onNavigate={handleNavigate} onLoginSuccess={(name) => { setUserName(name); handleNavigate('dashboard'); }} />;
      case 'dashboard': return <AuthGuard onNavigate={handleNavigate}><Dashboard onNavigate={handleNavigate} onLogout={handleLogout} userName={userName} /></AuthGuard>;
      case 'profile': return <AuthGuard onNavigate={handleNavigate}><ProfileView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'chat': return <AuthGuard onNavigate={handleNavigate}><ChatView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'mindset': return <AuthGuard onNavigate={handleNavigate}><MindsetView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'water': return <AuthGuard onNavigate={handleNavigate}><WaterView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'meals': return <AuthGuard onNavigate={handleNavigate}><MealView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'meds': return <AuthGuard onNavigate={handleNavigate}><MedicationView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'workouts': return <AuthGuard onNavigate={handleNavigate}><WorkoutTracker onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'goals': return <AuthGuard onNavigate={handleNavigate}><GoalsView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'documents': return <AuthGuard onNavigate={handleNavigate}><DocumentView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'protocol': return <AuthGuard onNavigate={handleNavigate}><ProtocolView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'womens_health': return <AuthGuard onNavigate={handleNavigate}><WomensHealthView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      case 'settings': return <AuthGuard onNavigate={handleNavigate}><SettingsView onNavigate={handleNavigate} onLogout={handleLogout} theme={theme} onThemeChange={(t) => { setTheme(t); localStorage.setItem('medsage_theme', t); }} /></AuthGuard>;
      case 'timeline': return <AuthGuard onNavigate={handleNavigate}><TimelineView onNavigate={handleNavigate} onLogout={handleLogout} /></AuthGuard>;
      default: return <Landing onNavigate={handleNavigate} />;
    }
  };

  return <div className="min-h-screen bg-transparent">{renderPage()}</div>;
};

const Landing: React.FC<{ onNavigate: (p: Page) => void }> = ({ onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);
  const featureSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsVisible(true);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.15 });

    sectionsRef.current.forEach(section => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToFeatures = () => {
    featureSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-white selection:bg-teal-500/30 overflow-x-hidden">
      <div className="cinematic-bg animate-drift"></div>
      <div className="film-grain"></div>

      <header className="fixed top-0 left-0 right-0 z-[200] px-10 py-8 flex items-center justify-between animate-in fade-in duration-[2000ms]">
        <div className="flex items-center gap-3">
          <Logo size={28} />
          <span className="text-lg font-display font-light tracking-[0.3em] uppercase opacity-80 !text-white">MedSage</span>
        </div>
        <div className="flex items-center gap-10">
          <button onClick={() => onNavigate('login')} className="text-[10px] font-bold uppercase tracking-[0.4em] opacity-40 hover:opacity-100 transition-opacity !text-white">Sign In</button>
          <button onClick={() => onNavigate('signup')} className="px-6 py-2.5 rounded-full glass-premium text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-white/10 transition-all !text-emerald-400 border border-emerald-400/30">Sign Up</button>
        </div>
      </header>

      <main className="relative z-10 pt-32 px-10">
        <section className="min-h-[90vh] flex flex-col items-center justify-center text-center space-y-16">
          <div className="relative group">
             <div className="absolute inset-0 bg-teal-500/20 blur-[100px] rounded-full group-hover:scale-125 transition-transform duration-[3s]"></div>
             <div className="w-64 h-64 md:w-80 md:h-80 relative">
                <svg viewBox="0 0 200 200" className="w-full h-full opacity-60">
                   <defs>
                      <linearGradient id="orbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                         <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                         <stop offset="100%" stopColor="rgba(13, 148, 136, 0.2)" />
                      </linearGradient>
                      <filter id="glassBlur">
                         <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
                      </filter>
                   </defs>
                   <path d="M100 20 C140 20 180 60 180 100 C180 140 140 180 100 180 C60 180 20 140 20 100 C20 60 60 20 100 20Z" fill="url(#orbGrad)" filter="url(#glassBlur)" />
                   <circle cx="80" cy="70" r="40" fill="rgba(255,255,255,0.1)" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                   <Logo size={80} className="opacity-40 blur-[2px]" />
                </div>
             </div>
          </div>

          <div className={`space-y-10 transition-all duration-[2000ms] ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h1 className="text-5xl md:text-[8rem] font-display font-light leading-none tracking-tighter !text-white">
              Smart Health. <br />
              <span className="font-black italic opacity-90 !text-white">Made Simple.</span>
            </h1>
            <p className="text-lg md:text-2xl text-slate-400 font-light max-w-2xl mx-auto leading-relaxed tracking-wide">
              The easy way to reach your health goals. Get personalized advice and stay on top of your daily habits with ease.
            </p>
            <div className="pt-10 flex flex-col md:flex-row items-center justify-center gap-6">
              <button 
                onClick={() => onNavigate('signup')}
                className="group relative px-12 py-6 rounded-full glass-premium border-emerald-500/30 overflow-hidden transition-all hover:scale-105 active:scale-95 bg-emerald-500/5 shadow-[0_0_40px_rgba(16,185,129,0.1)]"
              >
                <span className="relative z-10 text-[11px] font-black uppercase tracking-[0.5em] !text-emerald-400">Start Your Health Journey</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
