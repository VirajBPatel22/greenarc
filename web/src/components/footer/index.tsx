import React from 'react';
import { cn } from '@/lib/utils';


export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterLinkGroup {
  title: string;
  links: FooterLink[];
}

export interface Footer29Props {
  logo: React.ReactNode;
  brandName: string;
  newsletterPlaceholder?: string;
  newsletterButtonText?: string;
  linkGroups: FooterLinkGroup[];
  backgroundImage?: string;
  className?: string;
}



export function Footer29({
  backgroundImage,
  className,
}: Footer29Props) {
  return (
    <footer
      className={cn(
        'relative w-full overflow-hidden bg-[#F5F1E8] pt-12',
        className,
      )}
    >
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt="GreenArc Footer"
          className="pointer-events-none w-full h-auto object-contain object-bottom select-none"
        />
      )}
    </footer>
  );
}
