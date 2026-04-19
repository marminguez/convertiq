import React from "react";
import { cn } from "@/lib/utils";

interface GaugeProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: string;
}

export function Gauge({
  value,
  max = 100,
  size = 200,
  strokeWidth = 16,
  className,
  label
}: GaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percent = Math.max(0, Math.min(value, max)) / max;
  const dashoffset = circumference - percent * circumference;

  let colorClass = "text-primary";
  if (value < 40) colorClass = "text-destructive";
  else if (value < 70) colorClass = "text-amber-500";
  else if (value >= 85) colorClass = "text-accent";

  return (
    <div className={cn("relative flex flex-col items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        viewBox={`0 0 ${size} ${size}`}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted"
        />
        {/* Foreground circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          strokeLinecap="round"
          className={cn("transition-all duration-1000 ease-out", colorClass)}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-4xl font-bold">{value}</span>
        {label && <span className="text-sm text-muted-foreground uppercase tracking-wider">{label}</span>}
      </div>
    </div>
  );
}
