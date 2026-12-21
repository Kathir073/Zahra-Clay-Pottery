import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="border-t border-sand/60 bg-ivory py-12">
      <Container className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-serif text-lg font-medium tracking-[0.2em] text-earth">ZAHRA</p>
          <p className="mt-1 font-serif text-sm italic text-earth/70">Earth. Art. Elegance.</p>
        </div>

        <p className="text-xs tracking-wider text-earth/60">
          &copy; {new Date().getFullYear()} ZAHRA Clay Pottery. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
