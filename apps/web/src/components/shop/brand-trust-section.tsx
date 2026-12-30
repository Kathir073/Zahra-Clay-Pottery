import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

function Trust3DSpark() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 drop-shadow-[0_8px_14px_rgba(255,103,0,0.28)]">
      <defs>
        <linearGradient id="ts-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE17D" />
          <stop offset="55%" stopColor="#FF8A3D" />
          <stop offset="100%" stopColor="#E04E00" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#ts-g)" opacity="0.16" />
      <path
        d="M24 8l3.6 10.8L38 22.4 27.6 26 24 36.8 20.4 26 10 22.4l10.4-3.6L24 8Z"
        fill="url(#ts-g)"
      />
      <circle cx="35" cy="12" r="3" fill="#BFFF00" />
    </svg>
  );
}

function Trust3DLeaf() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 drop-shadow-[0_8px_14px_rgba(120,200,0,0.28)]">
      <defs>
        <linearGradient id="tl-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D6FF4D" />
          <stop offset="100%" stopColor="#48A818" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#tl-g)" opacity="0.18" />
      <path d="M12 36C13 18 24 10 38 10 38 24 30 35 12 36Z" fill="url(#tl-g)" />
      <path
        d="M14 34C22 26 28 20 35 13"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Trust3DBox() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 drop-shadow-[0_8px_14px_rgba(141,60,217,0.28)]">
      <defs>
        <linearGradient id="tb-t" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E1ADFF" />
          <stop offset="100%" stopColor="#9B47E8" />
        </linearGradient>
        <linearGradient id="tb-l" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9B47E8" />
          <stop offset="100%" stopColor="#5D229E" />
        </linearGradient>
        <linearGradient id="tb-r" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C178FF" />
          <stop offset="100%" stopColor="#7A2EC4" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="#BF5FFF" opacity="0.14" />
      <path d="M24 9l15 8-15 8-15-8 15-8Z" fill="url(#tb-t)" />
      <path d="M9 17l15 8v15L9 32V17Z" fill="url(#tb-l)" />
      <path d="M39 17l-15 8v15l15-8V17Z" fill="url(#tb-r)" />
      <path
        d="M17 13l14 8"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Trust3DShield() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 drop-shadow-[0_8px_14px_rgba(10,190,170,0.28)]">
      <defs>
        <linearGradient id="tsh-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4DFFE8" />
          <stop offset="100%" stopColor="#079488" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="#00F5D4" opacity="0.16" />
      <path
        d="M24 8l13 5.5v10.2C37 32 31.4 37.8 24 40c-7.4-2.2-13-8-13-16.3V13.5L24 8Z"
        fill="url(#tsh-g)"
      />
      <path
        d="M18 24l4.2 4.2L30.5 19.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

const COMMITMENTS: Array<{
  icon: ReactNode;
  title: string;
  description: string;
  accent: string;
}> = [
  {
    icon: <Trust3DSpark />,
    title: "Handcrafted Pottery",
    description: "Shaped on the wheel with calm precision and quiet individuality.",
    accent: "#FF6700",
  },
  {
    icon: <Trust3DLeaf />,
    title: "Natural Clay Materials",
    description: "Honest earth tones and tactile matte finishes built for slow living.",
    accent: "#7CC200",
  },
  {
    icon: <Trust3DBox />,
    title: "Thoughtful Packaging",
    description: "Carefully cushioned for safe delivery straight to your doorstep.",
    accent: "#9B47E8",
  },
  {
    icon: <Trust3DShield />,
    title: "Secure Checkout",
    description: "Protected ordering with Cash on Delivery and UPI support.",
    accent: "#00B8A3",
  },
];

export function BrandTrustSection() {
  return (
    <section className="relative overflow-hidden bg-[#FFFDF8] py-16 sm:py-20">
      <Container>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {COMMITMENTS.map(({ icon, title, description, accent }) => (
            <div
              key={title}
              className="group relative flex flex-col items-center overflow-hidden rounded-3xl border border-[#14100C]/[0.08] bg-white p-6 text-center shadow-[0_8px_28px_rgba(20,16,12,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_48px_rgba(20,16,12,0.11)]"
            >
              <div className="transition-transform duration-300 group-hover:scale-110">{icon}</div>
              <h3 className="mt-4 font-sans text-base font-extrabold tracking-tight text-[#14100C]">
                {title}
              </h3>
              <p className="mt-1.5 font-sans text-xs font-medium leading-relaxed text-[#14100C]/65 sm:text-[13px]">
                {description}
              </p>
              <span
                className="absolute inset-x-6 bottom-0 h-1 rounded-t-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
