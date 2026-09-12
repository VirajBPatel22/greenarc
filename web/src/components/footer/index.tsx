import React from 'react';

import { Button } from '@/components/base-ui/button';
import { Input } from '@/components/base-ui/input';
import { cn } from '@/lib/utils';
import { footerArt, footerArtFallback } from '@/lib/tokens';
import { motion, type Variants } from 'motion/react';
// lucide v1 dropped brand marks, so the socials come from react-icons.
import {
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa6';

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
  /** Small line opposite the copyright in the bottom bar. */
  tagline?: string;
  backgroundImage?: string;
  className?: string;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

const currentYear = new Date().getFullYear();

const socials = [
  { Icon: FaFacebookF, label: 'Facebook' },
  { Icon: FaXTwitter, label: 'X' },
  { Icon: FaInstagram, label: 'Instagram' },
  { Icon: FaLinkedinIn, label: 'LinkedIn' },
];

export function Footer29({
  logo,
  brandName,
  newsletterPlaceholder = 'Enter Your Email',
  newsletterButtonText = 'Subscribe',
  linkGroups,
  tagline = "Team Foxbat · HackOut '26",
  backgroundImage = footerArt,
  className,
}: Footer29Props) {
  return (
    <footer
      className={cn(
        'relative w-full overflow-hidden bg-footer text-ink',
        className,
      )}
    >
      {/* Circular blend so the textured paper above dissolves into this
          warmer ground instead of butting against it. */}
      <div aria-hidden className="seam-fade-top" />

      {/* Same gutter + max width as the sections above, so the footer's left
          edge lines up with the feature cards. */}
      <div className="relative z-10 px-7 pt-16 pb-12 sm:px-12 lg:px-gutter lg:pt-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={containerVariants}
          className="mx-auto flex max-w-6xl flex-col justify-between gap-12 lg:flex-row lg:gap-20"
        >
          {/* Left Column */}
          <motion.div
            variants={itemVariants}
            className="shrink-0 space-y-8 lg:w-80"
          >
            <div className="flex items-center gap-2">
              <div className="text-brand">{logo}</div>
              <span className="text-lg font-semibold tracking-wider uppercase">
                {brandName}
              </span>
            </div>

            <form
              className="flex w-full items-center"
              onSubmit={(e) => e.preventDefault()}
            >
              <Input
                type="email"
                aria-label={newsletterPlaceholder}
                placeholder={newsletterPlaceholder}
                className="rounded-r-none border-r-0"
              />
              <Button type="submit" className="rounded-l-none px-6 font-medium">
                {newsletterButtonText}
              </Button>
            </form>

            <div className="flex items-center gap-5">
              {socials.map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="text-ink/70 transition-[color,transform] duration-control ease-out hover:text-ink active:scale-[0.96]"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right Columns */}
          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-4 lg:gap-12">
            {linkGroups.map((group) => (
              <motion.div
                key={group.title}
                variants={itemVariants}
                className="space-y-6"
              >
                <h4 className="text-caption font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.title}
                </h4>
                <ul className="space-y-4">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="focus-ring text-sm text-ink/70 transition-colors duration-control ease-out hover:text-ink"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom bar — the line that tells you the page actually ended. */}
        <div className="mx-auto mt-14 flex max-w-6xl flex-col gap-3 border-t border-edge-soft/70 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-caption text-ink/60">
            © {currentYear} {brandName}. All rights reserved.
          </p>
          <p className="text-caption text-ink/55">{tagline}</p>
        </div>
      </div>

      {/* In flow, not absolutely positioned over the text. Its height is its
          own aspect ratio, so it can never overlap the columns at any width and
          the village is never cropped. Intrinsic size is declared to reserve
          the space before it loads; it is below the fold, so it loads late. */}
      {backgroundImage && (
        <picture aria-hidden className="relative z-0 block w-full">
          <source srcSet={backgroundImage} type="image/avif" />
          <source srcSet={footerArtFallback} type="image/webp" />
          <img
            src={footerArtFallback}
            alt=""
            width={2048}
            height={643}
            loading="lazy"
            decoding="async"
            className="block w-full select-none"
          />
        </picture>
      )}
    </footer>
  );
}

export default Footer29;
