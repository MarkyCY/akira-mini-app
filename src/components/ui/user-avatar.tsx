'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const AVATAR_GRADIENTS = [
  'bg-gradient-to-br from-rose-400 to-orange-400',
  'bg-gradient-to-br from-amber-400 to-orange-500',
  'bg-gradient-to-br from-emerald-400 to-teal-500',
  'bg-gradient-to-br from-cyan-400 to-blue-500',
  'bg-gradient-to-br from-blue-500 to-indigo-500',
  'bg-gradient-to-br from-violet-500 to-purple-500',
  'bg-gradient-to-br from-fuchsia-500 to-pink-500',
  'bg-gradient-to-br from-pink-400 to-rose-500',
];

function stripInvisibleChars(text: string): string {
  return Array.from(text)
    .filter((char) => {
      const code = char.codePointAt(0) ?? 0;
      return !(
        (code >= 0x0000 && code <= 0x001f) ||
        code === 0x007f ||
        (code >= 0x1100 && code <= 0x11ff) ||
        (code >= 0x200b && code <= 0x200f) ||
        (code >= 0x202a && code <= 0x202e) ||
        (code >= 0x2060 && code <= 0x206f)
      );
    })
    .join('');
}

export function getUserInitial(name?: string | null): string {
  if (!name) return '?';
  const cleaned = stripInvisibleChars(name).trim().replace(/^@+/, '');
  if (!cleaned || cleaned === '(Sin Nombre)' || cleaned.toLowerCase() === 'no name') {
    return '?';
  }
  const chars = Array.from(cleaned);
  return chars[0]?.toUpperCase() || '?';
}

export function getAvatarGradient(seed?: number | string | null): string {
  const value = String(seed ?? '');
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index];
}

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  userId?: number | string | null;
  alt?: string;
  className?: string;
  fallbackClassName?: string;
}

export function UserAvatar({
  src,
  name,
  userId,
  alt,
  className,
  fallbackClassName,
}: UserAvatarProps) {
  const initial = getUserInitial(name);
  const gradient = getAvatarGradient(userId ?? name);
  const validSrc = src && src.trim().length > 0 ? src : undefined;

  return (
    <Avatar className={cn('shrink-0', className)}>
      {validSrc && (
        <AvatarImage
          src={validSrc}
          alt={alt || name || String(userId ?? 'Avatar')}
          className="object-cover"
          referrerPolicy="no-referrer"
        />
      )}
      <AvatarFallback
        className={cn(
          gradient,
          'text-white font-semibold select-none flex items-center justify-center',
          fallbackClassName,
        )}
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
