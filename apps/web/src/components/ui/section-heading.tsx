interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const alignment = align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`flex flex-col ${alignment}`}>
      {eyebrow && (
        <p className="text-xs font-medium uppercase tracking-[0.32em] text-terracotta">{eyebrow}</p>
      )}
      <h2 className="mt-3 font-serif text-3xl font-medium tracking-wide text-earth sm:text-4xl">
        {title}
      </h2>
      <div className="mt-5 h-px w-16 bg-gold/70" aria-hidden="true" />
      {description && (
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-earth/75 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
