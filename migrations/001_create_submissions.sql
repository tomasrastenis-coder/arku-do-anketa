create table if not exists submissions (
  id text primary key,
  submitted_at timestamptz not null default now(),
  submitted_at_vilnius text not null,
  submitter_name text not null,
  payload jsonb not null,
  notification_status text not null,
  notification_detail text,
  stage text
);

create index if not exists submissions_submitted_at_idx on submissions (submitted_at desc);
