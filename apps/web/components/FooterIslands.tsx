'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useModals } from './modals/ModalProvider';

export const NewsletterForm: React.FC = () => {
  const { openContact } = useModals();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSubmitted(false);
      timerRef.current = null;
    }, 8000);
  };

  return (
    <form onSubmit={handleSubmit} className="pt-1 space-y-2.5">
      <div className="relative flex items-center bg-surface-well border border-text-on-dark/15 rounded-full p-1.5 focus-within:border-blue transition-colors max-w-md shadow-inner">
        <label htmlFor="footer-contact-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-contact-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (submitted) setSubmitted(false);
          }}
          placeholder="Your email"
          className="bg-transparent text-sm text-text-on-dark placeholder-text-on-dark/40 px-3.5 py-1.5 focus:outline-none flex-1 min-w-0"
          required
        />
        <button
          type="submit"
          className="btn-press px-5 py-2.5 rounded-full bg-blue hover:bg-blue/90 text-text-on-dark font-semibold text-xs sm:text-sm shrink-0 shadow-md shadow-blue/25"
        >
          Stay in touch
        </button>
      </div>
      {submitted && (
        <p className="text-xs text-text-on-dark/75 leading-relaxed" role="status" aria-live="polite">
          Automated newsletter isn&apos;t set up yet — reach out via the{' '}
          <button
            type="button"
            onClick={openContact}
            className="text-blue font-semibold hover:underline"
          >
            contact form
          </button>{' '}
          or email{' '}
          <a
            href={`mailto:milankumawat01@gmail.com?subject=${encodeURIComponent('Stay in touch')}&body=${encodeURIComponent(`Hi Milan, keep me posted at ${email.trim()}.`)}`}
            className="text-blue font-semibold hover:underline"
          >
            milankumawat01@gmail.com
          </a>
          .
        </p>
      )}
    </form>
  );
};

export const BackToTopButton: React.FC = () => (
  <button
    type="button"
    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    className="btn-press flex items-center gap-2 text-text-on-dark/80 hover:text-text-on-dark transition-colors group cursor-pointer"
  >
    <div className="w-8 h-8 rounded-full bg-surface-well border border-text-on-dark/15 flex items-center justify-center group-hover:border-text-on-dark/40 transition-colors">
      <ArrowUp className="w-3.5 h-3.5 text-text-on-dark/80 group-hover:text-text-on-dark group-hover:-translate-y-0.5 transition-transform" />
    </div>
    <span className="text-xs font-medium">Back to top</span>
  </button>
);
