import React from 'react';

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`flex h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:focus-visible:ring-zinc-300 cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
