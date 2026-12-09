import { BRAND_POSTER_IMAGE } from '../data/defaults';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export function BrandLogo({ variant = 'light', size = 'md' }: BrandLogoProps) {
  const textColor = variant === 'dark' ? 'text-white' : 'text-[#0B0B0D]';
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <img
        src={BRAND_POSTER_IMAGE}
        alt="ZA SNACKS logo"
        referrerPolicy="no-referrer"
        className={`${iconSize} rounded-lg object-cover border border-[#FF6B00]/40 bg-[#0B0B0D] shrink-0`}
      />
      <span className={`font-display font-extrabold tracking-tight ${textSize} ${textColor}`}>
        ZA <span className="text-[#FF6B00]">SNACKS</span>
      </span>
    </span>
  );
}
