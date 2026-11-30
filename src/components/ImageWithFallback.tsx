import { useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EDE8E0] to-[#DFD8CC] text-[#4A4640] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="48"
          height="24"
          viewBox="0 0 96 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-3 opacity-60"
          aria-hidden="true"
        >
          <path
            d="M8 36H84C87 36 90 33 88 29C84 23 72 21 58 20C46 19 36 11 26 11C18 11 12 16 10 24L8 36Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M8 39H86" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span className="text-xs tracking-wider uppercase font-medium">
          {fallbackTitle ?? alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
