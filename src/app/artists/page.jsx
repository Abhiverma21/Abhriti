import { Metadata } from "next";

export const metadata = {
  title: "ABHRITI | Artists",
  description: "Explore Hindi musicians and artists featured on ABHRITI.",
};

export default function ArtistsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-void-text md:text-5xl">Artists</h1>
        <p className="mt-3 text-lg text-void-muted">Coming soon. Explore featured artists and musicians.</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-white/10 bg-void-surface/40 p-6 backdrop-blur-sm"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-accent mb-4">
              <span className="text-2xl font-bold text-white">♪</span>
            </div>
            <div className="space-y-2">
              <div className="h-6 w-2/3 rounded-lg bg-white/10" />
              <div className="h-4 w-full rounded bg-white/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
