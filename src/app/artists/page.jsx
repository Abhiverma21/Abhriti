import { Metadata } from "next";
import { Search, Music2, Mic2, Play } from "lucide-react";

export const metadata = {
  title: "ABHRITI | Artists",
  description: "Explore Hindi musicians and artists featured on ABHRITI.",
};

const artists = [
  {
    name: "Arijit Singh",
    genre: "Bollywood · Playback",
    songs: "100+ songs",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Shreya Ghoshal",
    genre: "Bollywood · Playback",
    songs: "100+ songs",
    image:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Anuv Jain",
    genre: "Indie · Acoustic",
    songs: "30+ songs",
    image:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "A.R. Rahman",
    genre: "Composer · Playback",
    songs: "100+ songs",
    image:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Jubin Nautiyal",
    genre: "Bollywood · Pop",
    songs: "80+ songs",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "KK",
    genre: "Bollywood · Pop",
    songs: "90+ songs",
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80",
  },
];

export default function ArtistsPage() {
  return (
    <main className="space-y-10">
      {/* Header */}
      <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/50">
            <Music2 size={12} />
            The voices
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-void-text md:text-5xl">
            Artists
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-void-muted md:text-base">
            Discover the voices behind the songs you keep coming back to.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
          />
          <input
            type="text"
            placeholder="Search artists..."
            className="w-full rounded-full border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 backdrop-blur-md transition focus:border-white/20 focus:bg-white/[0.06]"
          />
        </div>
      </section>

      {/* Featured */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/10 via-transparent to-pink-500/10 p-6 md:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-accent-start">
              Featured artist
            </p>

            <h2 className="mt-2 text-2xl font-semibold text-void-text md:text-3xl">
              Let the voice tell the story.
            </h2>

            <p className="mt-2 max-w-lg text-sm text-void-muted">
              From heartbreak to hope, explore artists who turn emotions into
              melodies.
            </p>
          </div>

          <button className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:scale-105">
            <Play size={15} fill="currentColor" />
            Explore
          </button>
        </div>

        <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-pink-500/10 blur-3xl" />
      </section>

      {/* Artists */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-void-text">
              Popular artists
            </h2>
            <p className="mt-1 text-sm text-void-muted">
              Voices worth listening to.
            </p>
          </div>

          <span className="text-xs text-white/30">
            {artists.length} artists
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {artists.map((artist) => (
            <article
              key={artist.name}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-void-surface/40 p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className="flex items-center gap-4">
                {/* Artist image */}
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-white/10">
                  <img
                    src={artist.image}
                    alt={artist.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-black/20" />
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold text-void-text">
                    {artist.name}
                  </h3>

                  <p className="mt-1 truncate text-xs text-void-muted">
                    {artist.genre}
                  </p>

                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-white/30">
                    <Mic2 size={12} />
                    {artist.songs}
                  </div>
                </div>

                {/* Play */}
                <button
                  type="button"
                  aria-label={`Play ${artist.name}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-white/60 opacity-0 transition-all group-hover:opacity-100 hover:bg-white hover:text-black"
                >
                  <Play size={14} fill="currentColor" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}