create table customers (
  id    int generated always as identity primary key,
  name  text not null,
  email text not null unique
);

create table payments (
  id              int generated always as identity primary key,
  customer_id     int  not null references customers,
  amount_cents    int  not null check (amount_cents between 100 and 500000),
  reference       text not null check (length(reference) between 3 and 40),
  status          text not null default 'queued'
                  check (status in ('queued', 'paid', 'failed', 'refunding', 'refunded')),
  idempotency_key text not null unique,
  provider_ref    text,
  version         int  not null default 1,
  created_at      timestamptz not null default now()
);
create index payments_by_customer on payments (customer_id, created_at);

-- Work for the background worker. It is saved in the same transaction as the
-- payment, so a payment can never exist without its job, or the other way round.
create table jobs (
  id         int generated always as identity primary key,
  payment_id int  not null references payments on delete cascade,
  kind       text not null check (kind in ('charge', 'refund')),
  state      text not null default 'ready' check (state in ('ready', 'running', 'done', 'dead')),
  attempts   int  not null default 0,
  run_at     timestamptz not null default now(),
  locked_at  timestamptz,
  last_error text,
  trace_id   text not null
);
create index jobs_waiting on jobs (run_at) where state in ('ready', 'running');

create table payment_events (
  id         int generated always as identity primary key,
  payment_id int  not null references payments on delete cascade,
  type       text not null,
  detail     text,
  created_at timestamptz not null default now()
);

-- Tell the worker as soon as a job is committed, so it doesn't have to keep asking.
create function announce_job() returns trigger language plpgsql as $$
begin
  perform pg_notify('jobs', new.id::text);
  return null;
end $$;
create trigger job_added after insert on jobs for each row execute function announce_job();
