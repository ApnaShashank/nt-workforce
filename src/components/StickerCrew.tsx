'use client';

import React from 'react';

export default function StickerCrew({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'relative',
        width: '100%',
        height: compact ? 220 : 340,
        maxWidth: 460,
        margin: '0 auto',
      }}
    >
      {/* Green Buddy (Invigilator) */}
      <svg
        viewBox="0 0 160 160"
        className="animate-float-1"
        style={{
          ['--r' as string]: '-6deg',
          position: 'absolute',
          top: compact ? 4 : 10,
          left: compact ? 10 : 12,
          width: compact ? 105 : 142,
        }}
      >
        <circle cx="80" cy="84" r="62" fill="#A9E57B" />
        <path d="M36 52 Q60 18 82 40 Q98 20 118 46" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="64" cy="78" rx="9" ry="12" fill="#fff" className="sticker-blink" />
        <ellipse cx="96" cy="78" rx="9" ry="12" fill="#fff" className="sticker-blink" />
        <circle cx="67" cy="79" r="5" fill="#111" className="sticker-blink" />
        <circle cx="99" cy="79" r="5" fill="#111" className="sticker-blink" />
        <path d="M64 108 Q80 122 98 106" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />
      </svg>

      {/* Coral Buddy (IT Support) */}
      <svg
        viewBox="0 0 160 160"
        className="animate-float-2"
        style={{
          ['--r' as string]: '7deg',
          position: 'absolute',
          top: compact ? 8 : 16,
          right: compact ? 8 : 10,
          width: compact ? 108 : 148,
        }}
      >
        <circle cx="80" cy="82" r="62" fill="#FF7B6B" />
        <path d="M40 44 C64 12, 108 16, 126 52" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="round" />
        <circle cx="96" cy="30" r="8" fill="none" stroke="#111" strokeWidth="5" />
        <ellipse cx="62" cy="78" rx="10" ry="11" fill="#fff" />
        <ellipse cx="96" cy="78" rx="10" ry="11" fill="#fff" />
        <circle cx="60" cy="79" r="4.8" fill="#111" />
        <circle cx="94" cy="79" r="4.8" fill="#111" />
        <path d="M68 106 Q82 124 98 104 Z" fill="#111" />
      </svg>

      {/* Center Speech Bubble */}
      <div
        className="animate-float-3"
        style={{
          ['--r' as string]: '-3deg',
          position: 'absolute',
          top: compact ? 88 : 132,
          left: '50%',
          transform: 'translateX(-50%) rotate(-3deg)',
          background: '#111318',
          color: '#fff',
          padding: compact ? '8px 18px' : '11px 24px',
          borderRadius: 999,
          fontSize: compact ? 15 : 18,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          boxShadow: '0 12px 26px rgba(17,19,24,0.2)',
          zIndex: 5,
          whiteSpace: 'nowrap',
        }}
      >
        On Duty~ 👋
      </div>

      {/* Sky Blue Buddy (Server Manager) */}
      <svg
        viewBox="0 0 160 160"
        className="animate-float-2"
        style={{
          ['--r' as string]: '-5deg',
          position: 'absolute',
          bottom: 0,
          left: compact ? 18 : 26,
          width: compact ? 112 : 154,
        }}
      >
        <circle cx="80" cy="84" r="64" fill="#6BB6FF" />
        <path d="M26 56 Q78 24 134 52" fill="none" stroke="#111" strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="64" cy="80" rx="10" ry="12" fill="#fff" className="sticker-blink" />
        <ellipse cx="96" cy="80" rx="10" ry="12" fill="#fff" className="sticker-blink" />
        <circle cx="67" cy="80" r="5" fill="#111" className="sticker-blink" />
        <circle cx="99" cy="80" r="5" fill="#111" className="sticker-blink" />
        <path d="M62 110 Q82 126 104 108" fill="none" stroke="#111" strokeWidth="6.5" strokeLinecap="round" />
      </svg>

      {/* Sunny Yellow Buddy (CCTV Executive) */}
      <svg
        viewBox="0 0 160 160"
        className="animate-float-1"
        style={{
          ['--r' as string]: '6deg',
          position: 'absolute',
          bottom: compact ? 2 : 6,
          right: compact ? 18 : 24,
          width: compact ? 108 : 150,
        }}
      >
        <circle cx="80" cy="84" r="64" fill="#FFD15C" />
        <path d="M46 42 Q76 18 118 46" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="62" cy="80" rx="10" ry="12" fill="#fff" />
        <circle cx="65" cy="80" r="5" fill="#111" />
        <path d="M88 80 Q96 72 104 80" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />
        <path d="M62 108 Q82 124 102 106" fill="none" stroke="#111" strokeWidth="6.5" strokeLinecap="round" />
      </svg>

      {/* Tiny Pink Spark Buddy */}
      <svg
        viewBox="0 0 80 80"
        className="animate-float-3"
        style={{
          ['--r' as string]: '10deg',
          position: 'absolute',
          top: compact ? 28 : 48,
          left: '44%',
          width: compact ? 38 : 48,
        }}
      >
        <circle cx="40" cy="40" r="30" fill="#FF9AD5" />
        <circle cx="32" cy="38" r="4" fill="#111" />
        <circle cx="48" cy="38" r="4" fill="#111" />
      </svg>
    </div>
  );
}
