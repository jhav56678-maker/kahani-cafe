import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  imageScale?: number;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  imageScale = 1,
  fallbackLabel,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#D8BFA3]/40 via-[#FFF8EF] to-[#D8BFA3]/70 text-[#5C3A21] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Coffee className="w-8 h-8 mb-2 text-[#5C3A21]/70" strokeWidth={1.5} />
        <span className="font-heading text-sm font-semibold tracking-tight">
          {fallbackLabel || alt}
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
      style={{
        objectPosition,
        transformOrigin: objectPosition,
        transform: imageScale !== 1 ? `scale(${imageScale})` : undefined,
      }}
      className={className}
    />
  );
}
