import { useEffect, useState } from 'react';

import LogoIcon from '@/assets/logo-icon';
import { cn } from '@/lib/utils';
import {
  brandName as defaultBrandName,
  siteNav,
  type NavLink,
} from '@/lib/site';
import { spring } from '@/lib/tokens';
import { Menu, X } from 'lucide-react';
import { motion } from 'motion/react';

interface SiteHeaderProps {
  brandName?: string;
  navLinks?: NavLink[];
  loginLabel?: string;
  loginHref?: string;
  signupLabel?: string;
  signupHref?: string;
}

/**
 * Header that rides over the hero illustration.
 *
 * At rest it floats: inset from the top edge, a frosted pill sitting on the
 * artwork. Once the page scrolls it collapses — the gap closes, the corners
 * square off and it docks as a full-bleed bar — so navigation stays reachable
 * for the whole page instead of scrolling away with the hero.
 *
 * Opening the mobile menu docks it too, so the panel has a straight edge to
 * hang from. Below `lg` the links collapse into that menu rather than
 * disappearing.
 */
export default function SiteHeader({
  brandName = defaultBrandName,
  navLinks = siteNav,
  loginLabel = 'Log in',
  loginHref = '#',
  signupLabel = 'Get Started',
  signupHref = '#',
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  /** Floating pill: only once scrolled, and only while the menu is shut — an
   *  open menu needs a straight edge to hang from. */
  const floating = scrolled && !menuOpen;

  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={spring.nav}
      className="fixed inset-x-0 top-0 z-50 font-sans antialiased"
    >
      <div
        className={cn(
          'transition-[padding] duration-300 ease-out',
          floating ? 'px-7 pt-5 sm:px-12 lg:px-gutter' : 'px-0 pt-0',
        )}
      >
        <div
          className={cn(
            'transition-[background-color,border-radius,box-shadow,backdrop-filter] duration-300 ease-out',
            floating && 'rounded-full bg-glass shadow-hairline backdrop-blur-sm',
            !floating && menuOpen && 'bg-paper/85 shadow-hairline backdrop-blur-md',
            !floating && !menuOpen && 'bg-transparent',
          )}
        >
          <nav
            aria-label="Primary"
            className={cn(
              'flex w-full items-center justify-between gap-6 transition-[padding] duration-300 ease-out',
              floating ? 'px-5 py-2.5 sm:px-6' : 'px-7 py-5 sm:px-12 lg:px-gutter',
            )}
          >
            <a
              href="#"
              className="focus-ring inline-flex min-h-10 items-center gap-2 text-lg font-normal tracking-brand text-copy transition-[opacity,transform] duration-control ease-out hover:opacity-75 active:scale-[0.96]"
            >
              <LogoIcon className="size-8 text-brand" />
              {brandName}
            </a>

            <div className="hidden items-center gap-nav lg:flex">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="focus-ring relative inline-flex min-h-10 items-center text-sm font-medium text-copy/86 transition-[color,transform] duration-control ease-out after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-control after:ease-out hover:text-copy hover:after:scale-x-100 active:scale-[0.96]"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <a
                href={loginHref}
                className="focus-ring hidden min-h-10 items-center text-sm font-medium whitespace-nowrap text-copy-strong transition-[opacity,transform] duration-control ease-out hover:opacity-65 active:scale-[0.96] sm:inline-flex"
              >
                {loginLabel}
              </a>
              <a
                href={signupHref}
                className="focus-ring inline-flex min-h-10 items-center justify-center rounded-control bg-brand px-4 text-sm font-normal whitespace-nowrap text-white shadow-control sm:px-5 outline outline-edge transition-[background-color,box-shadow,transform] duration-control ease-out text-shadow-2xs hover:bg-brand-hover active:scale-[0.96]"
              >
                {signupLabel}
              </a>

              <button
                type="button"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="site-menu"
                onClick={() => setMenuOpen((v) => !v)}
                className="focus-ring inline-flex size-10 items-center justify-center rounded-control text-copy shadow-hairline transition-[background-color,box-shadow,transform] duration-control ease-out hover:bg-glass-hover active:scale-[0.96] lg:hidden"
              >
                {menuOpen ? (
                  <X className="size-5" aria-hidden="true" />
                ) : (
                  <Menu className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Collapsible menu. The open/close transition is pure CSS
          (grid-template-rows 0fr → 1fr), so it never depends on an animation
          frame and it inherits the reduced-motion rule in globals.css. */}
      <div
        id="site-menu"
        inert={!menuOpen}
        className={cn(
          'grid overflow-hidden transition-[grid-template-rows,opacity] duration-control ease-out lg:hidden',
          menuOpen
            ? 'grid-rows-[1fr] border-t border-edge-soft/70 opacity-100'
            : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="flex flex-col px-7 py-2 sm:px-12">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="focus-ring block border-b border-edge-soft/50 py-3.5 text-sm font-medium text-copy/86 transition-colors duration-control ease-out last:border-b-0 hover:text-copy"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="sm:hidden">
              <a
                href={loginHref}
                onClick={() => setMenuOpen(false)}
                className="focus-ring block py-3.5 text-sm font-medium text-copy-strong"
              >
                {loginLabel}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </motion.header>
  );
}
