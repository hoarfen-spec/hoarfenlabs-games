# Family RPG Homelab Design

## Objective

Build a private family fantasy RPG hosted on the homelab, designed for four players on different devices:

- Afonso, age 8, on Nintendo Switch
- Lara, age 15, on iPhone
- Dea, age 46, on iPhone
- Bruno, age 46, on Android

The game should feel like a shared story in a common world, while each player experiences mostly separate adventures tailored to age, reading level, and preferred challenge. Bruno is both a player and the GM, so the system must support a strongly assisted GM workflow rather than requiring heavy manual orchestration.

## Product Shape

The game is primarily asynchronous, with occasional live sessions. The normal rhythm is lightweight:

- roughly one short interaction per player per day
- some days may have no interaction at all
- missing a day should not penalize anyone
- players who engage more may gain small side advantages, but not enough to break group cohesion

The interaction model is mixed:

- each scene presents 2-4 guided choices
- each response can include optional free text
- some missions require careful reading, interpretation, or answering a question based on story details

The tone of the world is a blend of:

- luminous adventure
- epic mythology
- wonder-filled storytelling

This tone should be expressed differently by age while remaining part of one coherent world.

## Core Experience

Each player uses a private web portal that shows only their own part of the story. The portal is text-first, visually light, and immersive. It should work well on mobile browsers and remain usable on the Nintendo Switch browser.

Each player portal includes:

- current scene
- active missions
- character overview
- recent world diary entries
- current and recent images tied to the world or mission

The game should feel alive over time. To achieve that:

- there should be at least one image-worthy world beat each day when content is active
- there should be a stronger weekly world summary or visual context update
- locations, factions, myths, and consequences should visibly evolve

## World Structure

The world is shared, but adventures are mostly separate. Each player influences the same underlying world state. Their actions may:

- unlock changes in a region
- alter the power of a faction
- awaken or calm mythic forces
- create consequences that surface in another player’s story

The system should support parallel storylines without making them feel disconnected. Cross-player effects should be meaningful but understandable, and they should surface through narrative consequences, rumors, discoveries, or weekly summaries.

## Character Design

Each player begins by choosing from a set of four character options. The four offered to one player must be unique to that player and should be curated to fit the player’s age, taste, and reading comfort.

Design requirements:

- no two players should receive the same initial four-character selection set
- final chosen characters should all be different
- characters must be meaningfully distinct in fantasy identity, style, and progression
- progression should unfold as the campaign continues

Character growth should include:

- story traits
- abilities or specialties
- relationships
- reputation or mythic alignment
- access to new mission types, locations, and narrative choices

## Mission Model

The portal should always contain things that take time to complete. Missions are a central pacing mechanic.

Recommended mission lifecycle:

1. The player receives a scene or task.
2. The player reads, chooses, and optionally writes extra intent.
3. The mission enters a timed resolution state.
4. After a real-world delay, the result appears.
5. The result may update the player, the shared world, or another player’s story.

Mission timing should be mixed:

- short missions: 2 to 12 hours
- medium missions: 1 to 3 days
- major missions or world beats: 3 to 7 days

Timed resolution is part of the fiction. A mission might represent travel, study, ritual, negotiation, investigation, recovery, or preparation. The waiting period should feel like story time passing, not artificial delay.

## GM Role

Bruno acts as a heavily assisted GM.

The system should help by generating or preparing:

- scene suggestions
- mission suggestions
- consequence drafts
- pacing recommendations
- image prompts or selected media context
- weekly summaries
- cross-player narrative links

Bruno should review, edit, approve, delay, or replace these suggestions. The system should reduce operational burden while preserving creative control.

## High-Level Architecture

The recommended architecture is a single private web application with two major surfaces:

- player portal
- GM panel

The player portal is optimized for story consumption and response. The GM panel is optimized for orchestration, review, and publishing.

Main logical components:

1. Player Portal
   - scene reading
   - mission interaction
   - character progression
   - world diary
   - image display

2. GM Panel
   - pending player actions
   - world state overview
   - scene editor and publisher
   - mission scheduler
   - weekly summary tools

3. Narrative Engine
   - character state
   - mission state
   - world flags
   - cross-story consistency
   - progression rules

4. Content Library
   - mythology and lore
   - factions
   - places
   - NPCs
   - age-adjusted voice guidance
   - image prompt templates

## Technical Stack

Recommended V1 stack:

- Next.js for the web application
- PostgreSQL for persistent state
- a background worker for timed mission resolution and scheduled world events
- Docker deployment in the homelab
- reverse proxy for stable private access
- local or homelab-backed media storage for images and narrative assets

Reasons for this choice:

- one codebase can serve both player and GM surfaces
- strong fit for text-heavy, account-based private pages
- PostgreSQL handles world history and mission scheduling cleanly
- the worker model fits delayed resolution and weekly world updates
- Docker keeps deployment manageable in a homelab environment

## Access Model

The game is private to the family only.

Access requirements:

- easy private URL
- minimal login friction
- mobile-friendly experience
- browser compatibility for Switch

Recommended access pattern:

- private domain or private network access
- lightweight authentication such as PIN or magic link
- saved bookmark or home-screen shortcut on phones
- fixed portal link for the Switch

## Design Constraints for V1

V1 should stay focused. It should not include:

- real-time multiplayer systems
- tactical combat boards
- map-heavy interfaces
- advanced voice features
- push notification infrastructure
- complex AI autonomy without GM approval

The core promise of V1 is:

- a family-friendly shared fantasy world
- separate but connected adventures
- text-first play
- meaningful timed missions
- visible world evolution
- a GM workflow that is assisted rather than burdensome

## Data Model Direction

The initial architecture should anticipate these main entities:

- players
- characters
- character options
- scenes
- missions
- mission responses
- timed resolutions
- world state flags
- world diary entries
- locations
- factions
- NPCs
- weekly summaries
- media assets
- GM suggestions

These entities should be designed so that story history remains inspectable and reversible enough for GM oversight.

## Game Flow

Normal asynchronous loop:

1. GM approves or edits suggested content.
2. A player receives a new scene or mission.
3. The player responds with a guided choice and optional free text.
4. The system records response intent.
5. A timed resolution is scheduled.
6. When the timer completes, the narrative engine generates the result context.
7. Bruno reviews or approves if needed.
8. The result is published to the player and world state is updated.

Occasional live-session loop:

1. Bruno selects one or more synchronized story beats.
2. The portal temporarily emphasizes active shared events.
3. Players act in tighter sequence.
4. World updates are published immediately or near-immediately.
5. After the session, the game returns to asynchronous rhythm.

## Success Criteria

The design is successful if:

- all four players can comfortably access their experience on their devices
- each player feels they have their own story
- the world still feels shared and evolving
- Bruno can sustain the GM role without burnout
- absences do not fracture group progression
- the fiction gains depth over days and weeks through delayed resolution and summaries

## Open Implementation Priorities

When implementation planning begins, the first priorities should be:

1. auth and access model suitable for family devices
2. player portal information architecture
3. GM panel workflow and approval queue
4. world and mission data model
5. timed mission worker behavior
6. content generation and suggestion boundaries
7. weekly summary and image pipeline

