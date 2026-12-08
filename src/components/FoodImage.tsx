import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface FoodImageProps {
  src?: string;
  alt: string;
  className?: string;
  iconSize?: number;
}

export function FoodImage({
  src,
  alt,
  className = 'w-16 h-16 rounded-xl',
  iconSize = 22,
}: FoodImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-orange-50 via-slate-50 to-slate-100 border border-slate-200/70 flex items-center justify-center text-[#FF5733]/75 shrink-0`}
        aria-label={alt}
      >
        <UtensilsCrossed size={iconSize} strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${className} object-cover bg-slate-100 shrink-0`}
    />
  );
}
