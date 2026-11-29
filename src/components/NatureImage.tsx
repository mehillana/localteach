import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface NatureImageProps {
  src: string;
  alt: string;
  className?: string;
  scrimClass?: string;
}

export function NatureImage({
  src,
  alt,
  className = '',
  scrimClass = 'from-slate-950/80 via-slate-950/35 to-slate-950/50',
}: NatureImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 p-6 text-white/70">
          <Mountain className="mb-2 h-8 w-8 text-white/60" aria-hidden="true" />
          <span className="text-sm font-medium">{alt}</span>
        </div>
      )}
      {scrimClass && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${scrimClass}`}
        />
      )}
    </div>
  );
}
