import PageTransition from "@/components/PageTransition";
import StarfieldCanvas from "@/components/StarfieldScene";

export default function ForHerPage() {
  return (
    <PageTransition>
      <main className="relative">
        <StarfieldCanvas />
        <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center text-white">
          <h1 className="text-3xl font-semibold">✨ ProjectUs ✨</h1>
          <p className="text-white/70 text-sm">
            A sky full of wishes made just for you
          </p>
        </div>
      </main>
    </PageTransition>
  );
}
