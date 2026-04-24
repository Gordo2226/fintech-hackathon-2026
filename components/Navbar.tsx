import React from "react";
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-surface-border bg-surface sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded bg-accent-blue/20 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-accent-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-white tracking-tight">USD Investment Ranker</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/"
            className="px-3 py-1.5 text-xs text-accent-muted hover:text-white rounded transition-colors hover:bg-surface-hover">
            Dashboard
          </Link>
          <Link href="/methodology"
            className="px-3 py-1.5 text-xs text-accent-muted hover:text-white rounded transition-colors hover:bg-surface-hover">
            Methodology
          </Link>
        </nav>
      </div>
    </header>
  );
}
