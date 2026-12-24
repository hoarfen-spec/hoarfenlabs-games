create table if not exists game_rooms (
  pin text primary key,
  host_key text not null,
  created_at timestamptz not null default now()
);

create table if not exists game_tokens (
  token text primary key,
  pin text not null references game_rooms(pin) on delete cascade,
  role text not null
);

create table if not exists game_events (
  pin text not null references game_rooms(pin) on delete cascade,
  seq int not null,
  body jsonb not null,
  primary key (pin, seq)
);

create index if not exists game_rooms_created_at on game_rooms (created_at);
