import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ size = 32, className }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        filter: 'drop-shadow(0 2px 8px rgba(0, 242, 254, 0.25))',
        transition: 'transform 0.3s ease'
      }}
    >
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f2fe" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#7000ff" />
        </linearGradient>
        <linearGradient id="glowGrad" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#00f2fe" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      
     
      <circle
        cx="50"
        cy="50"
        r="44"
        stroke="url(#logoGrad)"
        strokeWidth="1.5"
        strokeDasharray="6 4"
        opacity="0.3"
      />

      
      <path
        d="M26 50 C26 34, 46 34, 50 50 C54 66, 74 66, 74 50 C74 34, 54 34, 50 50 C46 66, 26 66, 26 50 Z"
        stroke="url(#logoGrad)"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      
      <line
        x1="50"
        y1="22"
        x2="50"
        y2="78"
        stroke="url(#glowGrad)"
        strokeWidth="5"
        strokeLinecap="round"
      />

      
      <circle
        cx="26"
        cy="50"
        r="4"
        fill="#ffffff"
        style={{ filter: 'drop-shadow(0 0 4px #00f2fe)' }}
      />

   
      <circle
        cx="74"
        cy="50"
        r="4"
        fill="#ffffff"
        style={{ filter: 'drop-shadow(0 0 4px #7000ff)' }}
      />

      
      <circle
        cx="50"
        cy="50"
        r="6"
        fill="#06090F"
        stroke="url(#logoGrad)"
        strokeWidth="3"
      />
    </svg>
  );
};
