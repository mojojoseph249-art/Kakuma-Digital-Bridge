
create type public.app_role as enum ('freelancer','client','admin');
create type public.lang as enum ('en','sw','so');
create type public.skill_cat as enum ('data_annotation','transcription','coding','graphic_design');
create type public.hub as enum ('SIR','JRS','Other');
create type public.verif_status as enum ('pending','verified','rejected');
create type public.task_status as enum ('open','in_progress','under_review','completed');
create type public.review_status as enum ('submitted','revision_requested','approved');
create type public.payout_status as enum ('pending','paid');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  preferred_language public.lang not null default 'en',
  mpesa_phone text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Own roles readable" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

create policy "Profile select" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));
create policy "Profile insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := coalesce(new.raw_user_meta_data->>'role','freelancer');
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)));
  if r not in ('freelancer','client') then r := 'freelancer'; end if;
  insert into public.user_roles (user_id, role) values (new.id, r::public.app_role);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.freelancer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  display_name text not null,
  headline text not null,
  bio text not null,
  skill_category public.skill_cat not null,
  skills_list text not null default '',
  training_hub public.hub not null,
  hub_reference_id text not null default '',
  verification_status public.verif_status not null default 'pending',
  rate_usd numeric not null,
  portfolio_url text,
  audio_intro_url text,
  is_available boolean not null default true,
  completed_count int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.freelancer_profiles to anon;
grant select, insert, update on public.freelancer_profiles to authenticated;
grant all on public.freelancer_profiles to service_role;
alter table public.freelancer_profiles enable row level security;
create policy "Verified public" on public.freelancer_profiles for select to anon using (verification_status = 'verified');
create policy "FP select" on public.freelancer_profiles for select to authenticated
  using (verification_status = 'verified' or user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));
create policy "FP insert" on public.freelancer_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and verification_status = 'pending');
create policy "FP update" on public.freelancer_profiles for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')))
  with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

-- freelancers can't self-verify
create or replace function public.guard_verification() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(),'admin') then
    if tg_op = 'UPDATE' then
      new.verification_status := case when old.verification_status = 'rejected' then 'pending' else old.verification_status end;
      new.completed_count := old.completed_count;
    else
      new.verification_status := 'pending';
    end if;
  end if;
  return new;
end $$;
create trigger fp_guard before insert or update on public.freelancer_profiles
  for each row execute function public.guard_verification();

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null,
  assigned_freelancer_id uuid,
  title text not null,
  description text not null,
  acceptance_criteria text not null default '',
  category public.skill_cat not null,
  budget_usd numeric not null,
  deadline date not null,
  audio_guide_url text,
  low_bandwidth boolean not null default true,
  status public.task_status not null default 'open',
  created_at timestamptz not null default now()
);
create index tasks_client_idx on public.tasks (client_id);
create index tasks_assigned_idx on public.tasks (assigned_freelancer_id);
grant select on public.tasks to anon;
grant select, insert, update, delete on public.tasks to authenticated;
grant all on public.tasks to service_role;
alter table public.tasks enable row level security;
create policy "Open tasks public" on public.tasks for select to anon using (status = 'open');
create policy "Task select" on public.tasks for select to authenticated
  using (status = 'open' or client_id = (select auth.uid()) or assigned_freelancer_id = (select auth.uid())
    or (select public.has_role((select auth.uid()),'admin')));
create policy "Task insert" on public.tasks for insert to authenticated
  with check (client_id = (select auth.uid()) and ((select public.has_role((select auth.uid()),'client')) or (select public.has_role((select auth.uid()),'admin'))));
create policy "Task update" on public.tasks for update to authenticated
  using (client_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')))
  with check (client_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));
create policy "Task delete" on public.tasks for delete to authenticated
  using (client_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

create table public.task_applications (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  freelancer_id uuid not null,
  freelancer_name text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (task_id, freelancer_id)
);
create index ta_freelancer_idx on public.task_applications (freelancer_id);
grant select, insert, delete on public.task_applications to authenticated;
grant all on public.task_applications to service_role;
alter table public.task_applications enable row level security;
create policy "App select" on public.task_applications for select to authenticated
  using (freelancer_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin'))
    or task_id in (select id from public.tasks where client_id = (select auth.uid())));
create policy "App insert" on public.task_applications for insert to authenticated
  with check (freelancer_id = (select auth.uid()) and exists (
    select 1 from public.freelancer_profiles f where f.user_id = (select auth.uid()) and f.verification_status = 'verified'));
create policy "App delete" on public.task_applications for delete to authenticated
  using (freelancer_id = (select auth.uid()));

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  freelancer_id uuid not null,
  submission_text text not null,
  deliverable_link text,
  notes text,
  review_status public.review_status not null default 'submitted',
  reviewer_notes text,
  submitted_at timestamptz not null default now()
);
create index sub_task_idx on public.submissions (task_id);
create index sub_freelancer_idx on public.submissions (freelancer_id);
grant select, insert, update on public.submissions to authenticated;
grant all on public.submissions to service_role;
alter table public.submissions enable row level security;
create policy "Sub select" on public.submissions for select to authenticated
  using (freelancer_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin'))
    or task_id in (select id from public.tasks where client_id = (select auth.uid())));
create policy "Sub insert" on public.submissions for insert to authenticated
  with check (freelancer_id = (select auth.uid()) and review_status = 'submitted' and
    task_id in (select id from public.tasks where assigned_freelancer_id = (select auth.uid())));
create policy "Sub update" on public.submissions for update to authenticated
  using ((select public.has_role((select auth.uid()),'admin')) or task_id in (select id from public.tasks where client_id = (select auth.uid())))
  with check ((select public.has_role((select auth.uid()),'admin')) or task_id in (select id from public.tasks where client_id = (select auth.uid())));

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  freelancer_id uuid not null,
  amount_usd numeric not null,
  amount_kes numeric not null,
  mpesa_phone text not null default '',
  mpesa_reference text,
  status public.payout_status not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index pay_freelancer_idx on public.payouts (freelancer_id, created_at desc);
grant select, update on public.payouts to authenticated;
grant all on public.payouts to service_role;
alter table public.payouts enable row level security;
create policy "Pay select" on public.payouts for select to authenticated
  using (freelancer_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));
create policy "Pay update" on public.payouts for update to authenticated
  using ((select public.has_role((select auth.uid()),'admin'))) with check ((select public.has_role((select auth.uid()),'admin')));

-- submission inserted -> task under_review
create or replace function public.on_submission_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.tasks set status = 'under_review' where id = new.task_id;
  return new;
end $$;
create trigger sub_inserted after insert on public.submissions for each row execute function public.on_submission_insert();

-- review -> complete task + payout, or back to in_progress
create or replace function public.on_submission_review() returns trigger
language plpgsql security definer set search_path = public as $$
declare t public.tasks; phone text;
begin
  if new.review_status = old.review_status then return new; end if;
  select * into t from public.tasks where id = new.task_id;
  if new.review_status = 'approved' then
    update public.tasks set status = 'completed' where id = t.id;
    select mpesa_phone into phone from public.profiles where id = new.freelancer_id;
    insert into public.payouts (task_id, freelancer_id, amount_usd, amount_kes, mpesa_phone)
      values (t.id, new.freelancer_id, t.budget_usd, round(t.budget_usd * 129), coalesce(phone,''));
    update public.freelancer_profiles set completed_count = completed_count + 1 where user_id = new.freelancer_id;
  elsif new.review_status = 'revision_requested' then
    update public.tasks set status = 'in_progress' where id = t.id;
  end if;
  return new;
end $$;
create trigger sub_reviewed after update on public.submissions for each row execute function public.on_submission_review();
