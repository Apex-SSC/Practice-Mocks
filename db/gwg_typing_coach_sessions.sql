-- Isolated practice telemetry; never used for exam scoring, access, rewards or role grants.
create function mockmint_private.gwg_coach_active_student()
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from mockmint_private.user_roles r
    join auth.users u on u.id=r.user_id
    where r.user_id=auth.uid() and r.role='student' and r.is_active
      and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until <= now())
  ) and not exists (
    select 1 from mockmint_private.user_roles r
    where r.user_id=auth.uid() and r.is_active and r.role <> 'student'
  );
$$;
revoke all on function mockmint_private.gwg_coach_active_student() from public, anon, authenticated;
grant execute on function mockmint_private.gwg_coach_active_student() to authenticated;
create table public.gwg_typing_coach_sessions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null,
  kind text not null check (kind in ('guided','practice','assessment')),
  level smallint not null check(level between 0 and 11),
  next_level smallint not null check(next_level between 0 and 11),
  seconds integer not null check(seconds between 600 and 86400),
  attempts integer not null check(attempts between 0 and 1000000),
  correct integer not null check(correct between 0 and attempts),
  net integer not null check(net between 0 and correct),
  backspaces integer not null check(backspaces between 0 and 1000000),
  accuracy numeric(5,2) not null check(accuracy between 0 and 100),
  recent_accuracy numeric(5,2) not null check(recent_accuracy between 0 and 100),
  wpm numeric(7,2) not null check(wpm between 0 and 2000),
  weak jsonb not null default '{}' check(jsonb_typeof(weak)='object' and octet_length(weak::text)<=2048),
  completed_at timestamptz not null default now(),
  primary key(user_id,id),
  check (abs(accuracy - case when attempts=0 then 0 else 100.0*correct/attempts end)<=0.02),
  check ((kind='guided' and attempts>=30 and accuracy>=80 and recent_accuracy>=80 and next_level=level)
    or (kind='practice' and seconds=900 and abs(next_level-level)<=1)
    or (kind='assessment' and seconds=900 and next_level=level))
);
create index gwg_coach_recent on public.gwg_typing_coach_sessions(user_id,completed_at desc);
alter table public.gwg_typing_coach_sessions enable row level security;
revoke all on public.gwg_typing_coach_sessions from public,anon,authenticated;
grant select on public.gwg_typing_coach_sessions to authenticated;
grant insert(id,kind,level,next_level,seconds,attempts,correct,net,backspaces,accuracy,recent_accuracy,wpm,weak,completed_at) on public.gwg_typing_coach_sessions to authenticated;
create policy gwg_coach_own_read on public.gwg_typing_coach_sessions for select to authenticated
using(user_id=(select auth.uid()) and (select mockmint_private.gwg_coach_active_student()));
create policy gwg_coach_own_insert on public.gwg_typing_coach_sessions for insert to authenticated
with check(user_id=(select auth.uid()) and (select mockmint_private.gwg_coach_active_student())
 and completed_at <= now()+interval '10 minutes');
