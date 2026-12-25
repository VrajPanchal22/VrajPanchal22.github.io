-- Made-up companies and payments.
insert into customers (name, email) values
  ('Harbor Coffee', 'accounts@harborcoffee.example'),
  ('Northline Supply', 'billing@northline.example'),
  ('Paper & Pine', 'hello@paperandpine.example'),
  ('Kestrel Cycles', 'finance@kestrel.example');

insert into payments (customer_id, amount_cents, reference, status, idempotency_key, provider_ref, version, created_at) values
  (1, 24900, 'Invoice 1041', 'paid', 'seed-1', 'ch_seed1', 2, now() - interval '3 days'),
  (2, 118000, 'Invoice 1042', 'paid', 'seed-2', 'ch_seed2', 2, now() - interval '2 days'),
  (3, 5600, 'Invoice 1043', 'refunded', 'seed-3', 'ch_seed3', 4, now() - interval '2 days'),
  (4, 73250, 'Invoice 1044', 'paid', 'seed-4', 'ch_seed4', 2, now() - interval '1 day');

insert into jobs (payment_id, kind, state, attempts, run_at, trace_id)
  select id, 'charge', 'done', 1, created_at, 'seed' from payments;
insert into jobs (payment_id, kind, state, attempts, run_at, trace_id)
  select id, 'refund', 'done', 1, created_at + interval '1 hour', 'seed' from payments where status = 'refunded';

insert into payment_events (payment_id, type, detail, created_at)
  select id, 'created', null, created_at from payments
  union all select id, 'paid', provider_ref, created_at + interval '1 second' from payments
  union all select id, 'refunded', null, created_at + interval '1 hour' from payments where status = 'refunded';
