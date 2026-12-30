'use client';

export default function NtLogo({ size = 46, onClick }: { size?: number; onClick?: () => void }) {
  return (
    <button
      type="button"
      className="nt-logo"
      onClick={onClick}
      aria-label="NT TalentBridge logo"
      style={{ width: size, height: size, cursor: onClick ? 'pointer' : 'default' }}
    >
      <svg width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} viewBox="0 0 36 28" fill="none">
        <path
          d="M4 24V4L15 24V4"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 5H33M27 5V24"
          stroke="#BCD8D5"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
