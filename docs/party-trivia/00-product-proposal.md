# Party Trivia Product & Technical Proposal

**Working title:** Bravata  
**Status:** Proposal — no implementation yet  
**Date:** 2026-12-22 (rev 2)  
**Language of this document:** English (product conversation with the founder is pt-PT)

Rev 2 folds three **mandatory product pillars** into the architecture from day one. They may ship progressively; they must not require a redesign. Previous requirements are kept, not replaced. See [ADR 001](adr/001-three-pillars.md).

This remains a product bet, not a feature catalogue. The original brief asked for Kahoot + Trivial Pursuit + Jackbox + Mario Party + AI trivia. Building all of that *depth* at once would still produce an unfocused, expensive, and unfun first night. Building all of that *shape* into the schema and protocol now is what “architecture from the beginning” means.

**Recommended identity:** a living-room party game about *confidence* and *family rivalry*, not encyclopedic knowledge. Players answer privately at a difficulty that fits their seat, then choose whether to boast. Comedy lives in overconfidence and in characters who cannot stand each other. Knowledge still wins; swagger only multiplies it. Any topic the table asks for becomes a cached, verified pack — never a live hallucination on the TV.

---

## A. Product vision

Bravata is a 2–8 player living-room trivia party game that a child, a teenager, an adult, and a grandparent can play in the same match without anyone sitting through an exam written for somebody else.

One shared screen (TV / laptop / tablet browser) is the **stage**. Each player’s phone is a **private paper**. No accounts for casual play. A new group starts in about 60 seconds.

### Three mandatory pillars

These are not modes and not extras. They are the product.

1. **Intergenerational challenges** — per-seat difficulty in the same round, scoring that does not automatically reward being older, family tables and intergenerational duels.
2. **Characters with personality and rivalries** — a comedy engine driven by gameplay events, not decorative avatars.
3. **AI-powered unlimited topics** — “20 questions on Japanese cuisine, 1980s movies, and Portuguese history for ages 10–50” is a first-class command. Cache hits are instant. Misses start the party on a fallback pack and fill the catalogue in the background.

The unique selling proposition is the *combination*: a room that laughs, a last-place player who can still steal the last round, a 10-year-old who can beat a 50-year-old on a fair scale, and a topic box that no boxed trivia set would print.

AI remains a *content factory* for pillar 3, not a chatbot quizmaster mid-round. Characters remain scripted-first comedy for pillar 2, with a stable interface for later LLM garnish. Intergenerational play is a **dealer + scoring regime** for pillar 1, not a hidden easier exam.

What we sell emotionally:

- The shared-screen spectacle of Jackbox (characters, rivalries, reveal)
- The knowledge spark of trivia, **pitched per seat**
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

What v1 **does** sell: one loop (Lock, Boast, Reveal) that already runs on per-seat variants, event-driven character comedy, and a topic-request command.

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

**Recommendation:** ship internally as **Bravata**. Run a basic trademark search in PT/EU/US before public launch. Do not print merch or file app-store names until that search is done.

---

## C. Gameplay

### The problem with the brief’s mode list (still true)

Classic, Category Challenge, Team, Family, Party, Survival, Cooperative is seven *depths*. Jackbox ships *one joke per box*. Kahoot is *one loop*. Mario Party is a board wrapping mini-games we cannot afford.

**v1 still ships one loop.** Party events remain a toggle. The change in rev 2: that loop **already** deals per-seat variants, fires character events, and accepts a topic request. Family is not “clue tokens pretending to be fairness.” Clue tokens stay as an extra. Per-seat difficulty is the fairness model.

### Main loop — “Lock, Boast, Reveal” (pillar-aware)

1. Round deals a **fact cluster** (one topic beat). Each phone shows the variant for that seat’s profile: four shuffled answers. Timer 12–18s.
2. **Host screen, mixed profiles:** topic art, timer, characters sweating, rivalry badges — *not* the exact stem (so the adult does not read the child’s paper). **Host screen, shared band:** classic TV question, as in rev 1.
3. Players lock privately. Changing answers before lock is allowed; after lock it is not.
4. **Boast window (3s):** any player who locked may tap Boast. A boast multiplies the round if correct and donates a consolation pot if wrong.
5. Shared screen **family reveal:** correct/wrong per character, one or two banter cues, then the cluster’s facts shown together (“the child’s question was X; the adult’s was Y; both are sushi”). This is the intergenerational *teaching* moment, not a hidden exam.
6. Scoring uses the regime for this round (shared vs intergenerational — see J).
7. Every 4th round, if Party Mode is on, a Chaos card fires (see J).
8. After N rounds (default 8), final showdown: last-place player chooses the last category. Winner is highest **normalized** score.

Wrong answers are never mocked by other players’ UI. Characters take the fall. Rival characters may roast *each other*.

### Seat profiles (pillar 1)

Collected in the lobby, optional, privacy-conscious:

- `knowledge_tier` 1–5 (mapped from a three-step control: Fun / Curious / Know-it-all, plus an optional host override).
- `vocab`: simple | standard.
- `age_band` optional (`child` | `teen` | `adult` | `senior`) — **never date of birth**. Session-scoped. Deleted with the room.
- Host flag `kids_at_the_table` forces safety=`all-ages` and enables clue tokens.

The dealer picks, for each seat, a variant in the cluster with `knowledge` nearest to that seat’s tier and `vocab` / `safety` compatible. If a cluster is missing a band, it is not dealt in intergenerational matches until the topic job fills the gap (fallback cluster is used instead).

### Match formats (enum from day one)

| Format | v1 depth | Later depth |
|--------|----------|-------------|
| `free_for_all` | Yes | — |
| `family_table` | Yes (per-seat variants + clues + family reveal) | Specialist category seats |
| `intergenerational_duel` | Protocol + 1v1 scoring | Best-of series, handicap display |
| `team` | Schema only | Full team UX |
| Survival | Schema flag only | Maybe never — still feels mean |
| Cooperative | Schema flag only | Shared objective campaign |

Category draft in lobby (each player picks 1) remains. Topic request box is first-class (pillar 3).

### Original mechanics (keep, do not replace)

1. **Boast** — the signature. Knowledge × confidence.
2. **Underdog pick** — last place always chooses the next category. Prevents steamrolls without random luck.
3. **Clue tokens** — still two per younger seat in family_table; still visible; still cost 10% of that round’s potential. Complementary to variants, not a substitute.
4. Later, not v1 UI: **Steal the Boast** (one player may spend a token to copy another’s boast if they share the *answer value* — in mixed variants, steal is only legal when both seats were dealt the same variant).

Do not add Double or Nothing, Time Freeze, Second Chance, Points Heist, *and* Mystery Round in the same build. That is a rules manual, not a party. Those remain *vision* power cards for a later expansion pack; the event bus can already name them.

---

## D. Unique features

Differentiators that survive contact with Kahoot / Trivial Pursuit / Jackbox:

1. Private answers + public spectacle (Kahoot’s public leaderboard-as-shame is wrong for families).
2. Boast as a skill-adjacent risk, not a power-up shop.
3. Characters that fail *for* the player **and pick fights with each other**, so incorrect answers are entertainment.
4. Mixed-age fairness as **the same fact cluster, different knowledge depth**, scored on a normalized scale — plus clue tokens. Not a secret easier exam, not “everyone reads the same adult stem.”
5. On-demand topics as a *promise of coverage*, fulfilled from cache or asynchronously from a verified pipeline — not live hallucination.
6. Family reveal: the TV teaches the table what the other generations were asked. That moment does not exist in Kahoot or Trivial Pursuit.

AI’s real unique capability, used correctly: **long-tail topic packs with difficulty variants** (“Japanese cuisine + 1980s movies + Portuguese history, ages 10–50”) that no boxed trivia set would print, generated as clusters, verified, cached, and reused.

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
- Reconnect: `playerToken` in `sessionStorage`; rejoin same seat within 10 minutes (profile and assigned variant included).
- Host recovery: host has `hostToken`. If host disconnects, room pauses 60s. If host returns, resume. **No host migration in v1.** Living-room games have one TV. Migration is a classroom feature.
- 20+ players: different UX (no character spotlight, no boast animation per player). Do not contaminate the 8-player client with stadium layout. A second “crowd” presentation can be added later on the same protocol.

Room codes: 4 chars from a 20-character alphabet (no 0/O, 1/I/L) → 160k codes. Enough if codes recycle after room TTL (2–4 hours) and we reject colliding live rooms. QR encodes `https://<host>/p?r=CODE`.

### Three engines on the same Node process (no microservices)

```
RoomServer
  ├── Dealer      (pillar 1: cluster → per-seat variants)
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
  mixPolicy: "per_seat"      // family_table / duel; "shared" for classic
```

Coverage checker: for each topic × required tier × lang, count playable variants. If the table can be dealt **now**, play. If gaps exist, deal the best mix from cache + fallback clusters **and** enqueue jobs only for the missing (topic, lang, tier) tuples. Coalesce identical jobs. The 1,000th Japanese-cuisine night hits cache and costs ~€0.

### Pipeline (unchanged invariant, cluster-aware)

```
TopicRequest
        |
Parse topics / langs / audience / count
        |
Coverage report per (topic, lang, knowledge_tier)
        |
Enough verified *clusters* with required variants?
        |
YES -> Deal Map<playerId, questionId>, start
        |
NO  -> Start with nearest fallback clusters (never block the 60s join)
        |      AND enqueue gap jobs (one per missing tuple, coalesced)
        |
Research job (async, seconds to minutes, never on the game clock)
        |
Retrieve facts from trusted sources
        |
Build a fact_cluster
        |
Generate *variants* of that cluster (child / teen / adult / …)
        |   each: stem, 4 answers, explanation, difficulty, vocab, safety
        |
Validate each variant: answer in source, distractors not accidentally true,
          no unsafe content, language quality, duplicate check,
          variants must be the same underlying fact (critic check)
        |
Store as unverified | auto_verified with provenance
        |
Human review queue for low confidence / reports
        |
Next session on that topic uses the new clusters
```

**Invariant:** the model may *word* a question. It may not *invent a fact*. Every stored question points at a source span. **New invariant:** variants of one cluster are the same fact at different knowledge depth, not unrelated easy/hard trivia. A child “what country is sushi from?” and an adult “Edo nigiri period” must share `fact_cluster_id` and pass a “same-fact” critic.

Generating 20 verified *clusters* × 3 tiers is 60 stems. That will not finish before round 1. Product copy must never promise “your custom pack will be ready in 5 seconds.” It promises “we will play now, and this table’s request makes next time richer.”

### Verification rules (non-negotiable)

A variant may be auto-promoted to `playable` only if all of:

1. The correct answer string (or a normalized alias) appears in the retrieved source snippet, **or** the fact is a Wikidata statement with a referenced rank.
2. Each distractor fails a “is this also true?” check against the same snippet / structured fact (LLM plus deterministic rules: years, numbers, named entities).
3. The question is unambiguous under a second-pass critic model that only sees the source, not the generated answer key.
4. Safety classifier + blocklist for adult, medical-advice, self-harm, hate, and graphic content. Age 10 in the audience forces `safety=all-ages` on the whole job.
5. Duplicate: normalized lexical match first; semantic near-duplicate later (see K).
6. License of the source allows our intended use; attribution stored.
7. **Same-fact check** across variants of the cluster.

If any check fails → `needs_review`, not playable in ranked/public rooms. Private family rooms may optionally allow `auto_verified` with a tiny “beta question” mark.

### Generation shape

Cluster row: `id`, `topic_tags[]`, `canonical_fact` (one sentence, internal), `langs_needed`.

Variant / question row:

- `cluster_id`, `prompt`, `correct`, `distractors[3]`, `explanation`, `difficulty` (1–5 knowledge, not vocabulary), `vocab`, `age_band`, `lang`, `tags[]`, `source_urls[]`, `source_spans[]`, `license`, `confidence`, `verification_status`, `model_id`, `created_at`, `play_count`, `report_count`

Template questions (Wikidata): “What is the capital of {country}?” with official-capital statement. These are cheaper and more reliable than free-form LLM trivia. Use templates for geography/science backbone **and** as the easy variant of a cluster; LLM writes the harder sibling from the same statement + a retrieved paragraph.

pt-PT and English are first-class generation targets. pt-BR is a future lang code, never an alias of pt-PT.

### Cost control

- Never call an LLM from a player device.
- Cap: one research job per missing `(topic, lang, tier)` tuple; coalesce duplicates across rooms.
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

Intergenerational play is a core requirement. Naive implementations still fail. Two traps:

1. **The same adult stem for everyone** — a 10-year-old is not competing, they are spectating.
2. **Unrelated easy/hard questions in one round** — the child notices the fake test; scores mean nothing; the TV cannot reveal a shared story.

**Required design:** same **fact cluster**, then one or both of these levers, **normalized scoring**, optional **clue tokens**, privacy-conscious profiles.

Two levers, not one. The dealer picks per cluster:

| Lever | What the child sees | When it works | When it fails |
|-------|---------------------|---------------|---------------|
| **A. Same stem, fewer options** | The same sentence as the adult, with 3 answers (one trap removed). 2 answers only for the youngest seats. | The fact is already in a child’s knowledge (“capital of Portugal”, “sushi → Japan”). The TV can show the question. | The stem itself is adult knowledge (“Edo period nigiri”). Two options still require knowing Edo. Guessing luck: 2 options ≈ a coin flip. |
| **B. Same fact, different stem** | An easier *question* about the same fact. | The adult fact is real expertise. | If the two stems are unrelated trivia, the table is playing two games. Forbidden. |

Founder suggestion (fewer options) is **accepted as lever A**, not as the only tool. Default child paper is **3 options**, not 2: 2 is a coin flip and makes a guessing child beat a thinking adult too often. Clue tokens remain a manual extra on top of A.

The 6–8 / 9–12 / 13–17 / adult split remains too sharp as a *data collection* scheme. Keep it as *content tags* if authors want it. The seat control is coarser:

- Do not collect date of birth.
- Lobby: Fun / Curious / Know-it-all → `knowledge_tier` 2 / 3 / 5. Host may pin a seat to child / teen / adult / senior **band** without storing an age number.
- Host toggle **Kids at the table** → `safety=all-ages`, clue tokens on.
- Content tags: `vocab` (simple/standard), `knowledge` (1–5), `safety` (all-ages / teen / adult-humour off by default).

Simplifying language ≠ easier question. “Which Edo period development produced modern nigiri?” translated into short words is still an adult question. The child variant must change the **knowledge required**, not just the words.

### Fairness toolkit (all kept; none is “the only trick”)

| Approach | Role in Bravata |
|----------|-----------------|
| Unrelated facts per age, same round | **Rejected** — incomparable, feels like cheating |
| Same fact, easier wording only | Accessibility (`vocab=simple`), not the handicap |
| **Same cluster, different knowledge depth** | **Mandatory dealer path** for family_table and duel |
| **Normalized 100 for correct-at-assigned-tier** | **Mandatory scoring regime** for those formats |
| Clue tokens for younger seats | **Kept** — extra, visible, costs 10% |
| Specialist seats: child picks 2 categories | **Kept** as lobby draft |
| Separate “table star” overlay | Optional cooperative flavour on family_table |
| Play-up bonus | Seat may opt into a harder variant; correct = published extra |

### Worked example (Japanese cuisine cluster)

- Child (tier 2): “Com que país se associa tradicionalmente o sushi?”
- Teen (tier 3): “Que ingrediente se usa para temperar o arroz de sushi?”
- Adult (tier 5): “Que período histórico está ligado ao nigiri moderno em Edo?”
- After lock, TV shows all three stems and one explanation. The child did not get a fake test; they got the on-ramp to the adult fact. The adult did not get free points for being older.

### Intergenerational duel

Format `intergenerational_duel`: two seats, possibly extreme tier gap (grandchild vs grandparent). Same cluster dealer. Score is first to N **normalized** rounds, not raw difficulty points. Boast still works. Banter engine treats the pair as a rivalry from round 1.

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

Design goals: correct > fast; comebacks possible; kids not auto-losers; steamrolls interrupted; **a correct answer at your assigned tier is comparable to anyone else’s correct answer at theirs.**

Two regimes, one `Scorekeeper`. The round record stores `regime` so we never mix them by accident.

### Regime A — shared question (classic / same-band)

Let `D` = difficulty 1–5.  
Let `base = 100 + 20*(D-1)` → 100, 120, 140, 160, 180.

This is the original formula. Adults in a adults-only night still get more for harder shared stems.

### Regime B — intergenerational (family_table / duel) — mandatory for pillar 1

Assigned variant difficulty does **not** inflate the base. If it did, grandparents would win by existing.

- Correct at assigned tier: `base = 100`
- Correct at assigned+1 (play-up): `base = 120`
- Correct at assigned+2 or more: `base = 140`
- Wrong: `0`

The TV may still *display* the variant’s D as flavour (“pergunta de nível 5”) without paying it out as raw points.

### Speed, streak, Boast (both regimes)

Speed uses **server buckets**, not raw ms:

- Locked in first third of the timer: `speed = 0.25 * base`
- Second third: `speed = 0.10 * base`
- Last third: `0`

Streak: +15% of base at 3, +25% at 5. Resets on wrong. Caps so a god-streak cannot exceed ~1.5× a careful player over 8 rounds.

Boast: if correct, `×1.5` on (base+speed). If wrong, score 0 this round **and** 20% of that round’s base is moved into a **table pot** awarded to whoever is in last place at round end (if last place was the boaster, pot goes to second-last). This makes failed swagger entertaining and funds comebacks.

Clue token: −10% of that round’s potential if used.

Wrong without boast: 0. No negative points. Negative scores feel like school.

Underdog: last place after odd-numbered rounds picks the next category (no extra points). This is the anti-dominate valve, not a luck star.

### Why not the brief’s example (100 + 30 speed + 50 streak)

Flat bonuses make speed as valuable as being right on hard questions, and make streaks snowball. Multipliers on a modest base keep knowledge primary.

### Why not “harder question = more points” in a mixed-age match

That is the original trap. Balancing *by* difficulty here means **normalising**, not paying adults a surplus. Regime A still exists for same-band nights so difficulty remains meaningful when everyone sat the same paper.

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
- `rooms(id, code, host_token, format, regime, mode_flags, langs, created_at, closed_at)`
- `players(id, room_id, token, nickname, character_id, knowledge_tier, vocab, age_band, connected)`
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
- Formats: `free_for_all`, `family_table` (per-seat variants + family reveal + clue tokens)
- 8-round match, 4-choice questions, Boast, underdog category pick
- Scorekeeper regimes A and B
- Event log + BanterEngine with scripted lines (correct, wrong, boast_ok, boast_fail, last_place) and at least one canonical rivalry pair on TV
- Topic request box in the lobby: coverage check + fallback + row in `generation_jobs` (the worker may still be the offline operator script in v1)
- Server-authoritative score + live board
- Seed catalogue: ≥400 hand-reviewed **variants**, pt-PT, as ≥150 clusters with **at least two difficulties** each, mixed categories, all-ages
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
- A child seat and an adult seat in `family_table` receive **different variants of the same cluster**; family reveal shows both
- Normalized scores: two correct answers at assigned tiers are equal before speed/boast
- A failed Boast plays a character reaction that makes the table laugh (qualitative playtest, not a unit test)
- Topic request for a missing mix enqueues a job and **still starts** on fallback within the 60s join
- Topic request for a cached mix deals without calling a model
- Disconnecting a phone and reopening the QR restores the seat, profile, and current variant
- Two simultaneous rooms on one server do not leak state, events, or jobs
- No API keys in client bundles
- Lighthouse accessibility on controller: tap targets ≥44px, letters on answers, banter subtitled

---

## M. Development roadmap

Effort is **person-days of focused build**, not calendar weeks. Pillars are in the protocol from Phase 1. Depth grows after.

| Phase | Objective | Days | Depends on | Exit |
|-------|-----------|------|------------|------|
| 0. Fun proof | Table playtest: Boast **and** two difficulties of the same fact, family reveal out loud | 0.5 | Nothing | Mixed-age table asks for round 2 |
| 1. Vertical slice | One room, join, `dealRound` map (even if one cluster / two seats), lock, reveal, score, one `GameEvent` | 4–6 | Phase 0 yes | Demoable on homelab; payload already per-seat |
| 2. MVP match | 8 rounds, boast, board, reconnect, seat profiles, regime A+B, seed clusters | 8–12 | Phase 1 | Family night with two age bands |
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
| Steamroll | Gameplay | Underdog category + failed-boast pot |
| Founder-as-SRE | Financial | Hybrid: homelab until outsiders play |
| Trivia is a dead genre without a social hook | Product | Phase 0 playtest gate |
| Mixed-age match feels like two games at once | Gameplay | Same cluster + family reveal; never unrelated stems |
| Adults still win because “harder = more points” | Gameplay | Regime B normalised 100 |
| Banter LLM says something unsafe to a child | Safety | Scripted table in v1; later LLM is filtered, never on the question |
| Topic request over-promises instant 20 verified clusters | Product | Copy + fallback; jobs fill cache |
| Cluster variants drift off the same fact | Content | Same-fact critic; human review |
| Schema bolted on in phase 6 | Tech | ADR 001: map/events/jobs in phase 1 |

---

## P. Recommended next step

**Do not generate the app scaffold yet.** The architecture is now specified so Phase 1 will not paint us into a single-question-id corner.

1. Agree working title (Bravata vs alternative).
2. Run a 20-minute living-room playtest with **8 fact clusters × two difficulties**, Boast on honour, and a spoken family reveal. Include at least one child and one adult. If nobody asks for another round, the digital work will not save it.
3. Only then: Phase 1 vertical slice on the homelab — host page, controller page, one Node `ws` room, `dealRound` map, 20 seeded **clusters**, lock + boast + score + one character event.

That slice is the simplest prototype that proves the concept is fun *as software* **without throwing away the three pillars**.

---

## Q. Questions that actually change the architecture

Pillars 1–3 are decided. These still alter code:

1. Is the first audience **your household + friends** or **schools/events**? (8 vs 20, accounts, tone.)
2. Must v1 be public on the internet, or homelab-only?
3. Is **pt-PT first** with English later, or dual from day one on the seed? (Dual doubles cluster authoring.)
4. Confirm: no native apps in v1?
5. Confirm: Party chaos off-by-default?
6. For mixed-age nights, confirm the **family reveal** (TV shows every generation’s stem after lock). The alternative — never showing the adult stem to the child — is more “fair exam” and less “family game.” I recommend the reveal.

---

## Creative challenge (brief §18)

1. **Different from Kahoot / Trivial Pursuit:** private answers, Boast, character-absorbed failure, underdog category control. Not a board, not a classroom buzzer.
2. **Replay:** short matches, new chaos cards, character reactions, player-chosen topics that actually return next time, not a 400-question treadmill.
3. **Fun when wrong:** failed Boast is the best TV moment; characters eat the shame; pot funds the loser.
4. **AI that boxed trivia cannot:** long-tail packs overnight, not a chatbot quizmaster mid-round.
5. **Viral:** screenshot of Dona Certeza exploding after a failed Boast; not a leaderboard graphic.
6. **Kids vs adults:** same *cluster*, different knowledge depth, normalized points, clue tokens, specialist categories, family reveal — never a hidden unrelated exam, never the same adult stem for everyone.
7. **Biggest tech risks:** realtime on bad Wi-Fi; iOS PWA; grounded generation quality; same-fact drift across variants.
8. **Biggest product risks:** clone-of-Jackbox; AI brand over-promise (“any topic in 5 seconds, verified”); two games at once on one TV.
9. **Deliberately skip in first playable depth:** native apps, 20 players, host migration, vector DB, seven modes at full UX, live LLM on the clock or on every banter line, Unity, accounts, payments.
10. **Simplest prototype:** eight **clusters** × two difficulties, one laptop, phones on a static page with four buttons, Boast shouted out loud, reveal both stems. If that is fun, we build it.
