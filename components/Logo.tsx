import React from 'react';

export const Logo: React.FC<{ size?: number; className?: string; onClick?: () => void }> = ({ size = 40, className = "", onClick }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 512 512" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} select-none transition-transform duration-500`}
    onClick={onClick}
  >
    <defs>
      {/* Lime to Emerald Gradient - Left Shape */}
      <linearGradient id="logo-grad-green" x1="100" y1="150" x2="350" y2="450" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#86efac" />
        <stop offset="40%" stopColor="#4ade80" />
        <stop offset="100%" stopColor="#10b981" />
      </linearGradient>

      {/* Cyan to Teal Gradient - Right Shape */}
      <linearGradient id="logo-grad-teal" x1="400" y1="200" x2="200" y2="480" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#22d3ee" />
        <stop offset="50%" stopColor="#0891b2" />
        <stop offset="100%" stopColor="#0e7490" />
      </linearGradient>

      {/* Head Gradient */}
      <linearGradient id="logo-grad-head" x1="200" y1="40" x2="312" y2="152" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4ade80" />
        <stop offset="100%" stopColor="#22c55e" />
      </linearGradient>

      {/* Soft Shadow Filter for Depth */}
      <filter id="logo-depth" x="-20%" y="-20%" width="140%" height="140%" filterUnits="objectBoundingBox">
        <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#064e3b" floodOpacity="0.15" />
      </filter>
    </defs>
    
    <g filter="url(#logo-depth)">
      {/* Left Large Swoosh (Main Body) */}
      <path 
        d="M256 168C200 168 80 200 80 320C80 400 160 460 256 460C310 460 340 400 340 320C340 240 312 168 256 168Z" 
        fill="url(#logo-grad-green)" 
      />
      
      {/* Right Swoosh (Interlocking Arm) */}
      <path 
        d="M256 168C312 168 432 200 432 320C432 400 352 460 256 460C202 460 220 380 256 320C292 260 200 168 256 168Z" 
        fill="url(#logo-grad-teal)" 
        style={{ mixBlendMode: 'multiply', opacity: 0.9 }}
      />

      {/* Clean overlap layer for visual smoothing */}
      <path 
        d="M256 168C312 168 432 200 432 320C432 400 352 460 256 460C210 460 225 360 256 320C287 280 225 168 256 168Z" 
        fill="url(#logo-grad-teal)" 
      />
      
      {/* Head Element */}
      <circle cx="256" cy="92" r="68" fill="url(#logo-grad-head)" />
    </g>
  </svg>
);