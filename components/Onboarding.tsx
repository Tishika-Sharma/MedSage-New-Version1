
import React, { useState } from 'react';
import { Button } from './Button';

interface OnboardingProps {
  onComplete: () => void;
}

const IconWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="w-24 h-24 bg-emerald-50 rounded-[32px] mb-8 flex items-center justify-center shadow-inner border border-emerald-100/50">
    {children}
  </div>
);

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [buddyName, setBuddyName] = useState('Luna');

  const steps = [
    {
      title: "Meet Your Buddy",
      description: "Every journey is better with a friend. Give your AI health buddy a name. They will help you track your habits, learn what makes you feel good, and give you simple advice every day.",
      type: 'name_entry',
      icon: (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600 animate-buddy">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="10" strokeOpacity="0.1" />
        </svg>
      ),
    },
    {
      title: "Your Health Home",
      description: "See how you're doing at a glance. We track your movement, mood, and meals to give you a 'Health Score' that shows your progress clearly and simply.",
      icon: (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
          <path d="M3 3v18h18" />
          <path d="M18 17l-6-6-4 4-4-4" />
          <circle cx="18" cy="17" r="2" />
        </svg>
      ),
    },
    {
      title: "Food & Medicine",
      description: "Keep all your information in one place. Easily log what you eat and which medicines you take to make sure you're always on top of your daily routine.",
      icon: (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
          <path d="M20 12h-4l-3 9L9 3l-3 9H2" />
          <path d="M18 5h-1V4a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v1H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" strokeOpacity="0.2" />
        </svg>
      ),
    },
    {
      title: "Daily Plans",
      description: "Get a plan that fits you. Whether it's period tracking or exercise logs, your buddy will help you stay active and feel balanced with easy-to-follow steps.",
      icon: (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2v20M2 12h20" strokeOpacity="0.1" />
          <path d="M12 15l-3-3 3-3 3 3-3 3z" />
        </svg>
      ),
    },
    {
      title: "Reach Your Goals",
      description: "Set big goals and watch yourself get there. Your buddy learns from your chat sessions and logs to help you live a longer, happier life.",
      icon: (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
          <path d="M12 8l-4 8h8l-4-8z" />
          <circle cx="12" cy="12" r="10" strokeOpacity="0.1" />
          <path d="M9 21h6" />
        </svg>
      ),
    },
    {
      title: "Safe Records",
      description: "Keep your test results and doctor's notes safe. Our smart scanner can read your papers and help your buddy give you even better advice.",
      icon: (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M12 8v4" strokeOpacity="0.3" />
          <path d="M12 16h.01" strokeOpacity="0.3" />
        </svg>
      ),
    },
  ];

  const handleNext = () => {
    if (step === 0) {
      localStorage.setItem('medsage_buddy_name', buddyName || 'Luna');
    }
    
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="bg-white clinical-glass max-w-xl w-full overflow-hidden relative border-4 border-white shadow-[0_50px_100px_-20px_rgba(15,23,42,0.4)] rounded-[48px]">
        <div className="p-12 flex flex-col items-center text-center">
          <IconWrapper>
            {steps[step].icon}
          </IconWrapper>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight leading-none">{steps[step].title}</h2>
          <p className="text-slate-500 mb-10 leading-relaxed font-bold text-sm px-6 opacity-80">{steps[step].description}</p>
          
          {step === 0 && (
            <div className="w-full mb-10 animate-in zoom-in-95 duration-500">
              <label className="text-[10px] font-black uppercase text-emerald-600 tracking-[0.3em] mb-4 block">Give Them a Name</label>
              <input 
                type="text" 
                maxLength={16}
                placeholder="e.g. LUNA"
                className="w-full text-center py-6 bg-slate-50/50 border-2 border-slate-100 rounded-[32px] text-3xl font-black text-slate-900 outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner tracking-tight uppercase"
                value={buddyName}
                onChange={(e) => setBuddyName(e.target.value)}
              />
            </div>
          )}

          <div className="flex gap-3 mb-12">
            {steps.map((_, i) => (
              <div key={i} className={`h-2 rounded-full transition-all duration-700 ${i === step ? 'w-12 bg-emerald-500' : 'w-2 bg-slate-100'}`} />
            ))}
          </div>

          <div className="w-full">
            <Button onClick={handleNext} className="w-full py-6 text-lg font-black rounded-[32px] brand-gradient shadow-2xl group flex items-center justify-center gap-4">
              <span>{step === steps.length - 1 ? "Let's Get Started" : "Continue"}</span>
              <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
