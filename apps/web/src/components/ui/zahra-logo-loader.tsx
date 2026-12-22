interface ZahraLogoLoaderProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  tone?: "light" | "dark";
}

const SIZE_CLASSES: Record<NonNullable<ZahraLogoLoaderProps["size"]>, string> = {
  sm: "h-10",
  md: "h-16",
  lg: "h-24 sm:h-28",
};

export function ZahraLogoLoader({
  label = "Preparing the craft…",
  size = "lg",
  tone = "dark",
}: ZahraLogoLoaderProps) {
  const textClass = tone === "dark" ? "text-sand/80" : "text-muted";
  const trackClass = tone === "dark" ? "bg-ivory/15" : "bg-sand/60";

  return (
    <div
      className="flex flex-col items-center justify-center gap-5"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <img
        src="/branding/zahra-logo.png"
        alt="ZAHRA"
        className={`animate-zahra-breathe w-auto object-contain ${SIZE_CLASSES[size]}`}
      />

      <div className={`h-[2px] w-40 overflow-hidden rounded-full ${trackClass}`}>
        <div className="animate-zahra-shimmer h-full w-1/2 rounded-full bg-gold" />
      </div>

      {label && (
        <p className={`text-[11px] font-medium uppercase tracking-[0.28em] ${textClass}`}>
          {label}
        </p>
      )}
    </div>
  );
}
