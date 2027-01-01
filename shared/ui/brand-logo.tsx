export function BrandLogo({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="PCCC KV33"
    >
      <rect width="64" height="64" rx="14" fill="#dc2626" />
      <path
        d="M32 7 53 14.5v15.5c0 13.4-8.8 22-21 26.5C19.8 52 11 43.4 11 30V14.5L32 7z"
        fill="#fff"
      />
      <path
        d="M32 17c2.2 6.5 10 9.8 10 19.5a10 10 0 0 1-20 0c0-5.2 2.8-8.6 5.4-10.6-.2 3.4.9 5.6 3 6.8C29.6 27.6 30 22 32 17z"
        fill="#dc2626"
      />
      <path
        d="M32 31.5c1.6 3 5.2 4.4 5.2 8.6a5.2 5.2 0 0 1-10.4 0c0-2.6 1.4-4.2 3-5.2-.1 1.6.5 2.7 1.5 3.2-.2-2.3.1-4.5.7-6.6z"
        fill="#fbbf24"
      />
    </svg>
  );
}
