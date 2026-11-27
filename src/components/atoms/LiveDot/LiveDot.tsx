interface LiveDotProps {
  color?: string;
  size?: number;
}

/**
 * A dot plus an expanding radar ring — the app's one consistent "this is
 * live" indicator, reused wherever something updates in real time (gate
 * terminal status, live sync badges, streaming logs) instead of each
 * screen inventing its own pulse effect.
 */
function LiveDot({ color = "#2F7D5C", size = 6 }: LiveDotProps) {
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        className="motion-safe:animate-radarPulse absolute inline-flex h-full w-full rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="relative inline-flex h-full w-full rounded-full" style={{ backgroundColor: color }} />
    </span>
  );
}

export { LiveDot };
export type { LiveDotProps };
