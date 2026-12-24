import React from 'react';

interface BrandLogoProps {
  className?: string;
  priority?: boolean;
}

/** The supplied UpToSkills wordmark, kept at its original aspect ratio with light-mode backdrop support. */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', priority = false }) => (
  <span className="brand-logo-frame inline-flex items-center shrink-0">
    <img
      src="/brand/uptoskills-logo.png"
      alt="UpToSkills — Let's Make Freshers Employable!"
      className={`brand-logo-dark block h-auto object-contain ${className}`}
      width={230}
      height={58}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
    <img
      src="/brand/uptoskills-logo-light.png"
      alt="UpToSkills — Let's Make Freshers Employable!"
      className={`brand-logo-light h-auto object-contain ${className}`}
      width={230}
      height={58}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  </span>
);
