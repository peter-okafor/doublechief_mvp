type Size = 'sm' | 'md' | 'lg';

const sizeClass: Record<Size, string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
};

interface AvatarProps {
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  size?: Size;
  className?: string;
}

export function Avatar({ firstName, lastName, avatarUrl, size = 'md', className = '' }: AvatarProps) {
  const initials = (firstName[0] + lastName[0]).toUpperCase();

  return (
    <div
      className={`relative rounded-full overflow-hidden flex items-center justify-center bg-primary text-white font-bold flex-shrink-0 ${sizeClass[size]} ${className}`}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt={`${firstName} ${lastName}`} className="w-full h-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
