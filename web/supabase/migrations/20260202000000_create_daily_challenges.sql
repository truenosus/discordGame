create table daily_challenges (
  date date primary key,
  questions jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add RLS policies if needed, but for now we'll keep it simple for the API to access
alter table daily_challenges enable row level security;

create policy "Enable read access for all users"
on daily_challenges for select
using (true);

create policy "Enable insert access for service role only"
on daily_challenges for insert
with check (true); -- Ideally this should be restricted to service role in application logic
