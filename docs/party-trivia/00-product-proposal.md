# Party Trivia Product & Technical Proposal

**Working title:** Mestre Bitaites  
**Status:** Proposal — no implementation yet  
**Date:** 2026-12-22 (rev 5)  
**Language of this document:** English (product conversation with the founder is pt-PT)

Rev 5 keeps the three **mandatory product pillars** in the architecture from day one. Age fairness is scoring + option masks + a child-oriented mix in the same topic pack, with one TV stem per round. Family default is Mesa pede: two seed topics of 5 questions, then each seat’s special of 3. Previous requirements are kept, not replaced. See [ADR 001](adr/001-three-pillars.md).

This remains a product bet, not a feature catalogue. The original brief asked for Kahoot + Trivial Pursuit + Jackbox + Mario Party + AI trivia. Building all of that *depth* at once would still produce an unfocused, expensive, and unfun first night. Building all of that *shape* into the schema and protocol now is what “architecture from the beginning” means.

**Recommended identity:** a living-room party game about *confidence* and *family rivalry*, not encyclopedic knowledge. Players answer privately from a pack mixed for the table, then choose whether to boast. Comedy lives in overconfidence and in characters who cannot stand each other. Knowledge still wins; swagger only multiplies it. Any topic the table asks for becomes a cached, verified pack — never a live hallucination on the TV.

---

## A. Product vision

Mestre Bitaites is a 2–8 player living-room trivia party game that a child, a teenager, an adult, and a grandparent can play in the same match without anyone sitting through an exam written for somebody else.

One shared screen (TV / laptop / tablet browser) is the **stage**. Each player’s phone is a **private paper**. No accounts for casual play. A new group starts in about 60 seconds.

### Three mandatory pillars

These are not modes and not extras. They are the product.

1. **Intergenerational challenges** — scoring that does not automatically reward being older, fewer traps on a younger phone, and a topic pack that includes child-oriented stems as well as adult ones. Family tables and intergenerational duels.
2. **Characters with personality and rivalries** — a comedy engine driven by gameplay events, not decorative avatars.
3. **AI-powered unlimited topics** — “20 questions on Japanese cuisine, 1980s movies, and Portuguese history for ages 10–50” is a first-class command. Cache hits are instant. Misses start the party on a fallback pack and fill the catalogue in the background.

The unique selling proposition is the *combination*: a room that laughs, a last-place player who can still steal the last round, a 10-year-old who can beat a 50-year-old on a fair scale (not by sitting out the adult paper), and a topic box that no boxed trivia set would print.

AI remains a *content factory* for pillar 3, not a chatbot quizmaster mid-round. Characters remain scripted-first comedy for pillar 2, with a stable interface for later LLM garnish. Intergenerational play is a **dealer + scoring regime** for pillar 1, not a hidden easier exam.

What we sell emotionally:

- The shared-screen spectacle of Jackbox (characters, rivalries, reveal)
- The knowledge spark of trivia, **pitched for a mixed-age table**
- The comeback chaos of Mario Party, as an *optional* layer
- A character IP that is ours, not a vegetable gag stolen from Quiplash
- A table that can type any topic and play it again next week, already verified

What we do **not** sell in v1 (unchanged):

- A classroom LMS
- A Wikipedia chatbot talking over the host
- Native app store presence
- 20-player stadium trivia
- Seven modes at full depth on night one

All originally listed modes (Classic, Category Challenge, Team, Family, Party, Survival, Cooperative) remain in the **product vision**. Depth is phased. The architecture does not assume they will never exist.

What v1 **does** sell: one loop (Lock, Boast, Reveal) that already runs on mixed-band packs, option masks, event-driven character comedy, and a topic-request command.

---

## B. Game name (10 candidates)

| # | Name | Why it works | Risk |
|---|------|--------------|------|
| 1 | **Bravata** | Romance-language word for a boast. Pronounceable in pt/es/it/en. Matches the core mechanic. | Mild collision with the Italian/Spanish common noun |
| 2 | Fanfarria | Loud, festive, Portuguese-friendly | Harder in English |
| 3 | Palpiteiro | Instantly funny in pt-PT | Does not travel |
| 4 | Bitaites | Extremely Portuguese cultural hook | Export and trademark difficulty |
| 5 | Certeza | Short, ironic (“certainty”) | Generic |
| 6 | Sabichão | Characterful in pt-PT | Diminutive; child-coded |
| 7 | Quizzote | Don Quixote + quiz | Literature joke; trademark search needed |
| 8 | Alarido | Party noise | Opaque in EN |
| 9 | Overclaim | Clear English mechanic name | Cold, startup-y |
| 10 | Sala Cheia | Cozy living-room brand | Descriptive, not ownable |

**Decision (founder, 2026-12-22):** the working title is **Mestre Bitaites**. Run a basic trademark search in PT/EU/US before public launch. Do not print merch or file app-store names until that search is done.

---

## C. Gameplay

### The problem with the brief’s mode list (still true)

Classic, Category Challenge, Team, Family, Party, Survival, Cooperative is seven *depths*. Jackbox ships *one joke per box*. Kahoot is *one loop*. Mario Party is a board wrapping mini-games we cannot afford.

**v1 still ships one loop.** Party events remain a toggle. Founder decisions (rev 3–5): the **question lives only on the host screen** (TV / “servidor”), **without the answers**. After a 2s read beat, **options appear on each phone**. The child cannot read the adult’s extra traps off the TV. Topic art sits on the TV next to the stem.

Age fairness is **three levers together**, not one:

1. **Scoring** — kinder speed curve for younger seats on the same 10s clock; adults do not farm child-tagged rounds.
2. **Options** — adult always 4. Teen 3 or 4 by question. Child **2** on family/adult stems (3 max on child-tagged stems). Two options on a hard stem is a handicap, not a coin-flip night: child-tagged rounds still use 3.
3. **Question mix** — a topic night includes child-oriented stems *and* adult stems. One TV question per round. The night is not 8× Edo and not 8× “what colour is the flag”. Seed rounds **rotate** and recently played question ids are skipped.

Different stems in the *same* round (rev 2 model B) stay in the schema for a later optional mode.

### Main loop — “Look up, tap, race”

1. Host screen shows the **question**, topic art, characters, and a **10 second** timer. **No answer labels on the TV.** The round **auto-starts** (no host tap). A 2s read beat: phones are a full-screen “look at the TV” wait.
2. After 2s, each phone is **only** its options — full-bleed tiles, no chrome (adult 4, teen 3–4, child 2 or 3). The child does not see the traps the adult sees, including on the TV.
3. First valid tap locks. Server timestamps the lock. Duplicate taps ignored.
4. Optional Boast: a second control on the phone (“Certeza”) that can be armed before lock — not a 3s window after, because 10s is already tight.
5. Time up (or everyone locked): host **reveal** — correct letter, character reactions, order of correct locks (“1º, 2º…”), explanation of the fact. That reveal is what “family reveal” means in this layout: the table learns the answer together. It is not a second secret question.
6. Speed points use server time and **profile curves** (see J). Kids are not on a longer wall clock — the TV has one timer — they get a kinder conversion of the same 10s.
7. Every 4th round, if Party Mode is on, a Chaos card fires (see J).
8. Highest score at the end of the playlist wins. The playlist is built in the lobby (see Match spine).

Wrong answers are never mocked by other players’ UI. Characters take the fall. Rival characters may roast *each other*.

### Seat profiles (pillar 1)

Collected in the lobby, optional, privacy-conscious:

- `knowledge_tier` 1–5 (mapped from a three-step control: Fun / Curious / Know-it-all, plus an optional host override).
- `vocab`: simple | standard.
- `age_band` optional (`child` | `teen` | `adult` | `senior`) — **never date of birth**. Session-scoped. Deleted with the room.
- Host flag `kids_at_the_table` forces safety=`all-ages` and enables clue tokens.

With the question on the TV, **one round = one stem for the whole table**. Fairness in that round is the option mask + the speed curve.

Fairness **in the match** is a third lever, now mandatory: the pack for a topic (Japan, food, …) is a **mix of child-oriented and adult-oriented stems**, all still shown on the TV, all still one question at a time.

Example night on Japan, 8 rounds, `kids_at_the_table`:

- ~3 rounds tagged `band=child` (flag, animals, sushi-as-country)
- ~3 rounds tagged `band=family` (readable by a 10-year-old, not trivial for a teen)
- ~2 rounds tagged `band=adult` (Edo, prefectures) — kids still play, with 3 buttons and the kind curve

Do not deal a child-impossible stem as the *only* flavour of a topic. Do not skip adult stems entirely or the grown-ups are bored. Adults who smash a child-tagged round do **not** farm it: if `seat.tier` is more than one band above `question.band`, speed bonus is halved (they still get the 100 for being right).

Different stems **in the same round** stay out of the family default (incompatible with a shared TV question). They remain in the schema for a later mode.

### Match spine — Mesa pede (family default)

Founder proposal, accepted with brakes: every seat brings **one special topic** in the lobby. The engine starts those jobs **as soon as the topic is typed**, and stores playable rows in the catalogue (`coverage_cache` + questions), not in a throwaway room blob. The match does **not** open on those specials. It opens on **two seed topics** already in the box (**5 questions each**, played back-to-back before the topic changes), so the table is playing while the jobs cook. Each special is a shorter block: **3 questions** on that topic, then the next special.

Worked table: 2 adults + 1 teen.

| Block | Qs | Whose | Topic | Ready because |
|-------|----|-------|-------|----------------|
| 1 | 5 | Seed | Bandeiras | Hand-seeded pack |
| 2 | 5 | Seed | Cidades das Américas | Hand-seeded pack |
| 3 | 3 | Adult 1 | Informática | Job started in lobby; cache or related fallback |
| 4 | 3 | Adult 2 | Jogos de tabuleiro | Same |
| 5 | 3 | Teen | Anime | Same |

Everyone plays every question. The picker does **not** get a point bonus — the prize is that the topic exists. Stem pitch follows the **picker’s band** (anime is teen-pitched, informática is adult-pitched). Other seats keep the option mask and the kind speed curve. If `kids_at_the_table`, safety is still `all-ages`; jargon-wall stems (`knowledge` 5) are rejected even on an adult special.

**Length:** `N = 5×2 + 3×P` questions.

- 3 players → 19 questions (the example).
- 6 players → 10 seed + 18 special = 28.
- 7–8 players → 2 seed topics + 6 specials. Last place **drops** extra specials to “próxima noite” (those jobs still finish and enrich the catalogue).

**Order of specials:** after the two seeds, last place picks the **order** of the remaining specials. That is the underdog lever in this format — not a free pick from the whole catalogue. `free_for_all` without specials keeps the old underdog category pick.

**If a special is not ready when its slot hits:** do not write it on the 10s clock. TV copy: “A informática ainda está no forno.” That special **moves to the end** once. If it is still cold at the end, deal the nearest related seed (`tecnologia` / `jogos` / `desenhos`) with a beta mark. Never a blank round. Never a live hallucination.

Two seed topics (10 questions) plus lobby time are **cover**, not a guarantee. Informatics may still be a fallback on night one and a cache hit on night two. Seed pairs rotate (not always bandeiras + Américas) so replay does not ossify.

Jobs that pass verification **stay in the house catalogue**. The teen’s anime request is how the 47th topic gets cheap.

### Match formats (enum from day one)

| Format | v1 depth | Later depth |
|--------|----------|-------------|
| `free_for_all` | Yes | — |
| `family_table` | Yes (Mesa pede: 2 seeds + one special per seat, option mask, generous child speed, clues) | Specialist extra rounds |
| `intergenerational_duel` | Protocol + 1v1 scoring | Best-of series, handicap display |
| `team` | Schema only | Full team UX |
| Survival | Schema flag only | Maybe never — still feels mean |
| Cooperative | Schema flag only | Shared objective campaign |

Lobby draft **is** Mesa pede: each player picks 1 special. The topic box is that pick, not a separate host-only command.

### Original mechanics (keep, do not replace)

1. **Boast** — the signature. Knowledge × confidence.
2. **Underdog pick** — in Mesa pede, last place after the seeds orders (and, at 7–8 seats, drops) the specials. In `free_for_all`, last place still chooses the next seed category.
3. **Clue tokens** — still two per younger seat in family_table; still visible; still cost 10% of that round’s potential. Complementary to the three fairness levers, not a substitute.
4. Later, not v1 UI: **Steal the Boast** (one player may spend a token to copy another’s boast if they share the *answer value*).

Do not add Double or Nothing, Time Freeze, Second Chance, Points Heist, *and* Mystery Round in the same build. That is a rules manual, not a party. Those remain *vision* power cards for a later expansion pack; the event bus can already name them.

---

## D. Unique features

Differentiators that survive contact with Kahoot / Trivial Pursuit / Jackbox:

1. Private answers + public spectacle (Kahoot’s public leaderboard-as-shame is wrong for families).
2. Boast as a skill-adjacent risk, not a power-up shop.
3. Characters that fail *for* the player **and pick fights with each other**, so incorrect answers are entertainment.
4. Mixed-age fairness **on a shared TV question**: scoring + fewer traps + child-oriented questions in the same topic pack. Not a second secret exam in the same round (incompatible with “question only on the host”).
5. On-demand topics as a *promise of coverage*: each seat orders one special in the lobby, two seed topics (5 questions each) buy the cook time, the catalogue keeps the result. Not live hallucination.
6. Family reveal: the TV teaches the table the answer to *this* round together. Across a Japan night they still see sushi *and* Edo — just not at the same second.

AI’s real unique capability, used correctly: **long-tail topic packs mixed by difficulty band** (“Japanese cuisine + 1980s movies + Portuguese history, ages 10–50”) that no boxed trivia set would print, generated as clusters, verified, cached, and reused.

---

## E. Technical architecture

### Controllers: PWA, not native apps

| | PWA / browser | Native (Expo / Flutter) |
|--|---------------|-------------------------|
| Install friction | Scan QR, play | Store, download, permissions, updates |
| TV host | Natural | Extra Chromecast/AirPlay work |
| iOS + Android | One codebase | Still one codebase, but review delay |
| Push / haptics / offline | Weaker | Stronger |
| Party-game precedent | Jackbox, Kahoot, Skribbl | Board-game companions |

**Decision:** one web app. Host at `/` (large type, landscape). Controller at `/p` (thumb-first, portrait). Add to Home Screen later as a progressive enhancement. Revisit native only if we need App Store discovery or Apple AASA headaches become a growth blocker.

Unity / Godot: reject for v1. They help 3D and app-store packaging. They hurt 60-second join, web host-on-TV, and solo-dev speed. 2D CSS/SVG/Lottie on the host screen is enough for a party MVP.

### Recommended stack (minimum that is still good)

| Layer | Choice | Why | Rejected |
|-------|--------|-----|----------|
| Host + controller UI | Vite + React + TypeScript | Fast, one repo, matches existing HoarfenLabs web games | Next.js SSR (no SEO need); Flutter; RN |
| Realtime | Node.js + `ws` (or Socket.IO if we want fallbacks) | Authoritative rooms; Duelix already proved `ws` in this org | Firebase RTDB (vendor + security rules complexity); Colyseus (room framework we do not need at 8 players) |
| Persistence | PostgreSQL | Questions, reports, packs, later accounts | SQLite only if we never leave the homelab |
| Cache / presence | In-memory on the Node process for MVP; Redis when we run >1 instance | 8-player rooms are tiny | Redis on day 1 |
| Auth | None for players. Host gets a room token in the URL | GDPR + 60s start | Guest Firebase accounts |
| AI | Server-only Gemini Flash-Lite (or equivalent cheap structured-output model) | Keys never on devices | Client-side LLM |
| Hosting (dev) | Existing Proxmox + Caddy gateway | Already there | Paying cloud to learn |
| Hosting (public) | Hetzner Cloud (EU) or a small Fly.io machine in `fra` | GDPR-friendly, cheap | AWS/GCP until we have a reason |

Socket.IO vs raw `ws`: raw `ws` is simpler and already used in Duelix. Socket.IO’s automatic fallbacks help school networks that block WebSockets. **Start with `ws`; wrap a tiny reconnect protocol ourselves. Add Socket.IO only if real playtests fail on captive portals.**

Supabase/Firebase: useful if we wanted Auth + Postgres + Realtime as a bundle. We do not want Auth. Realtime scoring must be server-authoritative anyway. A single Node process + Postgres is fewer moving parts.

### Multiplayer design (2–8 now, 20 later)

- Server owns: clock, **fact_cluster id**, per-seat `questionId`, shuffle seeds, locks, scores, chaos rolls, **event log**, **rivalry table**.
- Round deal is always `Map<playerId, questionId>` (ADR 001). Never a single required `round.question_id`.
- Client sends: join, nickname, character, **seat_profile**, lock(answerId), boast, ping, **topic_request** (host).
- Duplicate submissions: first valid lock wins; later locks for that round return `already_locked`.
- Latency fairness: scoring uses **server receive time**, not client timestamp. Speed bonus uses coarse buckets (see J), not milliseconds, so 80ms of jitter does not decide the night.
- Reconnect: `playerToken` in `sessionStorage`; rejoin same seat within 10 minutes (profile and option mask included).
- Host recovery: host has `hostToken`. If host disconnects, room pauses 60s. If host returns, resume. **No host migration in v1.** Living-room games have one TV. Migration is a classroom feature.
- 20+ players: different UX (no character spotlight, no boast animation per player). Do not contaminate the 8-player client with stadium layout. A second “crowd” presentation can be added later on the same protocol.

Room codes: 4 chars from a 20-character alphabet (no 0/O, 1/I/L) → 160k codes. Enough if codes recycle after room TTL (2–4 hours) and we reject colliding live rooms. QR encodes `https://<host>/p?r=CODE`.

### Three engines on the same Node process (no microservices)

```
RoomServer
  ├── Dealer      (pillar 1: topic pack mixed by band + option mask)
  ├── BanterEngine (pillar 2: GameEvent → BanterCue[])
  ├── TopicService (pillar 3: TopicRequest → coverage + jobs)
  ├── Scorekeeper  (regimes: shared | intergenerational)
  └── Clock
```

One process, one WebSocket, three facades. Split only if a profiler says so.

Host and controller payloads never include model API keys. Topic jobs run in-process in v1 (a `setImmediate` / simple queue table). A worker process is an ops change, not a redesign, if the job table is the contract.

---

## F. AI question engine

Pillar 3 is a **fundamental differentiator**. It is also the easiest way to destroy trust if a wrong answer appears on a family TV. Architecture: first-class `TopicRequest` from day one; **never** generate on the match clock.

### Topic request (product example)

> “Create 20 questions about Japanese cuisine, 1980s movies, and Portuguese history for players aged 10 to 50.”

Parsed into:

```
TopicRequest
  topics: ["Japanese cuisine", "1980s movies", "Portuguese history"]
  questionCount: 20          // interpreted as 20 *clusters*, not 20 flat stems
  langs: ["pt-PT"] or ["pt-PT","en"]  // never treat pt-PT and pt-BR as one
  audience: { minAge: 10, maxAge: 50 }  // expands to required knowledge tiers
  mixPolicy: "topic_mix"     // family_table: child + family + adult bands in the pack; "shared" for classic; "per_seat" later mode
```

Coverage checker: for each topic × lang × band (`child` / `family` / `adult`), count playable questions. If the table can be dealt **now**, play. If gaps exist, deal the best mix from cache + fallback clusters **and** enqueue jobs only for the missing `(topic_key, lang, band)` tuples. Coalesce identical jobs. The 1,000th Japanese-cuisine night hits cache and costs ~€0.

### Worked example — first night of “culinária britânica”

In Mesa pede the host does not type one box for the table. Each seat types its special (informática, jogos de tabuleiro, anime). Each submit enqueues a `TopicRequest` immediately. Nothing hits Gemini from a phone. Nothing is generated between “começar” and the 10s clock. Seed rounds 1–2 are already in the box (bandeiras, cidades das Américas, …).

1. **Parse.** Normalize to `topic_key = cuisine.british`. Aliases collapse together: *cozinha inglesa*, *UK food*, *comida britânica*, *culinária do Reino Unido*. Scope is UK (England + Scotland + Wales + NI), labelled as such — haggis is in, “English breakfast” is a child of the same key, not a second topic. Lang = `pt-PT`. `kids_at_the_table` → need bands child + family + adult.

2. **Coverage.** `SELECT playable_count FROM coverage_cache WHERE topic_key='cuisine.british' AND lang='pt-PT'`. Three outcomes:

   | Cache | What the TV says | What starts |
   |-------|------------------|-------------|
   | **Hot** (≥8 playable, mix of bands) | “Culinária britânica” | Deal from cache. No model call. |
   | **Warm** (some food/Europe clusters, not enough British) | “Ainda estamos a aprender culinária britânica — esta noite jogamos o mais próximo e o pack fica para a próxima.” | Nearest fallback (`cuisine.european` or seed `comida`) **and** a gap job. |
   | **Cold** (nothing) | Same honesty + host may tap **Preparar pack** (2–5 min in the lobby, still not on the match clock) | Fallback starts if they refuse to wait. Job runs either way. |

   There is no fourth outcome: “wait, the AI is writing round 1.” That is how you put a wrong answer on a family TV.

3. **Research job** (async worker, Postgres `generation_jobs` row, coalesced). For British cuisine it does **not** scrape BBC Good Food, Instagram, or OpenTDB.

   - **Wikidata dump / SPARQL (CC0):** dishes with country of origin United Kingdom / England / Scotland / Wales — `instance of: dish`, `country of origin`, maybe `ingredient`. Strong for “fish and chips → UK”, weak for “why is a Cornish pasty protected.”
   - **Wikipedia dump, local (CC BY-SA):** pages *Fish and chips*, *Full breakfast*, *Sunday roast*, *Afternoon tea*, *Cornish pasty*, *Haggis*, *Yorkshire pudding*, *Worcestershire sauce*. Retrieve passages. Extract **fact triples**, do not copy the paragraph into the stem.
   - **LLM (Flash-Lite, server only):** *word* a stem + 3 distractors + 1-line explanation **from those triples**. Assign `band`. A British night with kids must emit child stems (fish and chips; tea) **and** adult stems (PDO pasty; Worcestershire), not 8× the adult paper.
   - **Verify:** correct answer (or alias) in the snippet / Wikidata statement; distractors not also true; safety; license; duplicate. Fail → `needs_review`, not playable.
   - **Store** `fact_cluster` + one playable question per cluster (family default). Provenance on the row. Update `coverage_cache`.

4. **Next session** on `cuisine.british` is a cache hit. The household paid the research cost once.

Cuisine is a **weak** Wikidata domain compared with capitals. Disputed origin stories (sandwich, chicken tikka masala) stay `needs_review` — they must not auto-promote. v1 casa should **hand-seed** the cuisines this table will actually type (PT, JP, UK, IT, …) so the first British night is hot, not a food-generic fallback. The pipeline exists for the 47th weird topic, not as an excuse to skip the seed.

Lobby copy, never marketing copy: *“Pedidos novos jogam já com o pack mais próximo. O tema fica rico na noite seguinte.”* Optional control: **Preparar pack** waits in the lobby. Forbidden control: a spinner on the 10s clock.

### Pipeline

```
TopicRequest
        |
Parse + alias → topic_key / langs / bands / count
        |
Coverage report per (topic_key, lang, band)
        |
Enough verified questions across child / family / adult?
        |
YES -> Deal from cache, start
        |
NO  -> Start nearest fallback (never block the 60s join)
        |      AND enqueue gap jobs (one per missing tuple, coalesced)
        |      OR host chose "Preparar pack" in the lobby
        |
Research job (async, seconds to minutes, never on the game clock)
        |
Retrieve facts from trusted sources (dumps first, live API last)
        |
Build fact_clusters (one canonical fact each)
        |
Word one playable question per cluster + band tag
        |   stem, 4 answers, explanation, vocab, safety, provenance
        |
Validate: answer in source, distractors not accidentally true,
          no unsafe content, language quality, duplicate check
        |
Store as unverified | auto_verified
        |
Human review queue for low confidence / reports / disputed food lore
        |
Next session on that topic_key uses the new rows
```

**Invariant:** the model may *word* a question. It may not *invent a fact*. Every stored question points at a source span. Family default is **one stem per cluster** on the TV, mixed by band across the pack. Same-fact sibling stems (child “fish and chips country” + adult “first chip shop year” of the *same* cluster) stay in the schema for a later `per_seat` mode; they are not dealt in the same round.

Generating 8 verified British questions will not finish before round 1. Do not promise that.

### Verification rules (non-negotiable)

A variant may be auto-promoted to `playable` only if all of:

1. The correct answer string (or a normalized alias) appears in the retrieved source snippet, **or** the fact is a Wikidata statement with a referenced rank.
2. Each distractor fails a “is this also true?” check against the same snippet / structured fact (LLM plus deterministic rules: years, numbers, named entities).
3. The question is unambiguous under a second-pass critic model that only sees the source, not the generated answer key.
4. Safety classifier + blocklist for adult, medical-advice, self-harm, hate, and graphic content. Age 10 in the audience forces `safety=all-ages` on the whole job.
5. Duplicate: normalized lexical match first; semantic near-duplicate later (see K).
6. License of the source allows our intended use; attribution stored.
7. **Band mix:** a `kids_at_the_table` job is not done until it has produced playable child-tagged *and* adult-tagged stems for that `topic_key`. Eight adult-only British questions is a failed job.
8. Optional, later `per_seat` mode only: **same-fact check** across sibling stems of one cluster.

If any check fails → `needs_review`, not playable in ranked/public rooms. Private family rooms may optionally allow `auto_verified` with a tiny “beta question” mark. Disputed culinary origin stories default to `needs_review`.

### Generation shape

Cluster row: `id`, `topic_tags[]`, `canonical_fact` (one sentence, internal), `langs_needed`.

Variant / question row:

- `cluster_id`, `prompt`, `correct`, `distractors[3]`, `explanation`, `difficulty` (1–5 knowledge, not vocabulary), `vocab`, `age_band`, `lang`, `tags[]`, `source_urls[]`, `source_spans[]`, `license`, `confidence`, `verification_status`, `model_id`, `created_at`, `play_count`, `report_count`

Template questions (Wikidata): “What is the capital of {country}?” with official-capital statement; “Com que país se associa {dish}?” with `country of origin`. These are cheaper and more reliable than free-form LLM trivia. Use templates for the child band of a cuisine pack. LLM words family/adult stems from a retrieved paragraph about the *same dish or a harder sibling fact*, still grounded.

pt-PT and English are first-class generation targets. pt-BR is a future lang code, never an alias of pt-PT.

### Cost control

- Never call an LLM from a player device.
- Cap: one research job per missing `(topic_key, lang, band)` tuple; coalesce duplicates across rooms.
- Cache packs aggressively.
- Prefer Flash-Lite-class models with JSON schema / structured outputs.
- Grounding-with-search is a paid extra; use it as a last resort, not the default (see G).
- Banter (pillar 2) does **not** call this pipeline.

---

## G. Trusted information sources

Research date: 2026-12-22. Confirmed from official pages. Numerical rate limits that vendors describe as experimental are marked as such.

### Use as primary fact sources

**Wikidata (structured data)**  
- License: structured data in main/Property/Lexeme/EntitySchema namespaces is [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing).  
- Integration: SPARQL Query Service + periodic dumps. Do **not** hammer the public endpoint from every room.  
- Fit: capitals, years, species, author–work, country–language. Excellent for templates. Weak for “why is this funny” and pop-culture recency.  
- Commercial: CC0 allows it. High-volume live query still has operational etiquette.

**Wikimedia dumps (Wikipedia text)**  
- Text is [CC BY-SA 4.0](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use) (commercial allowed if attribution + share-alike on *adapted text*).  
- Dumps are the correct bulk path ([dumps.wikimedia.org](https://dumps.wikimedia.org/)). As of 2026 they are produced monthly and are not consistent snapshots.  
- Live Action/REST APIs: [API usage guidelines](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_API_Usage_Guidelines) require a contactable User-Agent, respect for throttling, no concurrent abuse. New 2026 rate limits are [explicitly experimental](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits). Best practice published: meaningful UA, ≤3 concurrent requests, honour `Retry-After`. High-volume commercial reuse is pushed to [Wikimedia Enterprise](https://developer.wikimedia.org/use-content/bot-traffic/).  
- **Implication:** explanations derived from Wikipedia wording inherit BY-SA. Prefer: extract facts, write original question stems, store attribution, keep verbatim quotes short and attributed. Legal review before we treat generated stems as proprietary if they are close paraphrases.

**Smithsonian Open Access**  
- CC0 assets may be used commercially with no fee and no required attribution ([FAQ](https://www.si.edu/openaccess/faq)). Attribution still recommended. Non-CC0 items are **not** commercial.  
- Access: [API on api.data.gov](https://www.si.edu/openaccess/devtools) + weekly GitHub JSON dumps.  
- Fit: art, history, natural history *image + caption* bonus rounds later. Not a general trivia brain.

**Europeana**  
- Metadata on europeana.eu is [CC0](https://www.europeana.eu/en/rights/terms-of-use). Digital objects follow per-item rights statements — do not assume images are reusable.  
- Free API key via Europeana account. [Fair-use policy](https://europeana.atlassian.net/wiki/spaces/EF/pages/2704146433): reasonable concurrency; bulk via dataset download / OAI-PMH, not Search API scraping.  
- Fit: European art/history packs, pt-PT cultural coverage better than US-centric sources.

**NASA Open APIs**  
- [api.nasa.gov](https://api.nasa.gov/): default **1,000 requests/hour/key**; `DEMO_KEY` is 30/hour and 50/day.  
- Fit: space/science packs. Poor for cinema/sports. Check each dataset’s reuse terms; do not assume every image is public domain.

**Open Library**  
- Internet Archive [does not assert new copyright](https://openlibrary.org/developers/licensing) on the database; third-party rights may still exist.  
- API is for “public-good, open, human-centered book discovery.” Identified clients: **3 req/s**; unidentified: **1 req/s**. Explicitly: do not use it as a backend for high-traffic commercial services; use dumps for bulk ([API page](https://openlibrary.org/developers/api)).  
- Fit: literature metadata (author, title, year) for templates. Not full-text questions from still-in-copyright books.

### Use with caution

**Open Trivia DB (opentdb.com)**  
- [CC BY-SA 4.0](https://opentdb.com/api_config.php), no key. **5,299 verified questions** on the homepage (retrieved 2026-12-22). Rate limit: **1 request / 5 seconds / IP**. Max 50 questions/call.  
- Quality: user-contributed, English-centric, mixed accuracy. ShareAlike infects redistributed question text.  
- **Decision:** acceptable for an internal prototype with attribution. **Not** the commercial catalogue. Do not fine-tune or rewrite these into “our” IP without treating the result as BY-SA.

**The Trivia API (the-trivia-api.com)**  
- ~14,827 questions (site, 21 Dec 2026). Free under [CC BY-NC 4.0](https://the-trivia-api.com/pricing/). Commercial use requires a paid subscription. Public pricing page did not disclose plan amounts in the retrieved HTML.  
- **Decision:** do not build on this for a product we may commercialise, unless we later buy a commercial licence. BY-NC is a trap.

### Do not use as the brain

- Generic web search + LLM as the only verifier (hallucination + copyright + cost).
- Unlicensed quiz-scraper sites.
- Social networks as “sources.”

### Recommended hybrid

1. **Structured first:** Wikidata templates + dumps.  
2. **Document RAG second:** local Wikipedia/Europeana/Smithsonian corpora, retrieve top-k passages, generate only from those passages.  
3. **LLM wording third.**  
4. **Search-grounding last**, budget-capped.  
5. **Human reports** as the real quality loop.

Embeddings/pgvector: **not in MVP.** Lexical dedupe + tags get us through thousands of questions. Revisit when the catalogue crosses ~20k items or reports show paraphrase dupes.

---

## H. Age-adaptive gameplay (pillar 1 — mandatory)

Intergenerational play is a core requirement. Naive implementations still fail. Three traps:

1. **The same adult stem for the whole night** — a 10-year-old is not competing, they are spectating. Fewer buttons do not make “Edo period nigiri” a child question.
2. **Only easy child stems all night** — the grown-ups are bored; the child never hears the interesting fact.
3. **Two different stems in one round on a shared TV** — the child can read the adult question. Forbidden in the family default.

**Required design:** one TV stem per round, then **all three levers**: scoring, option mask, and a **topic pack mixed by band**. Optional clue tokens. Privacy-conscious profiles.

| Lever | What happens | When it works | When it fails |
|-------|--------------|---------------|---------------|
| **1. Scoring** | Same 10s clock. Child divisor 14s, adult 10s. If `seat.band` is more than one step above `question.band`, speed bonus is halved (adults still get 100 for being right on a child question; they do not farm it). | Mixed ages racing the same paper. | Paying 1st vs 2nd on 40ms of Wi-Fi. |
| **2. Options** | Child phone typically 3 letters, adult 4. Default is **3, not 2**: two is a coin flip. | The fact is already in a child’s knowledge, *or* the extra trap is noise on a harder stem. | Using 3 options as a substitute when the stem itself is adult knowledge *and* the pack has no child-oriented rounds. |
| **3. Question mix** | The Japan pack deals child-oriented stems (flag, sushi-as-country) *and* adult stems (Edo). Everyone plays every round. | The night has moments the child owns and moments the adult owns. | 8× the same difficulty. Unrelated trivia in the *same* round (two games on one TV). |

Founder request (scoring **and** presented options **and** child-oriented questions) is **accepted as the family default**. Clue tokens remain a manual extra on top.

Same-round different stems (old lever B: sushi country for the child, Edo for the adult, *simultaneously*) stay in `dealRound` → `Map<playerId, questionId>` for a later mode. They need the question on the phone. That is not v1 family_table.

The 6–8 / 9–12 / 13–17 / adult split remains too sharp as a *data collection* scheme. Keep it as *content tags* if authors want it. The seat control is coarser:

- Do not collect date of birth.
- Lobby: Fun / Curious / Know-it-all → `knowledge_tier` 2 / 3 / 5. Host may pin a seat to child / teen / adult / senior **band** without storing an age number.
- Host toggle **Kids at the table** → `safety=all-ages`, clue tokens on, pack mix ~3 child / 3 family / 2 adult in an 8-round Japan night.
- Content tags: `vocab` (simple/standard), `knowledge` (1–5), `band` (`child` \| `family` \| `adult`), `safety` (all-ages / teen / adult-humour off by default).

Simplifying language ≠ easier question. “Which Edo period development produced modern nigiri?” translated into short words is still an adult question. A child-oriented round must change the **knowledge required**, not just the words.

### Fairness toolkit (all kept; none is “the only trick”)

| Approach | Role in Mestre Bitaites |
|----------|-----------------|
| Unrelated facts per age, **same round** | **Rejected** — incomparable, and the TV would leak the adult paper |
| Same fact, easier wording only | Accessibility (`vocab=simple`), not the handicap |
| **Topic pack mixed by band** | **Mandatory** for `family_table` when `kids_at_the_table` |
| **Same stem, fewer options** | **Mandatory** child paper (default 3) |
| **Normalized 100 + kind speed curve** | **Mandatory** scoring; adults cannot farm child-tagged rounds |
| Same cluster, different stem, same round | Schema kept; later mode; not the family default |
| Clue tokens for younger seats | **Kept** — extra, visible, costs 10% |
| Specialist seats: each seat picks 1 special | **Kept** as Mesa pede lobby |
| Separate “table star” overlay | Optional cooperative flavour on family_table |
| Play-up bonus | Seat may opt into a harder *round* later; not v1 UI |

### Worked example (one Japan night, four TV rounds)

Everyone looks at the same screen. Phones are letters.

1. **Child band** — “A bandeira do Japão tem um círculo de que cor?” Vermelho / Azul / Verde / Amarelo. Child phone: three letters.
2. **Child band** — “Com que país se associa tradicionalmente o sushi?” Japão / China / Coreia do Sul / Tailândia.
3. **Family band** — “Qual é a capital do Japão?” Tóquio / Quioto / Osaka / Nagóia.
4. **Adult band** — “Que antigo nome de Tóquio está ligado ao nigiri moderno?” Edo / Meiji / Nara / Heian. Kids still play: three buttons, kind curve. Adults who smash rounds 1–2 get 100 + half speed bonus.

Family reveal after each round is the letter, lock order, and one-line explanation of *that* stem — not a second exam.

### Intergenerational duel

Format `intergenerational_duel`: two seats, possibly extreme tier gap (grandchild vs grandparent). Same TV stem, same three levers, score is first to N **normalized** rounds. Boast still works. Banter engine treats the pair as a rivalry from round 1.

Age information stays optional and session-scoped. Deleted with the room.

---

## I. Characters and visual identity (pillar 2 — mandatory)

Jackbox already owns “funny food with eyebrows.” Copying potatoes and bananas is how we become a clone. Characters are not avatars. They are a **comedy engine** plugged into the room’s event log.

**Art direction:** 2D, bold flat shapes, thick contours, limited palette, readable at 4 metres on a TV. Think *Overcooked* UI clarity + *Cuphead* posture, not 3D mascots. CSS/SVG + a handful of Lottie loops. No Unity.

**IP: “Unqualified Experts”** — household or local creatures who are *sure* they are professors.

Launch six, not twenty:

1. **Dona Certeza** — a teacup who lectures the table. Victory: pours a tiny trophy. Defeat: cracks and tapes herself back. Canonical rival: Dr. Quase (“peer review is a conspiracy”).
2. **Dr. Quase** — a mole with a lab coat and the wrong chart. Correct: the chart accidentally matches. Wrong: the chart catches fire.
3. **Capitão Eco** — a dramatic lighthouse. Boast animation: blinds the room. Canonical rival: Nuvem (he shouts; she hides).
4. **Nuvem** — an anxious weather cloud. Streak: starts throwing tiny lightning “I knew it.”
5. **Leme** — a sardine in a tiny captain’s hat (Portuguese without being a cliché tile). Last place: receives a ridiculous tin-can medal. Canonical rival: Capitão Eco (both want the helm).
6. **Pebble** — a gravel philosopher. Speaks in one-word verdicts: “Obvious.” “Tragic.” Rival: whoever is currently winning (“ambition is a pebble in the shoe”).

### Banter engine (architecture from day one)

```
GameEvent {
  type: locked | correct | wrong | boast_ok | boast_fail
        | streak | last_place | pot_won | chaos | rivalry_tick
        | family_reveal | final_win | final_lose
  actorSeat, targetSeat?, clusterId, roundId, payload
}

BanterCue {
  speakerCharacter, animation, lineKey, slots { nickname, topic, rival }
  priority  // TV plays at most 1–2 cues per beat
}
```

`BanterEngine.resolve(event, room) -> BanterCue[]` is the stable interface.

**v1 implementation:** a scripted table keyed by `(character, event, mood, rival?)` plus slot-filling. Lines are written in pt-PT (and English when that lang is on). Mood comes from streak, last place, and whether the speaker’s canonical rival just scored.

**Later implementation, no redesign:** the same function may call a server-side LLM to pick or lightly rewrite a line from the table. It must never invent facts about the question. It must pass the same child-safety filter. Live LLM on every lock is rejected (latency, cost, “your child just heard a weird sentence”).

Context-aware means the engine *knows the event*, not that a model free-styless the night. Examples:

- Dona Certeza correct after Dr. Quase wrong: “Vês? Método. O teu gráfico está ao contrário.”
- Nuvem failed Boast: she rains on herself; Capitão Eco: “Eu avisei a costa.”
- Leme last place: tin-can medal; Pebble: “Trágico.”
- Family reveal: host may play a “teacher” cue from the adult’s character explaining the cluster in one line, sourced from the stored explanation, not from a fresh generation.

### Rivalries

Two layers, one `rivalries` table:

| Kind | How it starts | What it does |
|------|---------------|--------------|
| Canonical | Character pair in data | Banter table uses `rival` key |
| Emergent | Same two seats, 3 decisive beats in a match (one beat the other on boast, streak, or last-round steal) | `nemesis` flag, special animations, scoreboard badge |

Reset emergent rivalries each room unless we later add opt-in “season” stats (that needs consent; not v1).

### Unlockables

Schema from day one: `cosmetics`, `inventory`, `unlock_rules`. v1 may ship a single pin unlocked at end of first match. Shop and pay-for-cosmetics later. **No pay-to-win.** Unlock with play, not with knowledge score, so children are not locked out.

Humour rules: we roast the *character*, never the player’s intelligence. No “you’re dumb” VO. Rival roast is character-to-character. Accessibility: reduced-motion (skip loops), colour-blind-safe answer colours (shape + letter, not colour alone), captions for any VO, mute-all, banter also printed as subtitles.

---

## J. Scoring and party mechanics

Founder decisions (rev 3): **10 seconds** on a shared TV clock; **who locks first matters**, Kahoot-style; younger profiles are **more generous** on the *same* clock.

Design goals: correct still beats a fast wrong; a child who reads slower is not automatically last; network jitter of 80ms does not decide the night; steamrolls interrupted.

### Clock

- Answer window: **10.0s** after a 2s read beat (question visible, buttons dead). One clock for the table.
- We do **not** give children extra wall-clock. That would desync the TV. Generosity is in options + the speed *curve* + which stems the pack dealt.
- Lock time = server receive time minus round start. Client timestamps ignored.

10s is aggressive for an 8-year-old reading a sentence on a TV and then finding a button. The 2s read beat is the mitigation. If playtests show kids still missing the window, raise the shared clock to 12s for `kids_at_the_table` — still one clock.

### Formula (family default = shared stem)

Wrong: 0. No negative points.

Correct: `score = 100 + speedBonus`, then Boast multiplier.

Kahoot pays a large fraction of the round for being first. We copy the *feeling*, not the millisecond. `speedBonus` uses a **profile divisor** so the same tap time is worth more for a child:

`speedBonus = round(100 * max(0, 1 - t / divisor))`

| Seat | divisor | At 3.0s | At 7.0s | At 10s |
|------|---------|---------|---------|--------|
| Adult | 10s | 70 | 30 | 0 |
| Teen | 12s | 75 | 42 | 17 |
| Child | 14s | 79 | 50 | 29 |

Rank among **correct** locks is displayed (1º, 2º…) but the points come from `t`, not from “-1st place = 500”. Two people locking 0.2s apart get almost the same bonus; a child locking at 7s still beats an adult locking at 7s.

**Anti-farm:** if the seat’s band is more than one step above the question’s band (adult on a `child` round), `speedBonus` is halved after the curve. Correct is still 100. Adults do not turn “what colour is the Japanese flag” into a Kahoot jackpot. Teen on a child round is only one step above — full curve.

Streak: +15% of (100+speed) at 3, +25% at 5, capped.

Boast: if correct, `×1.5` on that round. If wrong, 0 and 20% of 100 goes to the last-place pot.

Clue token: −10% if used.

Underdog: Mesa pede uses last place after the seeds to order remaining specials. `free_for_all` keeps last-place category pick on seed packs.

### Why not raw Kahoot milliseconds

School Wi-Fi and 4G in the same room. A child looking from TV to phone. If we pay 1st vs 2nd on 40ms, we are scoring radios, not knowledge. The curve above still rewards “answered early in the 10s” strongly — at t=1s an adult gets 190 total, at t=9s they get 110.

### Why not “harder question = more points” on this layout

There is only one stem on the TV. Difficulty of *this round’s paper* is the option mask, not a second question. Difficulty of *the night* is the mix of bands the dealer put in the pack. Adults do not earn a surplus for seeing four traps, and they do not earn a surplus for being older on a child-tagged stem.

### Chaos cards (Party Mode off by default)

Ship **four**, not twelve:

1. **Echo** — everyone who picked the majority answer gets a small bonus, even if wrong (herd comedy).
2. **Slow burn** — no speed bonus this round.
3. **Spotlight** — a random player’s character must answer on the TV (they still pick on the phone; others see the character sweat). Knowledge still theirs.
4. **Underdog mic** — last place’s correct answer this round is worth `×2` (no boast overlap).

Disable all with one lobby toggle: “Traditional trivia.”

---

## K. Database design

Core entities (rev 2 — pillars in the schema, not in a later migration that rewrites rooms):

- `packs(id, slug, title, lang, created_from_topic, status)`
- `fact_clusters(id, pack_id, canonical_fact, topic_key, status)`
- `questions(id, cluster_id, pack_id, lang, prompt, explanation, difficulty, vocab, safety, age_band, type, verification_status, license, model_id, play_count, report_count, retired_at, supersedes_id)`
- `answers(id, question_id, text, is_correct, position_seed)`
- `sources(id, question_id, url, license, span, retrieved_at)`
- `tags(id, kind, value)` / `question_tags`
- `characters(id, slug, canonical_rival_id)`
- `cosmetics(id, character_id, kind, unlock_rule)`
- `banter_lines(id, character_id, event_type, mood, rival_id, lang, line_key, animation)`
- `rooms(id, code, host_token, format, regime, mode_flags, langs, playlist jsonb, created_at, closed_at)`
- `players(id, room_id, token, nickname, character_id, knowledge_tier, vocab, age_band, special_topic_key, connected)`
- `rivalries(room_id, seat_a, seat_b, kind, beats, nemesis)`
- `rounds(id, room_id, cluster_id, started_at, ends_at, chaos_card, regime)`
- `round_seats(round_id, player_id, question_id, unique(round, player))`
- `submissions(round_id, player_id, answer_id, locked_at, boast, clue_used, unique(round, player))`
- `game_events(id, room_id, round_id, type, actor_id, target_id, payload, created_at)`
- `reports(question_id, room_id, reason, notes, created_at)`
- `review_queue(question_id, reason, status, reviewer, decided_at)`
- `topic_requests(id, room_id, raw_text, parsed jsonb, langs, audience, mix_policy, question_count)`
- `generation_jobs(id, topic_key, lang, knowledge_tier, status, fallback_cluster_id, coalesced_into)`
- `coverage_cache(topic_key, lang, knowledge_tier, playable_count, updated_at)`

Improvement loop: play_count + accuracy + reports → auto-retire if report_rate high; human confirm; difficulty recalibrated from real lock rates **per variant** (empirical difficulty beats author labels). If children crush a “tier 2” variant at 95%, it is retagged.

Version history: `questions` are immutable; edits insert a new row and `supersedes_id`. Live rooms keep the row they dealt.

Vector search: later. For MVP, `pg_trgm` on normalized prompt + exact tag match + `topic_key`. Revisit embeddings when the catalogue crosses ~20k items **or** when topic coverage checks fail on paraphrase (“cozinha japonesa” vs “comida do Japão”). The `coverage_cache` table is the seam.

Scale: “millions of questions” is a content problem. Postgres handles millions of rows easily. Do not design a data lake. Unlimited topics scale by **cache hits**, not by calling a model per round.

---

## L. MVP definition

Playable in a living room with 3–8 people of mixed ages, in pt-PT, in under 60 seconds, **without a model on the match clock**, on architecture that already has the three pillars.

**In (playable depth):**

- Browser host + phone PWA controller
- QR + room code
- Nickname + 6 characters
- Seat profile (Fun / Curious / Know-it-all + optional band)
- Formats: `free_for_all`, `family_table` (topic mix + option mask + family reveal + clue tokens)
- Mesa pede match (`N = 5×2 + 3×P`), 4-choice questions, Boast, last place orders specials
- Scorekeeper: normalized 100 + profile speed curve + anti-farm on child-tagged rounds
- Event log + BanterEngine with scripted lines (correct, wrong, boast_ok, boast_fail, last_place) and at least one canonical rivalry pair on TV
- Topic request box in the lobby: coverage check + fallback + row in `generation_jobs` (the worker may still be the offline operator script in v1)
- Server-authoritative score + live board
- Seed catalogue: ≥400 hand-reviewed questions, pt-PT, as ≥150 clusters tagged `child` / `family` / `adult`, mixed categories, all-ages
- Report-a-question button

**In (architecture only — empty or stubbed, no redesign later):**

- `intergenerational_duel` protocol and scoring
- `team` / Survival / Cooperative flags
- `banter_lines` table + `BanterEngine` interface
- `cosmetics` / `inventory`
- `topic_requests` parsed JSON + `coverage_cache`
- `game_events` persisted
- English lang code on questions (seed may be pt-PT only)

**Out of v1 playable depth (vision kept):**

- Native apps, accounts, payments
- Live topic generation on the game clock
- LLM-written banter
- Full team / survival / co-op UX
- Host migration, 20-player mode
- Voice lines, 3D, cosmetics shop
- Admin ML dashboard
- Embeddings cluster
- Double or Nothing / Time Freeze / … as a full power-card set

**Acceptance (adds pillar checks):**

- Mixed-age family finishes a match without a rules explanation longer than 30 seconds
- A `kids_at_the_table` Japan pack deals **child-oriented and adult-oriented stems** in the same match; one TV stem per round
- A child phone shows fewer options than the adult phone on the same stem
- Normalized scores: two correct answers are 100 before speed/boast; adults do not farm child-tagged speed bonuses
- A failed Boast plays a character reaction that makes the table laugh (qualitative playtest, not a unit test)
- Topic request for a missing mix enqueues a job and **still starts** on fallback within the 60s join
- Topic request for a cached mix deals without calling a model
- Disconnecting a phone and reopening the QR restores the seat, profile, and option mask
- Two simultaneous rooms on one server do not leak state, events, or jobs
- No API keys in client bundles
- Lighthouse accessibility on controller: tap targets ≥44px, letters on answers, banter subtitled

---

## M. Development roadmap

Effort is **person-days of focused build**, not calendar weeks. Pillars are in the protocol from Phase 1. Depth grows after.

| Phase | Objective | Days | Depends on | Exit |
|-------|-----------|------|------------|------|
| 0. Fun proof | Table playtest: one Japan topic, child-oriented **and** adult stems, 3 vs 4 buttons, family reveal out loud | 0.5 | Nothing | Mixed-age table asks for round 2 |
| 1. Vertical slice | One room, join, `dealRound` map (even if one cluster / two seats), lock, reveal, score, one `GameEvent` | 4–6 | Phase 0 yes | Demoable on homelab; payload already per-seat |
| 2. MVP match | 8 rounds, boast, board, reconnect, seat profiles, topic mix + option mask, seed clusters | 8–12 | Phase 1 | Family night with two age bands |
| 3. Comedy + party | BanterEngine table, canonical rivalry, 4 chaos cards, clue tokens, sound, family reveal UI | 8–12 | Phase 2 | People laugh when they are wrong |
| 4. Content ops | Admin review UI, reports, pack importer, Wikidata templates **as clusters + variants** | 6–10 | Phase 2 | Catalogue grows without engineers |
| 5. Topic command | Lobby topic box, coverage_cache, job table, fallback copy, operator worker | 4–6 | Phase 4 | Request never blocks join |
| 6. Grounded AI | RAG on dumps + auto-verify + same-fact critic + bilingual pt-PT/EN | 12–20 | Phase 5 | Missing topic fills overnight |
| 7. Duel + extras | `intergenerational_duel` UI, emergent nemesis, first cosmetic unlock | 5–8 | Phase 3 | Grandparent vs grandchild is a mode |
| 8. Public | Auth-less hardening, rate limits, EU host, legal pages, metrics | 8–12 | Phase 3 | Friends outside the house |
| 9. Monetise | Cosmetics, extra packs, no P2W | 8–15 | Phase 8 + demand | First euro |

Do not start 6 before 0–2 say the loop is fun. Do not “add clusters later” — Phase 1 already deals a map. Phase 5 before 6 is deliberate: the command and cache exist even while a human still runs the worker.

---

## N. Infrastructure and costs

### Options

**A — Fully managed (Fly.io / Neon / managed Redis)**  
- Pros: sleep less.  
- Cons: EUR egress, less control, overkill at 100 users.

**B — Self-hosted on existing Proxmox**  
- Pros: ~€0 extra, matches current HoarfenLabs gateway, GDPR in-house.  
- Cons: residential IP, uptime, hairpin NAT for guests, you become SRE.

**C — Hybrid (recommended)**  
- Build and family-test on Proxmox.  
- Public beta on a small EU VPS (Hetzner) or Fly `fra`.  
- AI keys only on the server.  
- Dumps and Postgres stay on hardware you control as long as bandwidth allows; move Postgres to the VPS when friends play from outside.

### Verified prices (2026-12-22)

| Item | Figure | Source |
|------|--------|--------|
| Fly.io `shared-cpu-1x` 1GB, always on, `iad` | $6.70 / 30-day month | [Fly pricing](https://docs.fly.io/about/pricing) |
| Same class in `fra` | $7.73 / month | same |
| Fly egress NA/EU | $0.02 / GB | same |
| Hetzner Cloud Regular Performance | from €5.49 / month excl. VAT | [hetzner.com/cloud](https://www.hetzner.com/cloud/) |
| Gemini 2.5 Flash-Lite paid | $0.10 / 1M input, $0.40 / 1M output | [Google AI pricing](https://ai.google.dev/gemini-api/docs/pricing) |
| Gemini 3.5 Flash-Lite paid | $0.30 / 1M input, $2.50 / 1M output | same page |
| Gemini 2.5 Flash | Deprecated; docs say it routes to 3.5 Flash-Lite | [model card](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash) |
| OpenTDB | Free, 1 req / 5s / IP | [opentdb api_config](https://opentdb.com/api_config.php) |
| NASA API default | 1,000 req / hour / key | [api.nasa.gov](https://api.nasa.gov/) |
| Open Library | 1 or 3 req / s | [openlibrary API](https://openlibrary.org/developers/api) |

Hetzner CX22 at €3.79 was announced in 2024; there was a [June 2026 price adjustment](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/). Do not budget CX22 at 2024 prices.

### Assumptions (not vendor quotes)

Token use per generated **variant**, 2–3 model passes (draft, critic, distractor audit), ~2k in + 1.5k out each:

- Flash-Lite: ~1000 variants × 3 × (2000×0.10 + 1500×0.40) / 1e6 ≈ **$2.4 / 1,000 variants** generation only.  
- A family cluster with 3 tiers is ~3 variants + a same-fact critic pass → **~$8–10 / 1,000 clusters** (hypothesis).  
- 3.5 Flash-Lite: roughly **8–10×** that → **~$20–25 / 1,000 variants**.  
- Grounding-with-search extra is **$35 / 1,000 grounded prompts** on Gemini 2.5 paid after free RPD — too expensive as default.  
- Banter v1 is a table in Postgres: **$0** per match. An optional later LLM garnish would be a few hundred tokens per *revealed* cue, not per lock.

Human review is the real cost: even 30 seconds/question is ~8 hours per 1,000. If the founder reviews, cash cost is ~€0 and the bottleneck is time.

### Monthly sketch (hybrid, public beta)

| Users (MAU, assumption: 1.5 matches / user / month, 6 players, 8 questions already cached) | Infra | AI | Notes |
|---|---|---|---|
| 100 | €0–8 (homelab or tiny VPS) | ~€0 | Cache hit |
| 1,000 | €6–15 VPS + backups | €0–5 | Spikes only on new topics |
| 10,000 | €30–80 (2 small VMs, managed backups, egress) | €10–40 | Still dominated by *new* topic jobs, not play |

Development cash cost aside from founder time: domain ~€15/year, optional TLS already on Caddy. No Unity seat, no Firebase Blaze surprise.

---

## O. Risks and mitigations

| Risk | Type | Mitigation |
|------|------|------------|
| Live AI questions are wrong on TV, in front of family | Gameplay + brand | Never live-generate; fallback packs; report button; retire fast |
| CC BY-SA / BY-NC contamination of “our” catalogue | Legal | Separate provenance; no OpenTDB/TriviaAPI in production packs; original stems |
| Wikimedia treats us as commercial scraper | Legal / ops | Dumps + Enterprise if volume grows; UA + low concurrency |
| Child data (GDPR, PT age of digital consent) | Legal | No accounts, no DoB, room TTL, host is not collecting emails from kids |
| 60s join fails on iOS Safari / PWA quirks | Tech | Playtest on a real iPhone on day 1, not only Chrome |
| School/guest Wi-Fi blocks WebSockets | Tech | Detect and show “open on mobile data”; Socket.IO only if needed |
| Scope buffet (7 modes) | Product | One loop until replay is proven |
| Jackbox clone perception | Product | Boast + Unqualified Experts IP; no food-with-eyebrows |
| Host disconnect ends the night | Tech | 60s pause + host token; no fake “migration” |
| Steamroll | Gameplay | Last place orders remaining specials + failed-boast pot |
| Founder-as-SRE | Financial | Hybrid: homelab until outsiders play |
| Trivia is a dead genre without a social hook | Product | Phase 0 playtest gate |
| Mixed-age match feels like two games at once | Gameplay | One TV stem per round; mix bands across the night, never two stems at once |
| Adults still win because they smash the child rounds on speed | Gameplay | Halve speed bonus when seat band ≫ question band |
| Banter LLM says something unsafe to a child | Safety | Scripted table in v1; later LLM is filtered, never on the question |
| Topic request over-promises instant 20 verified clusters | Product | Copy + fallback; jobs fill cache |
| Cluster variants drift off the same fact | Content | Same-fact critic; human review |
| Schema bolted on in phase 6 | Tech | ADR 001: map/events/jobs in phase 1 |

---

## P. Recommended next step

**Do not generate the app scaffold yet.** The architecture is now specified so Phase 1 will not paint us into a single-question-id corner.

1. Working title is **Mestre Bitaites**.
2. Run a 20-minute living-room playtest with **one topic (Japan) mixed by band**, Boast on honour, and a spoken family reveal. Include at least one child and one adult. If nobody asks for another round, the digital work will not save it.
3. Only then: Phase 1 vertical slice on the homelab — host page, controller page, one Node `ws` room, `dealRound` map, 20 seeded **clusters**, lock + boast + score + one character event.

That slice is the simplest prototype that proves the concept is fun *as software* **without throwing away the three pillars**.

---

## Q. Questions that actually change the architecture

**Decided (rev 3–5):**

- First audience: **household** (casa), not schools/events in v1.
- v1 hosting: **homelab only**.
- Seed language: **pt-PT only** (English later, never treat pt-BR as the same).
- Question text: **host screen only, no answers on the TV**. After 2s, options appear on each phone.
- Timer: **10s** + speed order, with a kinder curve for child/teen seats.
- Age fairness: **scoring + presented options + child-oriented questions in the topic mix**. Adult 4, teen 3–4, child 2 (3 on child-tagged stems). One shared TV stem per round. Seeds rotate; recent question ids are not re-dealt.
- New topics: **never generated on the match clock**. Mesa pede: each seat orders one special in the lobby; two seed topics of 5 questions play first; each special is 3 questions; jobs cook into the catalogue. If a special is cold at its slot, skip once then related fallback.
- Family reveal (this layout): after time-up, TV shows the correct letter, who was 1º/2º, and a one-line explanation. Not a second question.

**Still open:**

1. Confirm phones show **no words at all** (only A/B/C/D colours), vs short labels copied from the TV. Kahoot copies the labels onto the phone too — easier for kids who look down. I recommend **letters + colours matching the TV**, not a blank grid.
2. Chaos cards off by default?

---

## Creative challenge (brief §18)

1. **Different from Kahoot / Trivial Pursuit:** private answers, Boast, character-absorbed failure, underdog category control. Not a board, not a classroom buzzer.
2. **Replay:** short matches, new chaos cards, character reactions, player-chosen topics that actually return next time, not a 400-question treadmill.
3. **Fun when wrong:** failed Boast is the best TV moment; characters eat the shame; pot funds the loser.
4. **AI that boxed trivia cannot:** long-tail packs overnight, not a chatbot quizmaster mid-round.
5. **Viral:** screenshot of Dona Certeza exploding after a failed Boast; not a leaderboard graphic.
6. **Kids vs adults:** scoring + fewer options + child-oriented stems in the same topic pack. Never a hidden unrelated exam in the same round, never an all-adult night when kids are at the table.
7. **Biggest tech risks:** realtime on bad Wi-Fi; iOS PWA; grounded generation quality; same-fact drift across variants.
8. **Biggest product risks:** clone-of-Jackbox; AI brand over-promise (“any topic in 5 seconds, verified”); two games at once on one TV.
9. **Deliberately skip in first playable depth:** native apps, 20 players, host migration, vector DB, seven modes at full UX, live LLM on the clock or on every banter line, Unity, accounts, payments.
10. **Simplest prototype:** one Japan pack, four TV stems (child / child / family / adult), phones as coloured letters (3 vs 4), Boast shouted out loud, reveal the letter. If that is fun, we build it.
