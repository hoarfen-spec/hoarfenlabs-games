# Party Trivia Product & Technical Proposal

**Working title:** Bravata  
**Status:** Proposal — no implementation yet  
**Date:** 2026-12-22  
**Language of this document:** English (product conversation with the founder is pt-PT)

This is the first deliverable. It is a product bet, not a feature catalogue. The original brief asked for Kahoot + Trivial Pursuit + Jackbox + Mario Party + AI trivia. Building all of that at once would produce an unfocused, expensive, and unfun product.

**Recommended identity:** a living-room party game about *confidence*, not encyclopedic knowledge. Players answer privately, then choose whether to boast. Comedy lives in overconfidence. Knowledge still wins; swagger only multiplies it.

---

## A. Product vision

Bravata is a 2–8 player living-room trivia party game.

One shared screen (TV / laptop / tablet browser) is the stage. Each player’s phone is a private controller. No accounts for casual play. A new group starts in about 60 seconds.

The unique selling proposition is not “AI questions.” Families do not open a party game because a model wrote the content. They open it because the room laughs, the last-place player can still steal the last round, and losing is funny rather than humiliating.

AI is a *content factory*, not the product.

What we sell emotionally:

- The shared-screen spectacle of Jackbox
- The knowledge spark of trivia
- The comeback chaos of Mario Party, as an *optional* layer
- A character IP that is ours, not a vegetable gag stolen from Quiplash

What we do **not** sell in v1:

- A classroom LMS
- A Wikipedia chatbot
- Seven game modes
- Native app store presence
- 20-player stadium trivia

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

### The problem with the brief’s mode list

Classic, Category Challenge, Team, Family, Party, Survival, Cooperative is seven products. Jackbox ships *one joke per box*. Kahoot is *one loop*. Mario Party is a board wrapping mini-games we cannot afford.

**v1 ships one loop.** Party events are a toggle. Family fairness is a scoring/clue layer on the same loop. Everything else waits until people replay the core.

### Main loop — “Lock, Boast, Reveal”

1. Host screen shows category + question. Phones show four shuffled answers. Timer 12–18s.
2. Players lock an answer privately. Changing answers before lock is allowed; after lock it is not.
3. **Boast window (3s):** any player who locked may tap Boast. A boast multiplies the round if correct and donates a consolation pot if wrong.
4. Shared screen reveals, plays character reactions, scores.
5. Every 4th round, if Party Mode is on, a Chaos card fires (see J).
6. After N rounds (default 8), final showdown: last-place player chooses the last category. Winner is highest score, not highest knowledge.

Wrong answers are never mocked by other players’ UI. Characters take the fall.

### Modes (honest cut)

| Mode | v1 | Later | Why |
|------|----|-------|-----|
| Classic + Boast | Yes | — | The game |
| Party (chaos cards) | Optional toggle | Expand card pool | Spectacle |
| Family clues | Optional toggle | — | Mixed-age tables |
| Team | No | Phase 3 | Doubles UX surface |
| Survival | No | Maybe never | Feels mean in a living room |
| Full co-op campaign | No | Phase 4 | Different genre |
| Category draft | Lightweight: each player picks 1 category at lobby | Deeper draft later | Enough agency |

### Original mechanics (keep two, not ten)

1. **Boast** — the signature. Knowledge × confidence.
2. **Underdog pick** — last place always chooses the next category. Prevents steamrolls without random luck.
3. Later, not v1: **Steal the Boast** (one player may spend a token to copy another’s boast if they share the answer).

Do not add Double or Nothing, Time Freeze, Second Chance, Points Heist, *and* Mystery Round in the same build. That is a rules manual, not a party.

---

## D. Unique features

Differentiators that survive contact with Kahoot / Trivial Pursuit / Jackbox:

1. Private answers + public spectacle (Kahoot’s public leaderboard-as-shame is wrong for families).
2. Boast as a skill-adjacent risk, not a power-up shop.
3. Characters that fail *for* the player, so incorrect answers are entertainment.
4. Mixed-age fairness without giving children a secret easier test.
5. On-demand topics as a *promise of coverage*, fulfilled asynchronously from a verified pipeline — not live hallucination.

AI’s real unique capability, used correctly: **long-tail topic packs** (“Japanese and Korean traditional dishes”) that no boxed trivia set would print, generated overnight, verified, cached, and reused.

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

- Server owns: clock, question id, shuffle seed, locks, scores, chaos rolls.
- Client sends: join, nickname, character, lock(answerId), boast, ping.
- Duplicate submissions: first valid lock wins; later locks for that round return `already_locked`.
- Latency fairness: scoring uses **server receive time**, not client timestamp. Speed bonus uses coarse buckets (see J), not milliseconds, so 80ms of jitter does not decide the night.
- Reconnect: `playerToken` in `sessionStorage`; rejoin same seat within 10 minutes.
- Host recovery: host has `hostToken`. If host disconnects, room pauses 60s. If host returns, resume. **No host migration in v1.** Living-room games have one TV. Migration is a classroom feature.
- 20+ players: different UX (no character spotlight, no boast animation per player). Do not contaminate the 8-player client with stadium layout. A second “crowd” presentation can be added later on the same protocol.

Room codes: 4 chars from a 20-character alphabet (no 0/O, 1/I/L) → 160k codes. Enough if codes recycle after room TTL (2–4 hours) and we reject colliding live rooms. QR encodes `https://<host>/p?r=CODE`.

---

## F. AI question engine

### The brief’s pipeline is almost right, but live generation during a match is the wrong product.

Generating 15–20 verified questions takes longer than a party will wait, costs money, and still hallucinates. The correct product behaviour:

```
Player requests topic
        |
Lookup packs + questions (filters: lang, age band, verified)
        |
Enough verified questions? --yes--> Deal a set, play immediately
        |
        no
        |
Start match with nearest fallback pack (never block the party)
AND enqueue research job
        |
Research job (async, seconds to minutes, never on the game clock)
        |
Retrieve facts from trusted sources
        |
Generate candidates from retrieved facts only (grounded)
        |
Validate: answer in source, distractors not accidentally true,
          no unsafe content, language quality, duplicate check
        |
Store as `unverified` or `auto_verified` with provenance
        |
Human review queue for low confidence / reports
        |
Next session on that topic uses the new pack
```

**Invariant:** the model may *word* a question. It may not *invent a fact*. Every stored question points at a source span.

### Verification rules (non-negotiable)

A question may be auto-promoted to `playable` only if all of:

1. The correct answer string (or a normalized alias) appears in the retrieved source snippet, **or** the fact is a Wikidata statement with a referenced rank.
2. Each distractor fails a “is this also true?” check against the same snippet / structured fact (LLM plus deterministic rules: years, numbers, named entities).
3. The question is unambiguous under a second-pass critic model that only sees the source, not the generated answer key.
4. Safety classifier + blocklist for adult, medical-advice, self-harm, hate, and graphic content.
5. Duplicate: normalized lexical match first; semantic near-duplicate later (see K).
6. License of the source allows our intended use; attribution stored.

If any check fails → `needs_review`, not playable in ranked/public rooms. Private family rooms may optionally allow `auto_verified` with a tiny “beta question” mark.

### Generation shape

Each row:

- `prompt`, `correct`, `distractors[3]`, `explanation`, `difficulty` (1–5 knowledge, not vocabulary), `age_band`, `lang`, `tags[]`, `source_urls[]`, `source_spans[]`, `license`, `confidence`, `verification_status`, `model_id`, `created_at`, `play_count`, `report_count`

Template questions (Wikidata): “What is the capital of {country}?” with official-capital statement. These are cheaper and more reliable than free-form LLM trivia. Use templates for geography/science backbone; LLM for flavour on top of retrieved paragraphs.

### Cost control

- Never call an LLM from a player device.
- Cap: one research job per room per topic, coalesce duplicates.
- Cache packs aggressively. The 1,000th “Japanese cuisine” night should cost ~€0.
- Prefer Flash-Lite-class models with JSON schema / structured outputs.
- Grounding-with-search is a paid extra; use it as a last resort, not the default (see G).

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

## H. Age-adaptive gameplay

The 6–8 / 9–12 / 13–17 / adult split is too sharp and too identifying.

**Better model:**

- Do not collect date of birth.
- Optional **self-declared comfort**: Fun / Curious / Know-it-all. Host may also toggle **Kids at the table**.
- Content tags: `vocab` (simple/standard), `knowledge` (1–5), `safety` (all-ages / teen / adult-humour off by default).

Simplifying language ≠ easier question. “Which Edo period development produced modern nigiri?” translated into short words is still an adult question.

### Fairness options (pick one for competitive)

| Approach | Fairness | Fun | Recommendation |
|----------|----------|-----|----------------|
| Different facts per age, same round | Kids notice. Scoring is incomparable | Low | Reject for versus play |
| Same fact, easier wording | Still the same knowledge | Medium | OK for accessibility, not for handicap |
| Same question for all, **clue tokens** for younger players | Honest. Kid spends a clue, still plays the same point economy | High | **v1 Family toggle** |
| Specialist seats: child picks 2 categories they own | Structural fairness, not hidden | High | Combine with clues |
| Separate child/adult scores, one “table star” | Cooperative flavour | High for families, low for teens | Optional overlay |

**v1 Family Mode:** same questions. Kids get 2 clue tokens per match (reveal one eliminated distractor). Clue use is visible and costs 10% of that round’s potential. Adults get none. Last-place category pick still exists for everyone.

Age is optional. If stored at all, store `comfort` enum, not age. Session-scoped, deleted with the room.

---

## I. Characters and visual identity

Jackbox already owns “funny food with eyebrows.” Copying potatoes and bananas is how we become a clone.

**Art direction:** 2D, bold flat shapes, thick contours, limited palette, readable at 4 metres on a TV. Think *Overcooked* UI clarity + *Cuphead* posture, not 3D mascots. CSS/SVG + a handful of Lottie loops. No Unity.

**IP: “Unqualified Experts”** — household or local creatures who are *sure* they are professors.

Launch six, not twenty:

1. **Dona Certeza** — a teacup who lectures the table. Victory: pours a tiny trophy. Defeat: cracks and tapes herself back.
2. **Dr. Quase** — a mole with a lab coat and the wrong chart. Correct: the chart accidentally matches. Wrong: the chart catches fire.
3. **Capitão Eco** — a dramatic lighthouse. Boast animation: blinds the room.
4. **Nuvem** — an anxious weather cloud. Streak: starts throwing tiny lightning “I knew it.”
5. **Leme** — a sardine in a tiny captain’s hat (Portuguese without being a cliché tile). Last place: receives a ridiculous tin-can medal.
6. **Pebble** — a gravel philosopher. Speaks in one-word verdicts: “Obvious.” “Tragic.”

Humour rules: we roast the *character*, never the player’s intelligence. No “you’re dumb” VO. Accessibility: reduced-motion (skip loops), colour-blind-safe answer colours (shape + letter, not colour alone), captions for any VO, mute-all.

Cosmetics: hats/pins as later monetisation. **No pay-to-win.** Unlock with play, not with knowledge score, so children are not locked out.

---

## J. Scoring and party mechanics

Design goals: correct > fast; comebacks possible; kids not auto-losers; steamrolls interrupted.

### Formula (v1)

Let `D` = difficulty 1–5.  
Let `base = 100 + 20*(D-1)` → 100, 120, 140, 160, 180.

Speed uses **server buckets**, not raw ms:

- Locked in first third of the timer: `speed = 0.25 * base`
- Second third: `speed = 0.10 * base`
- Last third: `0`

Streak: +15% of base at 3, +25% at 5. Resets on wrong. Caps so a god-streak cannot exceed ~1.5× a careful player over 8 rounds.

Boast: if correct, `×1.5` on (base+speed). If wrong, score 0 this round **and** 20% of that round’s base is moved into a **table pot** awarded to whoever is in last place at round end (if last place was the boaster, pot goes to second-last). This makes failed swagger entertaining and funds comebacks.

Wrong without boast: 0. No negative points. Negative scores feel like school.

Underdog: last place after odd-numbered rounds picks the next category (no extra points). This is the anti-dominate valve, not a luck star.

### Why not the brief’s example (100 + 30 speed + 50 streak)

Flat bonuses make speed as valuable as being right on hard questions, and make streaks snowball. Multipliers on a modest base keep knowledge primary.

### Chaos cards (Party Mode off by default)

Ship **four**, not twelve:

1. **Echo** — everyone who picked the majority answer gets a small bonus, even if wrong (herd comedy).
2. **Slow burn** — no speed bonus this round.
3. **Spotlight** — a random player’s character must answer on the TV (they still pick on the phone; others see the character sweat). Knowledge still theirs.
4. **Underdog mic** — last place’s correct answer this round is worth `×2` (no boast overlap).

Disable all with one lobby toggle: “Traditional trivia.”

---

## K. Database design

Core entities:

- `packs(id, slug, title, lang, created_from_topic, status)`
- `questions(id, pack_id, lang, prompt, explanation, difficulty, vocab, safety, type, verification_status, license, model_id, play_count, report_count, retired_at)`
- `answers(id, question_id, text, is_correct, position_seed)`
- `sources(id, question_id, url, license, span, retrieved_at)`
- `tags(id, kind, value)` / `question_tags`
- `rooms(id, code, host_token, mode_flags, created_at, closed_at)`
- `players(id, room_id, token, nickname, character_id, comfort, connected)`
- `rounds(id, room_id, question_id, started_at, ends_at, chaos_card)`
- `submissions(round_id, player_id, answer_id, locked_at, boast, unique(round, player))`
- `reports(question_id, room_id, reason, notes, created_at)`
- `review_queue(question_id, reason, status, reviewer, decided_at)`
- `generation_jobs(id, topic, lang, status, fallback_pack_id)`

Improvement loop: play_count + accuracy + reports → auto-retire if report_rate high; human confirm; difficulty recalibrated from real lock rates (empirical difficulty beats author labels).

Version history: `questions` are immutable; edits insert a new row and `supersedes_id`. Live rooms keep the row they dealt.

Vector search: later. For MVP, `pg_trgm` on normalized prompt + exact tag match.

Scale: “millions of questions” is a content problem. Postgres handles millions of rows easily. Do not design a data lake.

---

## L. MVP definition

Playable in a living room with 3–8 people, in pt-PT, in under 60 seconds, **without AI in the live path**.

**In:**

- Browser host + phone PWA controller
- QR + room code
- Nickname + 6 characters (static art, 3–4 reactions)
- 8-round match, 4-choice questions
- Boast + underdog category pick
- Server-authoritative score + live board
- Seed catalogue: ≥400 hand-reviewed questions, pt-PT, mixed categories, all-ages
- Report-a-question button
- One **offline** AI-assisted workflow: operator runs a script that proposes questions from Wikidata/Wikipedia snippets for later review (not in-match)

**Out:**

- Native apps, accounts, payments
- Live topic generation
- Team/survival/co-op
- Host migration, 20-player mode
- Voice lines, 3D, cosmetics shop
- Admin ML dashboard
- Embeddings cluster

**Acceptance:**

- Family of mixed ages finishes a match without a rules explanation longer than 30 seconds
- Disconnecting a phone and reopening the QR restores the seat
- Two simultaneous rooms on one server do not leak state
- No API keys in client bundles
- Lighthouse accessibility on controller: tap targets ≥44px, letters on answers

---

## M. Development roadmap

Effort is **person-days of focused build**, not calendar weeks.

| Phase | Objective | Days | Depends on | Exit |
|-------|-----------|------|------------|------|
| 0. Fun proof | Table + phones-as-buzzers with 8 printed questions, Boast on honour system | 0.5 | Nothing | People ask for round 2 |
| 1. Vertical slice | One room, join, one question, lock, reveal, score | 3–5 | Phase 0 yes | Demoable on homelab |
| 2. MVP match | 8 rounds, boast, board, reconnect, seed questions | 8–12 | Phase 1 | Family night |
| 3. Party skin | Character reactions, 4 chaos cards, family clues, sound | 6–10 | Phase 2 | Feels like a game, not a quiz |
| 4. Content ops | Admin review UI, reports, pack importer, Wikidata templates | 5–8 | Phase 2 | Catalogue grows without engineers |
| 5. Grounded AI | Async job + RAG on dumps + auto-verify + cache | 10–18 | Phase 4 | Topic request does not block play |
| 6. Public | Auth-less hardening, rate limits, EU host, legal pages, metrics | 8–12 | Phase 3 | Friends outside the house |
| 7. Monetise | Cosmetics, extra packs, no P2W | 8–15 | Phase 6 + demand | First euro |

Risks per phase are in O. Do not start 5 before 0–2 say the loop is fun.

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

Token use per generated question, 2–3 model passes (draft, critic, distractor audit), ~2k in + 1.5k out each:

- Flash-Lite: ~1000 questions × 3 × (2000×0.10 + 1500×0.40) / 1e6 ≈ **$2.4 / 1,000 questions** generation only.  
- 3.5 Flash-Lite: roughly **8–10×** that → **~$20–25 / 1,000**.  
- Grounding-with-search extra is **$35 / 1,000 grounded prompts** on Gemini 2.5 paid after free RPD — too expensive as default.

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

---

## P. Recommended next step

**Do not generate the app scaffold yet.**

1. Agree working title (Bravata vs alternative).
2. Run a 20-minute living-room playtest with 8 existing questions and Boast on paper. If nobody asks for another round, the digital work will not save it.
3. Only then: Phase 1 vertical slice on the homelab — host page, controller page, one Node `ws` room, 20 seeded questions, lock + boast + score.

That slice is the simplest prototype that proves the concept is fun *as software*.

---

## Q. Questions that actually change the architecture

See the founder questionnaire in the conversation. The ones that alter code:

1. Is the first audience **your household + friends** or **schools/events**?
2. Must v1 be public on the internet, or homelab-only?
3. Is **pt-PT first** with English later, or dual from day one?
4. Confirm: no native apps in v1?
5. Confirm: Party chaos off-by-default?

---

## Creative challenge (brief §18)

1. **Different from Kahoot / Trivial Pursuit:** private answers, Boast, character-absorbed failure, underdog category control. Not a board, not a classroom buzzer.
2. **Replay:** short matches, new chaos cards, character reactions, player-chosen topics that actually return next time, not a 400-question treadmill.
3. **Fun when wrong:** failed Boast is the best TV moment; characters eat the shame; pot funds the loser.
4. **AI that boxed trivia cannot:** long-tail packs overnight, not a chatbot quizmaster mid-round.
5. **Viral:** screenshot of Dona Certeza exploding after a failed Boast; not a leaderboard graphic.
6. **Kids vs adults:** same questions, clue tokens, specialist categories — never a hidden easier exam.
7. **Biggest tech risks:** realtime on bad Wi-Fi; iOS PWA; grounded generation quality.
8. **Biggest product risks:** clone-of-Jackbox; AI brand over promise; too many modes.
9. **Deliberately skip:** native apps, 20 players, host migration, vector DB, seven modes, live LLM, Unity, accounts, payments.
10. **Simplest prototype:** eight questions, one laptop, phones on a static page with four buttons, Boast shouted out loud. If that is fun, we build it.
