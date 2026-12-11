type IconProps = { className?: string };

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function CrosshairIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <circle cx="12" cy="12" r="6.4" />
      <path d="M12 2.4v4.2M12 17.4v4.2M2.4 12h4.2M17.4 12h4.2" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TargetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <circle cx="12" cy="12" r="8.4" />
      <circle cx="12" cy="12" r="4.4" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.4V12l3 2" />
    </svg>
  );
}

export function MouseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <rect x="6.8" y="2.6" width="10.4" height="18.8" rx="5.2" />
      <path d="M12 6.6v4" />
    </svg>
  );
}

export function GamepadIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <path d="M7.2 7.6h9.6a4.4 4.4 0 0 1 4.3 3.6l.6 3.4a3.2 3.2 0 0 1-5.6 2.7L14.4 16H9.6l-1.7 1.3a3.2 3.2 0 0 1-5.6-2.7l.6-3.4a4.4 4.4 0 0 1 4.3-3.6Z" />
      <path d="M7.9 11.2v3M6.4 12.7h3M15.6 11.6h.1M17.6 13.6h.1M16.6 12.6h.1M15.6 13.6h.1" />
    </svg>
  );
}

export function BoltIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M13.4 2 4 13.9h6.2L9.5 22 20 9.9h-6.4L13.4 2Z" />
    </svg>
  );
}

export function ArrowIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function CopyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <rect x="9" y="9" width="11.4" height="11.4" rx="2" />
      <path d="M5.6 15.4H4.6a1.6 1.6 0 0 1-1.6-1.6V4.6A1.6 1.6 0 0 1 4.6 3h9.2a1.6 1.6 0 0 1 1.6 1.6v1" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <path d="M4.4 12.6 9.4 17.8 19.8 6.2" />
    </svg>
  );
}

export function ResetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
      <path d="M3.4 12a8.6 8.6 0 1 0 2.9-6.4" />
      <path d="M3.2 4.4v5h5" />
    </svg>
  );
}
