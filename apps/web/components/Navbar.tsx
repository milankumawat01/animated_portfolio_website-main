'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useModals } from './modals/ModalProvider';
import { switchThemeFrom } from '@/lib/themeSwitch';

export const Navbar: React.FC = () => {
  const { openContact } = useModals();
  const [spySection, setSpySection] = useState('home');
  const [pastHero, setPastHero] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const themeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isHome = pathname === '/';

  // Sub-pages have no dark hero behind the header, so it is always solid there,
  // and the active link follows the route instead of the scroll-spy.
  const scrolled = isHome ? pastHero : true;
  const activeSection = isHome
    ? spySection
    : pathname.startsWith('/projects') ? 'projects'
    : pathname.startsWith('/blog') ? 'writing'
    : '';

  const navLinks = [
    { label: 'Home', hash: 'home', id: 'home' },
    { label: 'About', hash: 'about', id: 'about' },
    { label: 'Projects', hash: 'projects', id: 'projects' },
    { label: 'Writing', hash: 'writing', id: 'writing' },
    { label: 'Contact', hash: 'contact', id: 'contact' },
  ];

  const linkHref = (hash: string) => isHome ? `#${hash}` : `/#${hash}`;

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!isHome) return;

    const handleScroll = () => {
      // Threshold for when scrolled past hero
      const heroEl = document.getElementById('home');
      if (heroEl) {
        const heroBottom = heroEl.getBoundingClientRect().bottom;
        setPastHero(heroBottom <= 80);
      } else {
        setPastHero(window.scrollY > 100);
      }

      // Section spy
      const sections = ['home', 'about', 'projects', 'experience', 'skills', 'how-i-build', 'writing', 'contact'];
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180 && rect.bottom >= 180) {
            setSpySection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-elevated/90 backdrop-blur-md border-b border-border shadow-soft py-3 text-text-primary'
          : 'bg-transparent py-5 text-text-primary dark:text-white'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-7 md:px-10 lg:px-12 xl:px-16 flex items-center justify-between">
        {/* Logo */}
        <Link href={isHome ? '#home' : '/'} className="flex items-center gap-2.5 group select-none">
          <div className="flex items-center font-extrabold text-2xl tracking-tighter">
            <span className={`transition-colors ${scrolled ? 'text-text-primary group-hover:text-blue' : 'text-text-primary group-hover:text-blue dark:text-white dark:group-hover:text-blue-300'}`}>
              M
            </span>
            <span className="text-blue transition-colors group-hover:opacity-80">
              K
            </span>
          </div>
          <span className={`font-bold text-sm tracking-tight hidden sm:inline-block ${scrolled ? 'text-text-primary' : 'text-text-primary dark:text-white'}`}>
            Milan Kumawat
          </span>
        </Link>

        {/* Desktop Navigation links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={linkHref(link.hash)}
                className={`relative flex flex-col items-center text-[13px] font-semibold transition-colors py-1 ${
                  scrolled
                    ? isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                    : isActive ? 'text-text-primary dark:text-white' : 'text-ink-soft/80 hover:text-text-primary dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-blue shadow-sm" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Action Button & Mobile Toggle */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          {mounted && (
            <button
              ref={themeButtonRef}
              type="button"
              onClick={() => {
                const next = resolvedTheme === 'dark' ? 'light' : 'dark';
                switchThemeFrom(themeButtonRef.current, next, () => setTheme(next));
              }}
              data-theme-icon={resolvedTheme === 'dark' ? 'dark' : 'light'}
              className={`theme-toggle w-11 h-11 rounded-lg transition-colors btn-press ${
                scrolled ? 'text-text-secondary hover:text-text-primary hover:bg-bg-soft' : 'text-text-secondary hover:text-text-primary hover:bg-ink/5 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10'
              }`}
              aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <Sun className="theme-toggle-sun w-4 h-4" aria-hidden="true" />
              <Moon className="theme-toggle-moon w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={openContact}
            className={`hidden sm:inline-flex items-center px-5 py-2 rounded-full font-semibold text-xs sm:text-sm btn-press ${
              scrolled
                ? 'bg-ink text-bg-primary hover:bg-blue hover:text-white shadow-sm'
                : 'border border-ink/15 bg-white/50 hover:bg-white/80 text-text-primary dark:border-white/20 dark:bg-white/5 dark:hover:bg-white/10 dark:text-white hover:border-blue/50'
            }`}
          >
            <span>Let&apos;s Talk</span>
          </button>

          {/* Mobile menu button (MI-07 3-line SVG hamburger -> X morph) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg transition-colors btn-press ${
              scrolled ? 'text-text-primary hover:bg-bg-soft' : 'text-text-primary hover:bg-ink/5 dark:text-white dark:hover:bg-white/10'
            }`}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line
                x1="4"
                y1="7"
                x2="20"
                y2="7"
                className="origin-center transition-transform duration-200 ease-out"
                style={{
                  transform: mobileMenuOpen ? 'translateY(5px) rotate(45deg)' : 'translateY(0) rotate(0)',
                }}
              />
              <line
                x1="4"
                y1="12"
                x2="20"
                y2="12"
                className="origin-center transition-all duration-200 ease-out"
                style={{
                  opacity: mobileMenuOpen ? 0 : 1,
                  transform: mobileMenuOpen ? 'scaleX(0.4)' : 'scaleX(1)',
                }}
              />
              <line
                x1="4"
                y1="17"
                x2="20"
                y2="17"
                className="origin-center transition-transform duration-200 ease-out"
                style={{
                  transform: mobileMenuOpen ? 'translateY(-5px) rotate(-45deg)' : 'translateY(0) rotate(0)',
                }}
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-surface-elevated/95 backdrop-blur-xl border-b border-border px-6 py-6 space-y-4 shadow-xl text-text-primary animate-fadeIn"
        >
          <div className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={linkHref(link.hash)}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-text-primary hover:text-blue py-1.5 flex items-center justify-between"
              >
                <span>{link.label}</span>
                {activeSection === link.id && (
                  <span className="w-2 h-2 rounded-full bg-blue" />
                )}
              </a>
            ))}
          </div>
          <div className="pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openContact();
              }}
              className="w-full flex items-center justify-center px-5 py-3 rounded-full bg-blue hover:bg-blue-dark text-white font-semibold text-sm btn-press shadow-sm"
            >
              <span>Let&apos;s Talk</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
