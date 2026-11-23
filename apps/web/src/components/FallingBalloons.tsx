import React, { useEffect, useState } from 'react';
import { useLocation } from '@tanstack/react-router';

interface HeliumBalloon {
  id: number;
  color: 'red' | 'black';
  side: 'left' | 'right';
  offset: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  depth: 'foreground' | 'mid' | 'far';
}

const HELIUM_BALLOONS: HeliumBalloon[] = [
  // Left edge cluster
  { id: 1, color: 'black', side: 'left', offset: '2%', size: 115, duration: '14s', delay: '0s', sway: '28px', depth: 'foreground' },
  { id: 2, color: 'red', side: 'left', offset: '7%', size: 76, duration: '11.5s', delay: '1.2s', sway: '-22px', depth: 'mid' },
  { id: 3, color: 'black', side: 'left', offset: '13%', size: 58, duration: '12.8s', delay: '2.6s', sway: '18px', depth: 'far' },
  // Right edge cluster
  { id: 4, color: 'red', side: 'right', offset: '2%', size: 110, duration: '13.5s', delay: '0.5s', sway: '-26px', depth: 'foreground' },
  { id: 5, color: 'black', side: 'right', offset: '8%', size: 80, duration: '11.2s', delay: '1.8s', sway: '24px', depth: 'mid' },
  { id: 6, color: 'red', side: 'right', offset: '14%', size: 54, duration: '12.4s', delay: '3.1s', sway: '-16px', depth: 'far' },
];

interface SparkleMote {
  id: number;
  left: string;
  size: number;
  color: string;
  duration: string;
  delay: string;
}

const SPARKLE_MOTES: SparkleMote[] = [
  { id: 1, left: '10%', size: 7, color: '#EAD8B0', duration: '10s', delay: '0.4s' },
  { id: 2, left: '22%', size: 5, color: '#C81E32', duration: '11.5s', delay: '1.7s' },
  { id: 3, left: '38%', size: 6, color: '#EAD8B0', duration: '9.8s', delay: '2.3s' },
  { id: 4, left: '64%', size: 6, color: '#C81E32', duration: '10.6s', delay: '0.9s' },
  { id: 5, left: '79%', size: 8, color: '#EAD8B0', duration: '12s', delay: '1.4s' },
  { id: 6, left: '91%', size: 5, color: '#EAD8B0', duration: '9.5s', delay: '2.8s' },
];

export const FallingBalloons: React.FC = () => {
  const location = useLocation();
  const [cycleKey, setCycleKey] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) {
      setVisible(false);
      return;
    }
    setVisible(true);
    setCycleKey((k) => k + 1);
    const timer = window.setTimeout(() => setVisible(false), 16500);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  useEffect(() => {
    const replay = () => {
      setVisible(true);
      setCycleKey((k) => k + 1);
    };
    window.addEventListener('replay-balloons', replay);
    return () => window.removeEventListener('replay-balloons', replay);
  }, []);

  if (!visible) return null;

  return (
    <div
      key={cycleKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Realistic Helium Balloons rising with curved strings & depth-of-field bokeh */}
      {HELIUM_BALLOONS.map((b) => {
        const depthClasses =
          b.depth === 'foreground'
            ? 'blur-[3.5px] opacity-55 z-30'
            : b.depth === 'far'
            ? 'blur-[1px] opacity-70 z-10'
            : 'opacity-95 z-20';

        return (
          <div
            key={b.id}
            style={
              {
                [b.side]: b.offset,
                width: `${b.size}px`,
                '--dur': b.duration,
                '--delay': b.delay,
                '--sway': b.sway,
              } as React.CSSProperties
            }
            className={`animate-helium-rise absolute -bottom-64 flex flex-col items-center select-none ${depthClasses}`}
          >
            <div className="animate-balloon-pendulum relative flex flex-col items-center">
              <img
                src={
                  b.color === 'red'
                    ? '/images/bf/balloon-red.png'
                    : '/images/bf/balloon-black.png'
                }
                alt=""
                width={b.size}
                className="w-full object-contain drop-shadow-[0_22px_32px_rgba(0,0,0,0.65)]"
              />
              {/* Realistic Silky Curved String attached to Balloon Knot */}
              <svg
                width="24"
                height="95"
                viewBox="0 0 24 95"
                fill="none"
                className="-mt-1 opacity-65"
              >
                <path
                  d="M12 0 C18 24, 5 48, 13 72 C16 82, 10 89, 12 95"
                  stroke="url(#balloonStringGrad)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="balloonStringGrad" x1="12" y1="0" x2="12" y2="95" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#EAD8B0" stopOpacity="0.85" />
                    <stop offset="65%" stopColor="#D8CCBF" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#D8CCBF" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        );
      })}

      {/* Subtle Floating Golden & Crimson Luxury Sparkle Petals */}
      {SPARKLE_MOTES.map((m) => (
        <span
          key={m.id}
          style={
            {
              left: m.left,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: m.color,
              '--dur': m.duration,
              '--delay': m.delay,
            } as React.CSSProperties
          }
          className="animate-confetti-drift absolute -top-10 rounded-xs opacity-75 shadow-[0_0_10px_rgba(234,216,176,0.5)]"
        />
      ))}
    </div>
  );
};
