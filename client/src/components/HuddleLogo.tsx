import React from 'react';

interface HuddleLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  inverted?: boolean;
}

export const HuddleHeartIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M16 27.2C15.5 27.2 15.02 27.01 14.66 26.67C10.12 22.46 4.5 17.24 4.5 11.45C4.5 7.72 7.45 4.8 11.15 4.8C13.24 4.8 15.01 5.79 16 7.23C16.99 5.79 18.76 4.8 20.85 4.8C24.55 4.8 27.5 7.72 27.5 11.45C27.5 17.24 21.88 22.46 17.34 26.67C16.98 27.01 16.5 27.2 16 27.2Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HuddleLogo: React.FC<HuddleLogoProps> = ({
  size = 'md',
  showTagline = false,
  inverted = false,
}) => {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', heart: 'w-4 h-4', text: 'text-lg' },
    md: { box: 'w-9 h-9 rounded-xl', heart: 'w-5 h-5', text: 'text-xl' },
    lg: { box: 'w-11 h-11 rounded-2xl', heart: 'w-6 h-6', text: 'text-2xl' },
  }[size];

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${sizes.box} flex items-center justify-center ${
          inverted
            ? 'bg-huddle-mint text-huddle-forest'
            : 'bg-huddle-forest text-huddle-cream'
        } transition-transform duration-200 hover:scale-105`}
      >
        <HuddleHeartIcon className={sizes.heart} />
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`${sizes.text} font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-huddle-forest dark:text-huddle-mint'
          }`}
        >
          Huddle
        </span>
        {showTagline && (
          <span
            className={`text-xs font-medium ${
              inverted ? 'text-huddle-mint/90' : 'text-huddle-muted dark:text-stone-400'
            }`}
          >
            Your space to make a mess.
          </span>
        )}
      </div>
    </div>
  );
};
