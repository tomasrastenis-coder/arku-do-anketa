create table if not exists app_runtime (
  key text primary key,
  value text not null
);

create table if not exists rate_limits (
  bucket text primary key,
  count integer not null,
  reset_at timestamptz not null
);
