'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Closes itself after moving to another page. */
export default function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [path]);
  return (
    <details ref={ref} className="relative xl:hidden">
      <summary className="cursor-pointer list-none rounded-full border border-navy px-4 py-2.5 text-sm">{label}</summary>
      <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-3 shadow-lg">{children}</div>
    </details>
  );
}
