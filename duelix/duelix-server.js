/*
 * Duelix Online — servidor de salas + estado de partida
 * Node.js >= 18 · dependência única: ws
 */

const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 8100;
const STATIC_DIR = process.env.STATIC_DIR || path.join(__dirname, "public");
const ROOM_TTL_MS = 2 * 60 * 60 * 1000;

const TEAM_SIZE = 5;
const ROUNDS = 10;
const START_BAL = 1500;
const MIN_BID = 1;

const HEROES_ROSTER = [
  { n: "Super-Homem", u: "DC", sub: "Liga da Justiça", s: [95, 92, 98, 94, 78] },
  { n: "Batman", u: "DC", sub: "Gotham", s: [48, 62, 40, 68, 99] },
  { n: "Mulher-Maravilha", u: "DC", sub: "Amazonas", s: [90, 84, 86, 88, 80] },
  { n: "Flash", u: "DC", sub: "Central City", s: [35, 100, 54, 44, 72] },
  { n: "Lanterna Verde", u: "DC", sub: "Tropa dos Lanternas", s: [66, 74, 90, 70, 79] },
  { n: "Aquaman", u: "DC", sub: "Atlântida", s: [83, 68, 61, 84, 64] },
  { n: "Shazam", u: "DC", sub: "Mitos Elétricos", s: [92, 79, 93, 86, 60] },
  { n: "Raven", u: "DC", sub: "Titãs", s: [30, 52, 96, 62, 88] },
  { n: "Nightwing", u: "DC", sub: "Blüdhaven", s: [55, 77, 46, 58, 82] },
  { n: "Mr. Freeze", u: "DC", sub: "Vilões de Gotham", s: [35, 25, 45, 50, 85] },
  { n: "Homem-Aranha", u: "Marvel", sub: "Nova Iorque", s: [62, 88, 55, 64, 84] },
  { n: "Homem de Ferro", u: "Marvel", sub: "Vingadores", s: [58, 67, 92, 82, 98] },
  { n: "Thor", u: "Marvel", sub: "Asgard", s: [94, 70, 95, 90, 72] },
  { n: "Hulk", u: "Marvel", sub: "Vingadores", s: [99, 40, 78, 96, 48] },
  { n: "Doutor Estranho", u: "Marvel", sub: "Mestres Místicos", s: [28, 44, 99, 58, 96] },
  { n: "Capitão América", u: "Marvel", sub: "Vingadores", s: [68, 64, 52, 76, 86] },
  { n: "Feiticeira Escarlate", u: "Marvel", sub: "Magia do Caos", s: [26, 48, 98, 54, 88] },
  { n: "Pantera Negra", u: "Marvel", sub: "Wakanda", s: [61, 76, 57, 66, 91] },
  { n: "Loki", u: "Marvel", sub: "Asgard", s: [34, 62, 89, 52, 93] },
  { n: "Tempestade", u: "Marvel", sub: "X-Men", s: [40, 70, 93, 61, 84] },
  { n: "Goku", u: "Anime", sub: "Dragon Ball", s: [97, 95, 97, 82, 72] },
  { n: "Vegeta", u: "Anime", sub: "Dragon Ball", s: [95, 90, 95, 79, 82] },
  { n: "Gohan", u: "Anime", sub: "Dragon Ball", s: [88, 82, 90, 72, 90] },
  { n: "Piccolo", u: "Anime", sub: "Dragon Ball", s: [82, 68, 84, 76, 92] },
  { n: "Freeza", u: "Anime", sub: "Dragon Ball", s: [90, 86, 94, 70, 88] },
  { n: "Naruto", u: "Anime", sub: "Konoha", s: [84, 87, 85, 72, 76] },
  { n: "Sasuke", u: "Anime", sub: "Konoha", s: [81, 90, 88, 66, 84] },
  { n: "Kakashi", u: "Anime", sub: "Konoha", s: [63, 79, 74, 62, 94] },
  { n: "Itachi", u: "Anime", sub: "Akatsuki", s: [58, 82, 91, 60, 96] },
  { n: "Luffy", u: "Anime", sub: "One Piece", s: [91, 88, 80, 83, 70] },
  { n: "Zoro", u: "Anime", sub: "One Piece", s: [92, 80, 74, 85, 68] },
  { n: "Sanji", u: "Anime", sub: "One Piece", s: [78, 86, 71, 68, 78] },
  { n: "Nami", u: "Anime", sub: "One Piece", s: [36, 62, 74, 35, 90] },
  { n: "Shanks", u: "Anime", sub: "One Piece", s: [94, 82, 88, 84, 90] },
  { n: "Light Yagami", u: "Anime", sub: "Death Note", s: [14, 26, 52, 18, 100] },
  { n: "L", u: "Anime", sub: "Death Note", s: [12, 31, 46, 18, 100] }
];

const WRITERS_ROSTER = [
  { n: "Sophia", u: "PT", sub: "Mar e Claridade", s: [28, 46, 78, 62, 96] },
  { n: "Fernando Pessoa", u: "PT", sub: "Heterónimos", s: [18, 38, 94, 44, 100] },
  { n: "Eça de Queirós", u: "PT", sub: "Ironia Social", s: [21, 36, 88, 48, 98] },
  { n: "Florbela Espanca", u: "PT", sub: "Sonetos", s: [24, 42, 86, 40, 92] },
  { n: "José Saramago", u: "PT", sub: "Parábolas", s: [26, 32, 96, 56, 99] },
  { n: "Almada Negreiros", u: "PT", sub: "Vanguarda", s: [34, 58, 80, 44, 92] },
  { n: "Camões", u: "PT", sub: "Épica", s: [40, 50, 92, 58, 95] },
  { n: "Agustina", u: "PT", sub: "Labirintos", s: [22, 30, 90, 52, 97] },
  { n: "Mia Couto", u: "MUNDO", sub: "Língua Mágica", s: [25, 44, 88, 48, 97] },
  { n: "Pepetela", u: "MUNDO", sub: "Fronteiras", s: [32, 40, 84, 54, 92] },
  { n: "Clarice Lispector", u: "BR", sub: "Interioridade", s: [18, 42, 96, 38, 98] },
  { n: "Machado de Assis", u: "BR", sub: "Engenho", s: [22, 34, 90, 46, 100] },
  { n: "Cecília Meireles", u: "BR", sub: "Vento", s: [20, 52, 82, 42, 92] },
  { n: "Carlos Drummond", u: "BR", sub: "Pedra no Caminho", s: [24, 38, 86, 48, 95] },
  { n: "Jorge Amado", u: "BR", sub: "Bahia", s: [34, 40, 84, 56, 86] },
  { n: "Graciliano Ramos", u: "BR", sub: "Secura", s: [28, 30, 88, 60, 90] },
  { n: "Hilda Hilst", u: "BR", sub: "Vertigem", s: [22, 46, 92, 36, 94] },
  { n: "Lygia Fagundes", u: "BR", sub: "Suspense", s: [26, 48, 84, 42, 94] },
  { n: "Guimarães Rosa", u: "BR", sub: "Sertão", s: [30, 40, 94, 54, 98] },
  { n: "Conceição Evaristo", u: "BR", sub: "Escrevivência", s: [28, 44, 88, 58, 93] }
];

const rooms = new Map();

function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFrom(...parts) {
  const hash = crypto.createHash("sha256");
  for (const part of parts) hash.update(String(part));
  return hash.digest().readUInt32LE(0);
}

function novoCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let codigo = "";
  do {
    codigo = Array.from({ length: 4 }, () => letras[crypto.randomInt(letras.length)]).join("");
  } while (rooms.has(codigo));
  return codigo;
}

function getRoster(world) {
  return world === "escritoras" ? WRITERS_ROSTER : HEROES_ROSTER;
}

function cloneCard(card) {
  return {
    n: card.n,
    u: card.u,
    sub: card.sub,
    s: [...card.s]
  };
}

function drawDraft(world, seed) {
  const roster = getRoster(world).map(cloneCard);
  const rng = mulberry32(seed ^ 0x9e3779b9);
  for (let index = roster.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [roster[index], roster[swapIndex]] = [roster[swapIndex], roster[index]];
  }
  return roster.slice(0, ROUNDS).map((card, index) => ({
    ...card,
    id: `${seed}-${index}`
  }));
}

function newGameState(world, seed) {
  return {
    world,
    seed,
    draft: drawDraft(world, seed),
    currentIndex: 0,
    bid: 0,
    holder: null,
    turn: 0,
    openPass: false,
    balances: [START_BAL, START_BAL],
    teams: [[], []],
    done: false,
    result: null
  };
}

function newRoom(hostName, world) {
  const room = {
    codigo: novoCodigo(),
    seed: crypto.randomInt(0, 4294967296),
    world: world === "escritoras" ? "escritoras" : "herois",
    criada: Date.now(),
    ultimaAtividade: Date.now(),
    seq: 0,
    jogadores: [
      { nome: String(hostName || "Jogador 1").slice(0, 14), token: crypto.randomUUID(), ws: null },
      null
    ],
    log: [],
    st: null
  };
  rooms.set(room.codigo, room);
  return room;
}

function pushLog(room, entry) {
  room.seq += 1;
  room.log.push({
    id: room.seq,
    at: Date.now(),
    ...entry
  });
  if (room.log.length > 120) {
    room.log = room.log.slice(-120);
  }
}

function currentCard(state) {
  return state.currentIndex < state.draft.length ? state.draft[state.currentIndex] : null;
}

function teamFull(state, teamIndex) {
  return state.teams[teamIndex].length >= TEAM_SIZE;
}

function teamBroke(state, teamIndex) {
  return state.balances[teamIndex] < MIN_BID;
}

function minBid(state) {
  return state.bid === 0 ? MIN_BID : state.bid + MIN_BID;
}

function worldLabel(world) {
  return world === "escritoras" ? "Escritoras" : "Heróis";
}

function cardUniverseClass(card) {
  return card.u.replace(/[^A-Za-z]/g, "") || "MUNDO";
}

function cardSnapshot(card) {
  return {
    id: card.id,
    name: card.n,
    universe: card.u,
    universeClass: cardUniverseClass(card),
    subtitle: card.sub,
    stats: {
      force: card.s[0],
      speed: card.s[1],
      power: card.s[2],
      defense: card.s[3],
      intellect: card.s[4]
    },
    total: card.s.reduce((sum, value) => sum + value, 0)
  };
}

function soldEntrySnapshot(entry) {
  return {
    card: cardSnapshot(entry.card),
    price: entry.price,
    round: entry.round,
    forced: !!entry.forced,
    lucky: !!entry.lucky,
    to: entry.to
  };
}

function advanceRound(room) {
  const state = room.st;
  if (!state || state.done) return;

  if (state.currentIndex >= state.draft.length) {
    finishGame(room);
    return;
  }

  state.bid = 0;
  state.holder = null;
  state.openPass = false;

  const starter = state.currentIndex % 2;
  const other = 1 - starter;

  if (teamFull(state, starter) && teamFull(state, other)) {
    finishGame(room);
    return;
  }

  if (teamFull(state, starter)) {
    resolveSale(room, other, Math.min(MIN_BID, state.balances[other]), true, false, "equipa-cheia");
    return;
  }

  if (teamFull(state, other)) {
    resolveSale(room, starter, Math.min(MIN_BID, state.balances[starter]), true, false, "equipa-cheia");
    return;
  }

  if (teamBroke(state, starter) && teamBroke(state, other)) {
    const target = state.teams[starter].length <= state.teams[other].length ? starter : other;
    resolveSale(room, target, 0, true, false, "saldo-zero");
    return;
  }

  state.turn = teamBroke(state, starter) ? other : starter;
}

function resolveSale(room, to, price, forced, lucky, reason) {
  const state = room.st;
  const card = currentCard(state);
  if (!state || !card) return;

  const safePrice = Math.max(0, Math.min(price, state.balances[to]));
  state.balances[to] -= safePrice;
  state.teams[to].push({
    card,
    price: safePrice,
    round: state.currentIndex
  });

  pushLog(room, {
    t: "venda",
    to,
    price: safePrice,
    round: state.currentIndex,
    forced,
    lucky,
    reason,
    card
  });

  state.currentIndex += 1;
  if (state.currentIndex >= state.draft.length) {
    finishGame(room);
    return;
  }
  advanceRound(room);
}

function combatWeight(card) {
  return (
    card.s[0] * 1.05 +
    card.s[1] * 0.9 +
    card.s[2] * 1.12 +
    card.s[3] * 1.0 +
    card.s[4] * 0.78
  );
}

function duelNarrative(a, b, aScore, bScore, winnerIndex) {
  const winner = winnerIndex === 0 ? a.card.n : b.card.n;
  const loser = winnerIndex === 0 ? b.card.n : a.card.n;
  const diff = Math.abs(aScore - bScore);
  if (diff > 40) {
    return `${winner} atropela ${loser} sem lhe dar tempo para respirar.`;
  }
  if (diff > 18) {
    return `${winner} lê o ritmo do duelo e quebra a defesa de ${loser} no momento certo.`;
  }
  return `${winner} vence ${loser} por uma margem curta, depois de uma troca feroz até ao último instante.`;
}

function synergyBonus(entries) {
  const universes = new Set(entries.map((entry) => entry.card.u)).size;
  const intellect = entries.reduce((sum, entry) => sum + entry.card.s[4], 0);
  return universes * 6 + intellect * 0.08;
}

function buildCutscene(entry, playerName, seed, order) {
  const card = entry.card;
  const stats = card.s;
  const highest = Math.max(...stats);
  let trait = "presença";
  if (highest === stats[0]) trait = "força bruta";
  else if (highest === stats[1]) trait = "velocidade impossível";
  else if (highest === stats[2]) trait = "poder avassalador";
  else if (highest === stats[3]) trait = "resistência lendária";
  else if (highest === stats[4]) trait = "mente afiada";

  const moodBank = [
    "A arena escurece e fica apenas um foco dourado no vencedor.",
    "As bancadas calam-se por um segundo antes de explodirem em aplausos.",
    "O chão vibra como se o próprio torneio reconhecesse a vitória.",
    "Uma chuva de brasas frias desce sobre o círculo final do duelo."
  ];
  const mood = moodBank[(seed + order) % moodBank.length];

  return {
    title: `${card.n} reclama o último aplauso`,
    hero: card.n,
    body: `${mood} ${card.n} avança para o centro, ergue o olhar para ${playerName} e deixa claro que a vitória nasceu da sua ${trait}. Custou ${formatCents(entry.price)} no leilão, mas no fim parece inevitável, como se toda a sala tivesse sido escrita para este momento.`
  };
}

function finishGame(room) {
  const state = room.st;
  if (!state || state.done) return;

  const duelReports = [];
  const survivors = [[], []];
  const teamA = state.teams[0];
  const teamB = state.teams[1];

  for (let index = 0; index < TEAM_SIZE; index += 1) {
    const a = teamA[index] || null;
    const b = teamB[index] || null;
    if (!a && !b) continue;
    if (a && !b) {
      survivors[0].push(a);
      duelReports.push({
        slot: index + 1,
        a: a ? cardSnapshot(a.card) : null,
        b: null,
        winner: 0,
        text: `${a.card.n} avança sem oposição e guarda forças para o confronto final.`
      });
      continue;
    }
    if (!a && b) {
      survivors[1].push(b);
      duelReports.push({
        slot: index + 1,
        a: null,
        b: b ? cardSnapshot(b.card) : null,
        winner: 1,
        text: `${b.card.n} atravessa a fase sozinho, sem encontrar rival à sua altura.`
      });
      continue;
    }

    const duelSeed = seedFrom(state.seed, "duel", index);
    const rng = mulberry32(duelSeed);
    const aScore = combatWeight(a.card) + rng() * 18 + (a.card.s[4] - b.card.s[4]) * 0.12;
    const bScore = combatWeight(b.card) + rng() * 18 + (b.card.s[1] - a.card.s[1]) * 0.08;
    const winner = aScore >= bScore ? 0 : 1;

    if (winner === 0) survivors[0].push(a);
    else survivors[1].push(b);

    duelReports.push({
      slot: index + 1,
      a: cardSnapshot(a.card),
      b: cardSnapshot(b.card),
      winner,
      scoreA: Number(aScore.toFixed(1)),
      scoreB: Number(bScore.toFixed(1)),
      text: duelNarrative(a, b, aScore, bScore, winner)
    });
  }

  let champion = 0;
  let finalBattle = null;

  if (!survivors[0].length && survivors[1].length) {
    champion = 1;
  } else if (survivors[0].length && !survivors[1].length) {
    champion = 0;
  } else if (survivors[0].length || survivors[1].length) {
    const finalSeed = seedFrom(state.seed, "final");
    const rng = mulberry32(finalSeed);
    const scoreA =
      survivors[0].reduce((sum, entry) => sum + combatWeight(entry.card), 0) +
      synergyBonus(survivors[0]) +
      survivors[0].length * 22 +
      rng() * 20;
    const scoreB =
      survivors[1].reduce((sum, entry) => sum + combatWeight(entry.card), 0) +
      synergyBonus(survivors[1]) +
      survivors[1].length * 22 +
      rng() * 20;
    champion = scoreA >= scoreB ? 0 : 1;
    finalBattle = {
      scoreA: Number(scoreA.toFixed(1)),
      scoreB: Number(scoreB.toFixed(1)),
      text:
        champion === 0
          ? `${room.jogadores[0].nome} fecha a batalha final com uma equipa mais coesa e um derradeiro pico de energia.`
          : `${room.jogadores[1].nome} impõe o ritmo na batalha final e arrasta a arena para o seu lado.`
    };
  }

  const winners = survivors[champion].length ? survivors[champion] : state.teams[champion];
  const mvp =
    winners
      .slice()
      .sort((left, right) => combatWeight(right.card) - combatWeight(left.card) || left.price - right.price)[0] ||
    state.teams[champion][0] ||
    null;

  const cutscenes = winners
    .slice(0, 3)
    .map((entry, index) => buildCutscene(entry, room.jogadores[champion].nome, state.seed, index));

  state.result = {
    champion,
    championName: room.jogadores[champion].nome,
    duelReports,
    finalBattle,
    winners: winners.map((entry) => ({
      card: cardSnapshot(entry.card),
      price: entry.price,
      round: entry.round
    })),
    mvp: mvp
      ? {
          card: cardSnapshot(mvp.card),
          price: mvp.price
        }
      : null,
    cutscenes,
    summary:
      champion === 0
        ? `${room.jogadores[0].nome} vence o leilão de lendas e sai da arena com a última palavra.`
        : `${room.jogadores[1].nome} transforma o leilão numa marcha triunfal até ao golpe final.`
  };
  state.done = true;
  pushLog(room, {
    t: "fim",
    champion,
    championName: room.jogadores[champion].nome
  });
}

function applyAction(room, playerIndex, action) {
  const state = room.st;
  if (!state || state.done) return { error: "A partida não está em curso." };
  if (playerIndex !== state.turn) return { error: "Não é a tua vez." };

  if (action.a === "licitar") {
    const value = Math.round(Number(action.v));
    if (!Number.isFinite(value) || value < minBid(state)) {
      return { error: "Licitação abaixo do mínimo." };
    }
    if (value > state.balances[playerIndex]) {
      return { error: "Saldo insuficiente." };
    }

    state.bid = value;
    state.holder = playerIndex;
    state.turn = 1 - playerIndex;
    pushLog(room, {
      t: "licitar",
      by: playerIndex,
      value,
      round: state.currentIndex
    });

    if (state.balances[state.turn] < minBid(state) || teamFull(state, state.turn)) {
      resolveSale(room, playerIndex, state.bid, true, false, "sem-resposta");
    }
    return { ok: true };
  }

  if (action.a === "passar") {
    pushLog(room, {
      t: "passar",
      by: playerIndex,
      round: state.currentIndex
    });

    if (state.bid > 0 && state.holder !== null) {
      resolveSale(room, state.holder, state.bid, false, false, "passou");
      return { ok: true };
    }

    const other = 1 - playerIndex;
    if (!state.openPass && !teamFull(state, other) && state.balances[other] >= MIN_BID) {
      state.openPass = true;
      state.turn = other;
      return { ok: true };
    }

    const target = state.teams[0].length <= state.teams[1].length ? 0 : 1;
    resolveSale(room, target, Math.min(MIN_BID, state.balances[target]), true, false, "dupla-passagem");
    return { ok: true };
  }

  if (action.a === "sorte") {
    const luckyPrice = state.bid > 0 ? Math.min(state.balances[playerIndex], state.bid + 5) : MIN_BID;
    if (luckyPrice > state.balances[playerIndex]) {
      return { error: "Saldo insuficiente para forçar sorte." };
    }
    pushLog(room, {
      t: "sorte",
      by: playerIndex,
      round: state.currentIndex,
      price: luckyPrice
    });
    resolveSale(room, playerIndex, luckyPrice, false, true, "forcar-sorte");
    return { ok: true };
  }

  return { error: "Ação desconhecida." };
}

function publicLogEntry(entry, players) {
  if (entry.t === "licitar") {
    return {
      id: entry.id,
      type: "bid",
      text: `${players[entry.by]} licitou ${formatCents(entry.value)}.`
    };
  }
  if (entry.t === "passar") {
    return {
      id: entry.id,
      type: "pass",
      text: `${players[entry.by]} passou a vez.`
    };
  }
  if (entry.t === "sorte") {
    return {
      id: entry.id,
      type: "lucky",
      text: `${players[entry.by]} forçou a sorte para tentar fechar a ronda já.`
    };
  }
  if (entry.t === "venda") {
    return {
      id: entry.id,
      type: "sale",
      text: `${players[entry.to]} ganhou ${entry.card.n} por ${formatCents(entry.price)}.`
    };
  }
  if (entry.t === "fim") {
    return {
      id: entry.id,
      type: "end",
      text: `${entry.championName} fechou a partida como campeão.`
    };
  }
  if (entry.t === "note") {
    return {
      id: entry.id,
      type: "note",
      text: entry.text || "Novo acontecimento na sala."
    };
  }
  return {
    id: entry.id,
    type: "note",
    text: "Novo acontecimento na sala."
  };
}

function formatCents(value) {
  return `${(value / 100).toFixed(2).replace(".", ",")} €`;
}

function publicState(room, playerIndex) {
  const state = room.st;
  const players = room.jogadores.map((entry) => (entry ? entry.nome : "—"));
  const current = state ? currentCard(state) : null;

  return {
    roomCode: room.codigo,
    seed: room.seed,
    world: room.world,
    worldLabel: worldLabel(room.world),
    you: playerIndex,
    players,
    status: !state ? "waiting" : state.done ? "ended" : "auction",
    round: state ? Math.min(state.currentIndex + 1, state.draft.length) : 0,
    totalRounds: state ? state.draft.length : ROUNDS,
    balances: state ? [...state.balances] : [START_BAL, START_BAL],
    spent: state
      ? state.balances.map((balance) => START_BAL - balance)
      : [0, 0],
    turn: state && !state.done ? state.turn : null,
    bid: state ? state.bid : 0,
    minBid: state ? minBid(state) : MIN_BID,
    holder: state ? state.holder : null,
    openPass: state ? state.openPass : false,
    currentCard: current ? cardSnapshot(current) : null,
    teams: state
      ? state.teams.map((team) =>
          team.map((entry) => ({
            card: cardSnapshot(entry.card),
            price: entry.price,
            round: entry.round
          }))
        )
      : [[], []],
    log: room.log.slice(-24).map((entry) => publicLogEntry(entry, players)),
    lastSale:
      room.log.length && room.log[room.log.length - 1].t === "venda"
        ? soldEntrySnapshot(room.log[room.log.length - 1])
        : null,
    result: state && state.result ? state.result : null
  };
}

function send(ws, message) {
  try {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(message));
    }
  } catch {}
}

function broadcastSnapshot(room) {
  room.jogadores.forEach((player, index) => {
    if (!player) return;
    send(player.ws, {
      t: "snapshot",
      token: player.token,
      state: publicState(room, index)
    });
  });
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon"
  }[ext] || "application/octet-stream";
}

function serveStatic(req, res, urlPath) {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  const cleanPath = decodeURIComponent((urlPath || "/").split("?")[0]);
  const rel = cleanPath === "/" ? "index.html" : cleanPath.replace(/^\/+/, "");
  const resolved = path.resolve(STATIC_DIR, rel);
  const root = path.resolve(STATIC_DIR);

  if (resolved !== root && !resolved.startsWith(root + path.sep)) return false;
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) return false;

  cors(res);
  res.writeHead(200, {
    "Content-Type": contentType(resolved),
    "Cache-Control": rel.endsWith(".html") ? "no-cache" : "public, max-age=300"
  });
  if (req.method === "HEAD") {
    res.end();
    return true;
  }
  fs.createReadStream(resolved).pipe(res);
  return true;
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";

  if (req.method === "OPTIONS") {
    cors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (url === "/health") {
    cors(res);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "ok",
        rooms: rooms.size,
        version: "2.0.0"
      })
    );
    return;
  }

  if (serveStatic(req, res, url)) return;

  cors(res);
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Duelix: ficheiro não encontrado.");
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  ws.sala = null;
  ws.jogador = null;

  ws.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      send(ws, { t: "error", error: "JSON inválido." });
      return;
    }

    const room =
      ws.sala && rooms.get(ws.sala)
        ? rooms.get(ws.sala)
        : message.codigo
          ? rooms.get(String(message.codigo).toUpperCase())
          : null;
    if (room) room.ultimaAtividade = Date.now();

    if (message.t === "criar_sala") {
      const created = newRoom(message.nome, message.mundo);
      created.jogadores[0].ws = ws;
      ws.sala = created.codigo;
      ws.jogador = 0;
      pushLog(created, {
        t: "note",
        text: `Sala ${created.codigo} criada.`
      });
      broadcastSnapshot(created);
      return;
    }

    if (message.t === "entrar") {
      if (!room) {
        send(ws, { t: "error", error: "Sala não existe ou expirou." });
        return;
      }
      if (room.jogadores[1]) {
        send(ws, { t: "error", error: "A sala já está cheia." });
        return;
      }

      room.jogadores[1] = {
        nome: String(message.nome || "Jogador 2").slice(0, 14),
        token: crypto.randomUUID(),
        ws
      };
      room.st = newGameState(room.world, room.seed);
      ws.sala = room.codigo;
      ws.jogador = 1;
      pushLog(room, {
        t: "note",
        text: `${room.jogadores[1].nome} entrou na sala.`
      });
      advanceRound(room);
      broadcastSnapshot(room);
      return;
    }

    if (message.t === "retomar") {
      if (!room) {
        send(ws, { t: "error", error: "Sala não existe ou expirou." });
        return;
      }
      const index = room.jogadores.findIndex((player) => player && player.token === message.token);
      if (index < 0) {
        send(ws, { t: "error", error: "Sessão inválida." });
        return;
      }
      room.jogadores[index].ws = ws;
      ws.sala = room.codigo;
      ws.jogador = index;
      broadcastSnapshot(room);
      return;
    }

    if (message.t === "acao") {
      if (!room || ws.jogador === null || ws.jogador === undefined) {
        send(ws, { t: "error", error: "Não estás numa sala." });
        return;
      }
      const result = applyAction(room, ws.jogador, message);
      if (result.error) {
        send(ws, { t: "error", error: result.error });
        return;
      }
      broadcastSnapshot(room);
      return;
    }

    if (message.t === "ping") {
      send(ws, { t: "pong" });
    }
  });

  ws.on("close", () => {
    const room = ws.sala ? rooms.get(ws.sala) : null;
    if (!room || ws.jogador === null || ws.jogador === undefined) return;
    if (room.jogadores[ws.jogador]) {
      room.jogadores[ws.jogador].ws = null;
      room.ultimaAtividade = Date.now();
    }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [codigo, room] of rooms.entries()) {
    if (now - room.ultimaAtividade > ROOM_TTL_MS) {
      rooms.delete(codigo);
    }
  }
}, 10 * 60 * 1000);

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Duelix Online 2.0.0 a ouvir em 0.0.0.0:${PORT}`);
});
