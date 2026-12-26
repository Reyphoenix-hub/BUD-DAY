import { useEffect, useState } from 'react';
import { getInitials } from '@/src/utils/format';

interface AvatarBadgeProps {
  name: string;
  photoDataUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-11 h-11 text-sm',
  md: 'w-12 h-12 text-base',
  lg: 'w-16 h-16 sm:w-20 sm:h-20 text-xl sm:text-2xl',
};

export function AvatarBadge({
  name,
  photoDataUrl,
  size = 'md',
  className = '',
}: AvatarBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoDataUrl]);

  const showImage = Boolean(photoDataUrl && !imgFailed);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[8px] border border-[var(--bd-border-strong)] bg-[var(--bd-surface-primary)] text-[var(--bd-text-primary)] flex items-center justify-center font-display font-medium select-none shadow-[var(--bd-shadow-sm)] ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={photoDataUrl as string}
          alt={name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="tracking-tight">{getInitials(name)}</span>
      )}
    </div>
  );
}
