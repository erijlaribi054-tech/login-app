import React from 'react';

const Logo = ({ size = 48, showText = false, textColor = 'inherit' }) => {
  return (
    <div className="flex items-center gap-3" style={{ display: 'inline-flex', alignItems: 'center' }}>
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 0 8px rgba(236, 72, 153, 0.3))' }}
      >
        <defs>
          <linearGradient id="brandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Hexagon Outline */}
        <path 
          d="M50 5L90 25V75L50 95L10 75V25L50 5Z" 
          stroke="url(#brandGradient)" 
          strokeWidth="4" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />

        {/* Stylized 'F' */}
        <path 
          d="M35 30H65V42H47V52H60V64H47V75" 
          stroke="url(#brandGradient)" 
          strokeWidth="6" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          filter="url(#glow)"
        />
      </svg>
      {showText && (
        <span style={{ 
          color: textColor, 
          fontSize: size * 0.45, 
          fontWeight: 800, 
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-sans)',
          marginLeft: '4px'
        }}>
          Fondative
        </span>
      )}
    </div>
  );
};

export default Logo;
