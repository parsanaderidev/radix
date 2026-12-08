import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ConverterHero } from "@/components/converter/ConverterHero";

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="flex flex-1 flex-col items-center px-4 py-12 sm:px-6 sm:py-16">
        <ConverterHero />
      </main>

      <Footer />
    </>
  );
}
