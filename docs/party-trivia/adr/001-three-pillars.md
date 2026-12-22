# ADR 001 — Three product pillars in the MVP architecture

**Status:** Accepted  
**Date:** 2026-12-22  
**Deciders:** Founder brief (mandatory) + architecture proposal

## Context

The original proposal treated mixed-age fairness as clue tokens on a shared question, characters as reactions, and AI topics as a later async factory. The founder then made three capabilities mandatory product vision, to be implemented progressively but **accommodated from day one without a major redesign**:

1. Intergenerational challenges (per-player difficulty in the same match, scoring balanced by difficulty).
2. Characters with personality, rivalries, and context-aware comedy.
3. AI-powered unlimited topics (request any mix of topics, research, verify, cache, pt-PT + English).

Previous requirements (Boast, PWA, 2–8 players, chaos toggle, clue tokens, server-authoritative scoring, no live hallucination on the match clock, etc.) remain in force.

## Decision

### 1. Content is stored as fact clusters, not flat questions

A round deals a `fact_cluster`. Each player receives a `question` variant from that cluster matching their `seat_profile`. The dealer API is:

```
dealRound(room) -> Map<playerId, questionId>
```

even when every player currently happens to get the same row. Changing from “one question id per round” to this map later would be a redesign. We will not do that.

### 2. The host screen holds the question; the phone is only a controller (rev 3)

Founder clarification: the stem is **not** on the phone. The TV / host (“servidor”) shows the question, topic art, 10s clock, and characters — **not** the answers. After a 2s read beat, each phone shows its options. Per-seat mask: adult always 4; teen 3 or 4; child 2 on family/adult stems, 3 on child-tagged stems.

Consequence: different stems in the same round are incompatible with this layout (the child can read the adult question on the TV). Model B remains in the schema for a later mode.

Family default is three levers together:

1. **Scoring** — kind speed curve for younger seats; adults cannot farm child-tagged rounds (speed bonus halved if their tier is well above the question band).
2. **Options** — child phones typically show 3 letters, adults 4.
3. **Question mix** — a topic pack (e.g. Japan) includes child-oriented stems *and* adult stems, one TV question per round, so the night is not 8× Edo and not 8× “what colour is the flag”.

**Family reveal** in this layout = time-up on the TV: correct letter, lock order among correct answers, one-line explanation, character comedy. It is not a second secret question.

### 3. Two scoring regimes, one formula family

- **Shared-question rounds** keep the original difficulty-weighted base (`100 + 20*(D-1)`).
- **Intergenerational rounds** award a **normalized 100** for a correct answer at the player’s assigned tier. Playing *up* a tier and being correct adds a published bonus. Adults do not earn more merely because their stem is harder — that would recreate the disadvantage the pillar exists to remove.

Clue tokens remain as an extra family tool. They are not a substitute for the three levers.

A complementary lever (founder request, accepted): **same stem, fewer options** on the child’s paper (default 3, not 2 — two is a coin flip). Use it *with* child-oriented rounds in the pack. Do not use it as a substitute when the night is only adult stems.

### 4. Comedy is an event bus, not a cutscene list

The room server emits `GameEvent`s. A `BanterEngine.resolve(event, room) -> BanterCue[]` picks at most one or two TV lines per beat so eight characters do not shout at once. v1 is a scripted table keyed by `(character, event, mood, rival?)`. The interface is stable so an LLM garnish can be swapped in later without touching scoring or networking. Live LLM on every lock is rejected (cost, latency, child safety).

Canonical character rivalries (e.g. Dona Certeza vs Dr. Quase) and emergent player rivalries (three decisive beats in a match → `nemesis`) share the same rivalry record.

### 5. Topic requests are a first-class command, generation is never on the game clock

`TopicRequest { topics[], questionCount, langs[], audience | seat_profiles[], mixPolicy }` hits coverage, deals from cache, and enqueues **gap jobs**. Jobs must produce **clusters tagged across child / family / adult bands**, not 20 adult stems, or pillar 1 and pillar 3 fight each other.

Family default (**Mesa pede**): each seat submits one special in the lobby; jobs start on submit; the match opens on **two seed topics** already in the box (**5 questions** each, consecutive); each special is **3 questions**. A miss does not write the 10s clock — skip once, then related fallback. Verified rows stay in the house catalogue. The 1,000th night on that `topic_key` costs ~€0.

### 6. Match format is an enum from day one

`free_for_all | family_table | intergenerational_duel | team` (team UI later). Scoring, dealer, and events do not assume eight-player FFA. `family_table` v1 is Mesa pede (`N = 5×2 + 3×P`).

## Consequences

- Seed catalogue is organised as clusters tagged by band (target: ≥400 questions as ≥150 clusters spanning child / family / adult for the family MVP).
- Schema, WebSocket payloads, and admin import format include cluster/variant/seat/event/job from Phase 1, even if the first demo deals identical variants.
- Progressive implementation is feature depth, not a later rewrite.
