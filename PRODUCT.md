# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16.3.1, React 19, Zustand (state), Framer Motion (animations), Tailwind CSS 4, Next PWA.

## Users

Primary: Late-night listeners seeking introspection, reflection, and immersion in Hindi music and Urdu poetry. 

Secondary: Hindi music enthusiasts, Urdu poetry lovers, anyone exploring mood-driven emotional storytelling through song and verse.

## Product Purpose

Tanhai is a dark, immersive mood-driven player for Hindi music and Urdu shayari (classical poetry). It curates emotional discovery by mood (Tanhai, Raat ke Safar, Judaai, etc.), connects listeners to canonical Urdu poets and contemporary artists, and provides a late-night sanctuary for introspection and deep thought. Success is creating a safe, poetic space where listeners feel understood and discovered rather than recommended.

## Positioning

A dark-aesthetic, late-night immersive experience that treats mood and poetry as first-class navigational primitives—not tags. The pairing of shayari with Hindi music, and the insistence on deep introspection over algorithmic personalization, differentiates Tanhai in a landscape of shallow mood playlists and generic streaming surfaces.

## Operating Context

- **Time of day:** Primarily late evening and night; quiet, focused listening sessions.
- **Emotional state:** Melancholy, introspection, nostalgia, heartbreak, solitude, contemplation.
- **Ritual:** Solo listening; often concurrent with reflection, reading, or intimate time.
- **Cultural touchstones:** Urdu poetry tradition (ghazals, mushairas); contemporary Hindi cinema soundtrack aesthetics; late-night lo-fi and indie sensibilities.

## Capabilities and Constraints

**Confirmed:**
- Mood-based music curation (6 moods: Tanhai, Raat ke Safar, Judaai, Purani Yaadein, Barish, Dil Toota).
- Poet/artist browsing (John Elia, Tehzeeb Hafi, Ali Zaryoun, and others).
- Shayari (poetry) viewing and discovery.
- Search across music and poetry.
- Immersive music player with queue management.
- PWA support (offline-capable, installable).
- Dark-only visual language ("void" color system: deep purples, blues, high-contrast pale text).

**Undecided:**
- Exact user base breadth (noted as "all" but likely to be refined by analytics and user feedback).
- Persistence (bookmarks, favorites, listening history) and any user account scope.
- Whether audio or video-only (currently video-based search results; pure audio option undecided).

## Brand Commitments

- **Aesthetic:** Dark. No light mode. Deep blacks (#09090d), purples (#7c3aed), blues (#2563eb), pale text (#f5f3ff).
- **Language & tone:** Urdu poetry metadata and mood labels in Urdu/Hindi; respectful, poetic, intimate tone.
- **Poetry precedent:** John Elia, Tehzeeb Hafi, Ali Zaryoun are canonical voices; new additions must honor the tradition.
- **Metadata:** Poet biographies and artist context included; shayari presented with attribution and translation hints.

## Evidence on Hand

- **Moods:** 6 confirmed moods with Urdu/Hindi titles and curated search queries (moods.json).
- **Poets:** 3+ canonical Urdu poets with bios and search context (poets.json).
- **Artists:** Artists data structure for music curation (artists.json).
- **Shayaris:** Shayari collection with poet attribution (shayaris.json).
- **Search API:** `/api/search` endpoint querying external sources (currently integrated, backend undocumented).
- **UI Components:** Mood selector, search bar, player, artist/poet view, shayari display.

**Gaps (do not fabricate):**
- No user testimonials or listening statistics.
- No branding guidelines document beyond color system.
- No explicit accessibility audit or i18n plan.
- No analytics or usage data yet.

## Product Principles

1. **Mood as narrative.** Emotional state is the entry point, not a filter. Curation is poetic, not algorithmic.
2. **Poetry and song are inseparable.** Shayari context and translation enrich music listening; they are not supplementary.
3. **Respect the tradition.** Urdu poetry is classical and living; selections honor both canon and contemporary voices.
4. **Intimacy over scale.** Tanhai is for one listener in the night, not for parties or public playlists. Dark, focused, undistracted.
5. **Dark is default.** Visual minimalism and high contrast support introspection, not brightness or novelty-seeking.

## Accessibility & Inclusion

**Known:**
- All text high-contrast (#f5f3ff on #09090d).
- Smooth scroll behavior enabled.

**Undecided:**
- Urdu/Hindi language support scope (current labels and metadata in these languages; full i18n not yet planned).
- Audio description or transcript availability for poetry.
- Keyboard navigation and screen reader support audit.
- Cultural sensitivity for inclusion of poets and music across regional and religious contexts.
