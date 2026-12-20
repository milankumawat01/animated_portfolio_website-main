'use client';

import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClickable, setIsClickable] = useState(false);
  const [hoverText, setHoverText] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateEnabled = () => setEnabled(finePointer.matches && !reducedMotion.matches);
    updateEnabled();

    finePointer.addEventListener?.('change', updateEnabled);
    reducedMotion.addEventListener?.('change', updateEnabled);
    return () => {
      finePointer.removeEventListener?.('change', updateEnabled);
      reducedMotion.removeEventListener?.('change', updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const flushPosition = () => {
      rafRef.current = null;
      const el = wrapperRef.current;
      if (!el) return;
      const { x, y } = posRef.current;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const handleMouseMove = (e: MouseEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flushPosition);
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const projectCard = target.closest('[data-cursor-view="true"]');
      const interactive = target.closest('a, button, [role="button"], input, textarea, .cursor-pointer');

      if (projectCard) {
        setIsClickable((prev) => (prev ? prev : true));
        setHoverText((prev) => (prev === 'VIEW →' ? prev : 'VIEW →'));
      } else if (interactive) {
        setIsClickable((prev) => (prev ? prev : true));
        setHoverText((prev) => (prev === '' ? prev : ''));
      } else {
        setIsClickable((prev) => (prev ? false : prev));
        setHoverText((prev) => (prev === '' ? prev : ''));
      }
    };

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.body.addEventListener('mouseenter', handleMouseEnter);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeEventListener('mouseenter', handleMouseEnter);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled || !isHovered) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-50 will-change-transform"
      style={{
        transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
      }}
    >
      <div
        className={`rounded-full flex items-center justify-center transition-all duration-200 ${
          isClickable
            ? hoverText
              ? 'w-16 h-16 bg-blue text-text-on-dark text-[10px] font-black tracking-wider shadow-lg shadow-blue/30 scale-100'
              : 'w-10 h-10 bg-blue/15 border border-blue text-transparent scale-100 backdrop-blur-sm'
            : 'w-2 h-2 bg-blue shadow-sm'
        }`}
      >
        {hoverText && <span className="text-[10px] font-bold tracking-wider">{hoverText}</span>}
      </div>
    </div>
  );
};
