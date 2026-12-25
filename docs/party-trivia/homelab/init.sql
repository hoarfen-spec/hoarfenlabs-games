CREATE TABLE IF NOT EXISTS packs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  kind TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rival_id TEXT,
  img TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS game_rooms (
  pin TEXT PRIMARY KEY,
  host_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS game_tokens (
  token TEXT PRIMARY KEY,
  pin TEXT NOT NULL REFERENCES game_rooms(pin) ON DELETE CASCADE,
  role TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS game_events (
  pin TEXT NOT NULL REFERENCES game_rooms(pin) ON DELETE CASCADE,
  seq INT NOT NULL,
  body JSONB NOT NULL,
  PRIMARY KEY (pin, seq)
);

INSERT INTO packs (id, title, kind) VALUES
  ('flags', 'Bandeiras', 'seed'),
  ('cities', 'Cidades das Américas', 'seed'),
  ('europa', 'Capitais da Europa', 'seed'),
  ('portugal', 'Portugal', 'seed'),
  ('animals', 'Animais', 'seed'),
  ('food', 'Comida', 'seed'),
  ('informatica', 'Informática', 'special'),
  ('tabuleiro', 'Jogos de tabuleiro', 'special'),
  ('anime', 'Anime', 'special'),
  ('japao', 'Japão', 'special'),
  ('natal', 'Natal', 'special'),
  ('futebol', 'Futebol', 'special')
ON CONFLICT (id) DO NOTHING;

INSERT INTO characters (id, name, rival_id, img) VALUES
  ('certeza', 'Dona Certeza', 'quase', 'img/char-certeza.jpg'),
  ('quase', 'Dr. Quase', 'certeza', 'img/char-quase.jpg'),
  ('eco', 'Capitão Eco', 'nuvem', 'img/char-eco.jpg'),
  ('nuvem', 'Nuvem', 'eco', 'img/char-nuvem.jpg'),
  ('leme', 'Leme', 'eco', 'img/char-leme.jpg'),
  ('pebble', 'Pebble', 'certeza', 'img/char-pebble.jpg')
ON CONFLICT (id) DO NOTHING;
