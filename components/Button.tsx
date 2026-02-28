import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'glass';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className, 
  disabled, 
  ...props 
}) => {
  const baseStyles = "relative px-10 py-5 rounded-[28px] font-black uppercase tracking-[0.2em] text-[11px] transition-all duration-500 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed select-none active:scale-[0.95] group overflow-hidden border-2 whitespace-nowrap shadow-xl";
  
  const variants = {
    primary: "bg-emerald-500 border-emerald-400 text-white shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:brightness-105",
    secondary: "bg-slate-900 dark:bg-slate-800 border-slate-800 text-white hover:bg-slate-800 shadow-slate-900/10",
    outline: "bg-transparent border-slate-200 dark:border-white/10 text-muted hover:text-emerald-500 hover:border-emerald-500/40 hover:bg-emerald-500/5 shadow-none",
    danger: "bg-rose-500 border-rose-400 text-white shadow-rose-500/20 hover:brightness-105",
    ghost: "border-transparent text-muted hover:text-main hover:bg-slate-100/50 shadow-none",
    glass: "bg-white/10 dark:bg-black/10 border-white/20 text-main hover:bg-white/20 backdrop-blur-xl shadow-none"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {/* Dynamic Shine Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
      
      {isLoading ? (
        <svg className="animate-spin h-5 w-5 mr-3 text-current" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : null}
      
      <span className="relative z-10 flex items-center gap-3">{children}</span>
    </button>
  );
};