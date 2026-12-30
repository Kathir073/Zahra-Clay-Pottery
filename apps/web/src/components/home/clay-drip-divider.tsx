interface ClayDripDividerProps {
  /** Exact solid color of the section ABOVE (fallback when no gradientStops) */
  topColor: string;
  /** Exact horizontal gradient [left, mid, right] matching the bottom edge of the section ABOVE */
  gradientStops?: [string, string, string];
  /** Optional drip tint (defaults to topColor / gradientStops) */
  variant?: 1 | 2 | 3;
  /** Height of the dripping overhang overlapping the section BELOW */
  heightClass?: string;
}

const DRIP_DATA: Record<
  1 | 2 | 3,
  { path: string; glosses: Array<{ cx: number; cy: number; rx: number; ry: number }> }
> = {
  // Smooth bulbous teardrop drips inspired by glossy pouring glaze
  1: {
    path: "M0,0 L1440,0 L1440,18 C1412,18 1404,48 1392,56 C1384,62 1372,58 1368,48 C1362,32 1358,16 1330,16 C1296,16 1290,74 1272,88 C1260,98 1244,94 1238,80 C1230,60 1226,18 1188,18 C1150,18 1144,44 1130,52 C1120,58 1106,54 1102,44 C1096,28 1090,14 1044,14 C1002,14 994,88 972,104 C958,114 940,110 934,94 C926,70 920,16 870,16 C824,16 816,58 796,68 C784,74 768,70 764,56 C756,34 750,16 700,16 C654,16 646,82 624,96 C610,106 594,102 588,88 C580,66 574,14 522,14 C478,14 470,48 452,58 C440,64 426,60 420,48 C412,30 406,16 356,16 C312,16 304,92 282,108 C268,118 250,114 244,98 C236,74 230,16 180,16 C138,16 130,54 112,64 C100,70 84,66 80,54 C72,34 66,18 22,18 C10,18 4,18 0,18 Z",
    glosses: [
      { cx: 1255, cy: 82, rx: 5, ry: 9 },
      { cx: 953, cy: 96, rx: 6, ry: 11 },
      { cx: 606, cy: 88, rx: 5.5, ry: 10 },
      { cx: 263, cy: 100, rx: 6, ry: 11 },
      { cx: 96, cy: 56, rx: 4, ry: 7 },
    ],
  },
  2: {
    path: "M0,0 L1440,0 L1440,16 C1408,16 1400,66 1380,80 C1368,88 1352,84 1346,72 C1338,52 1332,16 1286,16 C1242,16 1236,46 1218,54 C1208,58 1196,54 1192,44 C1184,26 1178,14 1128,14 C1082,14 1074,90 1052,104 C1038,114 1020,110 1014,94 C1006,70 1000,16 948,16 C900,16 892,58 874,68 C862,74 848,70 842,58 C834,38 828,14 776,14 C730,14 722,84 700,98 C686,108 668,104 662,88 C654,66 648,16 594,16 C548,16 540,48 522,56 C512,62 498,58 494,46 C486,28 480,14 426,14 C380,14 372,94 350,108 C336,118 318,114 312,98 C304,74 298,16 244,16 C198,16 190,62 170,72 C158,78 144,74 138,60 C130,38 124,16 68,16 C36,16 28,44 12,52 C6,54 2,54 0,52 Z",
    glosses: [
      { cx: 1363, cy: 73, rx: 5, ry: 9 },
      { cx: 1033, cy: 96, rx: 6, ry: 11 },
      { cx: 681, cy: 90, rx: 5.5, ry: 10 },
      { cx: 331, cy: 100, rx: 6, ry: 11 },
      { cx: 154, cy: 64, rx: 4.5, ry: 8 },
    ],
  },
  3: {
    path: "M0,0 L1440,0 L1440,18 C1402,18 1394,58 1376,68 C1364,74 1350,70 1344,58 C1336,38 1330,16 1278,16 C1232,16 1224,90 1202,104 C1188,114 1170,110 1164,94 C1156,70 1150,16 1096,16 C1050,16 1042,56 1024,66 C1012,72 998,68 994,56 C986,36 980,14 926,14 C880,14 872,88 850,102 C836,112 818,108 812,92 C804,68 798,16 742,16 C694,16 686,52 668,62 C656,68 642,64 636,52 C628,32 622,14 568,14 C522,14 514,88 492,102 C478,112 460,108 454,92 C446,68 440,16 384,16 C336,16 328,58 310,68 C298,74 284,70 278,56 C270,34 264,14 210,14 C164,14 156,82 134,96 C120,106 102,102 96,86 C88,64 82,18 30,18 L0,18 Z",
    glosses: [
      { cx: 1183, cy: 96, rx: 6, ry: 11 },
      { cx: 831, cy: 94, rx: 6, ry: 11 },
      { cx: 473, cy: 94, rx: 6, ry: 11 },
      { cx: 115, cy: 88, rx: 5.5, ry: 10 },
      { cx: 1360, cy: 60, rx: 4, ry: 7 },
    ],
  },
};

/**
 * Photorealistic wet-clay pouring drip overhang divider.
 * Uses transparent backing with negative bottom margin so the next section's
 * REAL gradient/surface flows cleanly behind every single drip — zero seam glitch.
 */
export function ClayDripDivider({
  topColor,
  gradientStops,
  variant = 1,
  heightClass = "h-12 sm:h-16 lg:h-20",
}: ClayDripDividerProps) {
  const { path, glosses } = DRIP_DATA[variant];
  const uid = `cd-${variant}-${topColor.replace("#", "")}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-20 -mt-px w-full overflow-visible leading-none -mb-12 sm:-mb-16 lg:-mb-20 ${heightClass}`}
    >
      <svg
        viewBox="0 0 1440 124"
        preserveAspectRatio="none"
        className="block h-full w-full origin-top"
        style={{
          filter: "drop-shadow(0px 7px 9px rgba(20, 14, 10, 0.16))",
        }}
      >
        <defs>
          {gradientStops && (
            <linearGradient id={`${uid}-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={gradientStops[0]} />
              <stop offset="50%" stopColor={gradientStops[1]} />
              <stop offset="100%" stopColor={gradientStops[2]} />
            </linearGradient>
          )}
          {/* Vertical subtle wetness shading from top to bulbous tip */}
          <linearGradient id={`${uid}-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="68%" stopColor="rgba(0,0,0,0.03)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.14)" />
          </linearGradient>
        </defs>

        {/* Base clay drip body */}
        <path d={path} fill={gradientStops ? `url(#${uid}-grad)` : topColor} />

        {/* Subtle 3D thickness shading along lower bulbs */}
        <path d={path} fill={`url(#${uid}-shade)`} />

        {/* Glossy wet-glaze crescent specular highlights inside the drip tips */}
        {glosses.map((g, i) => (
          <ellipse key={i} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill="rgba(255,255,255,0.42)" />
        ))}
      </svg>
    </div>
  );
}
