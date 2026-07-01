"use client";

import { cn } from "@/lib/utils";

interface AuroraBackgroundProps {
  className?: string;
  showOrbs?: boolean;
}

export function AuroraBackground({
  className,
  showOrbs = true,
}: AuroraBackgroundProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="aurora-mesh absolute inset-0 opacity-80" />
      {showOrbs && (
        <>
          <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-violet-600/30 blur-[100px] animate-float" />
          <div className="absolute -right-16 top-1/3 h-80 w-80 rounded-full bg-cyan-500/25 blur-[110px] animate-float-delayed" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-[90px] animate-float-slow" />
        </>
      )}
    </div>
  );
}
