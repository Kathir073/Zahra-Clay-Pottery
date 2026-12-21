import { BackendStatus } from "@/components/backend-status";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.35em] text-terracotta">
        Handcrafted Clay &amp; Ceramics
      </p>

      <h1 className="mt-4 font-serif text-6xl font-medium tracking-[0.18em] text-earth sm:text-7xl md:text-8xl">
        ZAHRA
      </h1>

      <p className="mt-4 font-serif text-xl italic tracking-wide text-earth/80 sm:text-2xl">
        Earth. Art. Elegance.
      </p>

      <div className="mt-10 h-px w-24 bg-gold/70" aria-hidden="true" />

      <p className="mt-8 max-w-md text-sm leading-relaxed text-earth/75">
        Engineering foundation is active. Storefront, 3D showcase, and commerce modules will be
        introduced in upcoming approved phases.
      </p>

      <BackendStatus />
    </main>
  );
}
