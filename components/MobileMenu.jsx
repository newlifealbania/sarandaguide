'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileMenu({ links, signedIn }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const pathname = usePathname();

  // Close after moving to another page
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const item = 'block rounded-lg px-3 py-3 text-lg font-medium text-slate-800 hover:bg-sea-50';
  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="phone-menu"
        className="flex h-11 items-center gap-2 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-800"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d={open ? 'M4 4l10 10M14 4L4 14' : 'M2 5h14M2 9h14M2 13h14'} />
        </svg>
        {open ? 'Close' : 'Menu'}
      </button>
      {open && (
        <nav
          id="phone-menu"
          aria-label="Main menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-slate-200 bg-white px-4 pb-5 pt-2 shadow-lg"
        >
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={close} className={item}>{label}</Link>
          ))}
          <div className="mt-3 grid gap-3 border-t border-slate-200 pt-4">
            {signedIn ? (
              <Link href="/dashboard" onClick={close} className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link href="/pricing" onClick={close} className="btn-primary">Add your business</Link>
                <Link href="/sign-in" onClick={close} className="btn-secondary">Sign in</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
