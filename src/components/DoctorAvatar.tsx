import { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface DoctorAvatarProps {
  name: string;
  avatarUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export function DoctorAvatar({ name, avatarUrl, size = 'md' }: DoctorAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .replace(/^Dr\.\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const sizeClass =
    size === 'sm' ? 'h-10 w-10 text-xs' : size === 'lg' ? 'h-20 w-20 text-lg' : 'h-14 w-14 text-sm';

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} rounded-xl border border-slate-200 bg-slate-100 text-slate-700 font-display font-semibold flex flex-col items-center justify-center shrink-0`}
    >
      {initials ? <span>{initials}</span> : <Stethoscope className="h-4 w-4 text-slate-500" />}
    </div>
  );
}
