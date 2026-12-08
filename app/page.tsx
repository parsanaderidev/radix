import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NumberConverter } from "@/components/converter/NumberConverter";

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="flex flex-1 flex-col items-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-3xl space-y-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Convert between number systems.
            </h1>
            <p className="text-sm text-[var(--text-secondary)] sm:text-base">
              A simple, fast, and precise number base converter.
            </p>
          </div>

          <NumberConverter />
        </div>
      </main>

      <Footer />
    </>
  );
}
