
import React, { useState } from 'react';
import { api } from '../services/api';
import { Button } from './Button';
import { Logo } from './Logo';

interface LoginFormProps {
  onNavigate: (page: any) => void;
  onLoginSuccess: (name: string) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onNavigate, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.login(email, password);
      setLoading(false);
      
      if (res.success && res.user_id) {
        localStorage.setItem('medsage_user_id', res.user_id);
        localStorage.setItem('medsage_user_name', res.full_name || 'User');
        localStorage.setItem('medsage_user_email', res.email || email);
        
        // Fetch full profile to get gender
        console.log('LoginForm: Fetching profile to get gender...');
        const profile = await api.getProfile(res.user_id);
        console.log('LoginForm: Profile received:', { gender: profile?.personal_info?.gender });
        if (profile?.personal_info?.gender) {
          const genderValue = profile.personal_info.gender;
          console.log('LoginForm: Setting gender to', genderValue);
          localStorage.setItem('medsage_user_gender', genderValue);
        } else {
          console.warn('LoginForm: Gender not found in profile, keeping existing or setting to other');
        }
        
        onLoginSuccess(res.full_name || 'User');
      } else {
        setError(res.message);
      }
    } catch (err: any) {
      setLoading(false);
      console.error('LoginForm: Error during login:', err);
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex bg-white lg:bg-[#F9FBFA]">
      {/* Left Side - Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md bg-white lg:rounded-[48px] lg:p-12 lg:shadow-3xl lg:shadow-emerald-900/5 lg:border lg:border-slate-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center mb-6">
              <Logo size={64} className="animate-float" />
            </div>
            <h2 className="text-3xl font-black text-black tracking-tight">Welcome Back</h2>
            <p className="text-black mt-2 font-bold opacity-80">Continue your personalized health journey.</p>
          </div>

          {error && <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            {error}
          </div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-black text-black mb-2 px-1">Email Address</label>
              <input 
                type="email" required className="w-full px-5 py-4 rounded-[20px] border border-slate-200 bg-slate-50/50 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-black"
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <div className="flex justify-between mb-2 px-1">
                <label className="block text-sm font-black text-black">Password</label>
                <button type="button" className="text-xs text-emerald-600 font-black hover:underline">Forgot password?</button>
              </div>
              <input 
                type="password" required className="w-full px-5 py-4 rounded-[20px] border border-slate-200 bg-slate-50/50 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-black"
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" isLoading={loading} className="w-full py-5 text-xl font-black rounded-[24px] brand-gradient shadow-2xl shadow-emerald-500/20 active:scale-95 transition-all">
              Sign In
            </Button>

            <div className="text-center pt-4">
              <p className="text-black text-sm font-bold">
                New to MedSage?{' '}
                <button 
                  type="button" 
                  onClick={() => onNavigate('signup')} 
                  className="text-emerald-600 font-black hover:underline"
                >
                  Create an account
                </button>
              </p>
            </div>
          </form>
        </div>
        <button 
          onClick={() => onNavigate('landing')}
          className="mt-12 flex items-center gap-2 text-black hover:text-emerald-600 font-black text-sm transition-colors group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Return Home
        </button>
      </div>

      {/* Right Side - Visual / Friendly message */}
      <div className="hidden lg:flex flex-1 bg-emerald-50 items-center justify-center p-12 relative overflow-hidden">
        {/* Dynamic decorative blobs adapted for light background */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-sky-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="max-w-md text-black z-10 animate-in slide-in-from-right duration-700">
           <h3 className="text-5xl font-black mb-8 leading-tight text-black">Your daily dose of wellness.</h3>
           <p className="text-xl text-black font-bold leading-relaxed mb-10 opacity-80">
             "Health is the greatest gift, contentment the greatest wealth, faithfulness the best relationship."
           </p>
           <div className="bg-white/90 backdrop-blur-xl border border-emerald-100 p-8 rounded-[40px] shadow-2xl">
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-3xl shadow-sm">✨</div>
                 <p className="font-black text-lg tracking-tight text-black">Friendly Health Tip</p>
              </div>
              <p className="text-black font-bold text-lg leading-relaxed italic">
                Taking a 5-minute walk every hour can boost your focus and circulation by up to 15%.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};
