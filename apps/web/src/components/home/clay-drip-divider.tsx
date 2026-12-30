interface ClayDripDividerProps {
  /** Color of the section ABOVE (the liquid clay/glaze pouring downward) */
  topColor: string;
  /** Optional background color behind the drips (section BELOW) */
  bgColor?: string;
  /** Optional horizontal gradient colors [left, mid, right] for gradient sections */
  gradientStops?: [string, string, string];
  /** Choose from 3 distinct sculpted drip silhouettes so transitions never repeat */
  variant?: 1 | 2 | 3;
  /** Vertical height class (responsive) */
  heightClass?: string;
}

const DRIP_PATHS: Record<1 | 2 | 3, string> = {
  1: "M0,0 L1440,0 L1440,26 C1390,26 1380,68 1356,68 C1330,68 1326,30 1280,30 C1232,30 1222,94 1188,94 C1154,94 1152,24 1106,24 C1060,24 1054,54 1024,54 C994,54 988,28 938,28 C886,28 878,108 840,108 C802,108 796,26 742,26 C688,26 680,74 646,74 C612,74 606,30 554,30 C498,30 492,98 456,98 C420,98 414,24 364,24 C314,24 306,62 276,62 C246,62 242,28 192,28 C142,28 134,88 96,88 C58,88 52,26 0,26 Z",
  2: "M0,0 L1440,0 L1440,28 C1398,28 1386,86 1348,86 C1310,86 1304,24 1252,24 C1200,24 1192,62 1158,62 C1124,62 1118,28 1068,28 C1018,28 1010,104 972,104 C934,104 926,26 870,26 C814,26 806,72 770,72 C734,72 728,28 672,28 C616,28 608,96 568,96 C528,96 520,24 468,24 C416,24 408,66 372,66 C336,66 330,28 276,28 C222,28 214,106 176,106 C138,106 130,26 76,26 C38,26 24,52 0,52 Z",
  3: "M0,0 L1440,0 L1440,30 C1384,30 1372,78 1338,78 C1304,78 1296,26 1244,26 C1192,26 1184,98 1146,98 C1108,98 1102,24 1052,24 C1002,24 994,68 958,68 C922,68 916,28 864,28 C812,28 802,106 762,106 C722,106 714,24 656,24 C598,24 590,64 556,64 C522,64 516,28 462,28 C408,28 398,92 362,92 C326,92 318,24 268,24 C218,24 208,68 172,68 C136,68 128,30 74,30 C34,30 22,74 0,74 Z",
};

/**
 * Organic dripping clay section divider — melts adjacent sections together
 * with glossy sculptural depth inspired by wet pouring clay / glaze.
 */
export function ClayDripDivider({
  topColor,
  bgColor = "transparent",
  gradientStops,
  variant = 1,
  heightClass = "h-12 sm:h-20 lg:h-24",
}: ClayDripDividerProps) {
  const path = DRIP_PATHS[variant];
  const gradId = `clay-drip-grad-${variant}-${topColor.replace("#", "")}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-10 -my-px w-full overflow-hidden leading-none ${heightClass}`}
      style={{ backgroundColor: bgColor }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block h-full w-full drop-shadow-[0_6px_10px_rgba(33,29,22,0.12)]"
      >
        {gradientStops && (
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={gradientStops[0]} />
              <stop offset="50%" stopColor={gradientStops[1]} />
              <stop offset="100%" stopColor={gradientStops[2]} />
            </linearGradient>
          </defs>
        )}
        <path d={path} fill={gradientStops ? `url(#${gradId})` : topColor} />
        {/* Subtle glossy liquid-clay rim highlight */}
        <path
          d={path}
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="2"
          transform="translate(0, -1.5)"
        />
      </svg>
    </div>
  );
}
