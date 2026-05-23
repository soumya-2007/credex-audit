import React from 'react';

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-zinc-150 bg-white/70 backdrop-blur-md p-6 shadow-sm transition-all dark:border-zinc-800/60 dark:bg-zinc-900/40 dark:shadow-none ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children, ...props }) {
  return <div className={`flex flex-col space-y-1.5 pb-4 ${className}`} {...props}>{children}</div>;
}

export function CardTitle({ className = '', children, ...props }) {
  return <h3 className={`font-semibold tracking-tight text-xl text-zinc-900 dark:text-zinc-50 ${className}`} {...props}>{children}</h3>;
}

export function CardDescription({ className = '', children, ...props }) {
  return <p className={`text-sm text-zinc-500 dark:text-zinc-400 ${className}`} {...props}>{children}</p>;
}

export function CardContent({ className = '', children, ...props }) {
  return <div className={className} {...props}>{children}</div>;
}

export function CardFooter({ className = '', children, ...props }) {
  return <div className={`flex items-center pt-4 ${className}`} {...props}>{children}</div>;
}
