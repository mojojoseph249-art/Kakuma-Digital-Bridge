create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := coalesce(new.raw_user_meta_data->>'role','');
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)));
  if r in ('freelancer','client') then
    insert into public.user_roles (user_id, role) values (new.id, r::public.app_role);
  end if;
  return new;
end $$;

create or replace function public.complete_signup_role(_role public.app_role)
returns public.app_role
language plpgsql security definer set search_path = public as $$
declare existing_role public.app_role;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select r.role into existing_role from public.user_roles r
    where r.user_id = auth.uid()
    order by case r.role when 'admin' then 0 when 'client' then 1 else 2 end
    limit 1;
  if found then return existing_role; end if;
  if _role not in ('freelancer','client') then raise exception 'Choose freelancer or client'; end if;
  insert into public.user_roles (user_id, role) values (auth.uid(), _role);
  return _role;
end $$;
revoke execute on function public.complete_signup_role(public.app_role) from public, anon;
grant execute on function public.complete_signup_role(public.app_role) to authenticated, service_role;

create view public.verified_talent as
select id, display_name, headline, bio, skill_category, skills_list, training_hub,
       verification_status, rate_usd, portfolio_url, audio_intro_url, is_available,
       completed_count, created_at
from public.freelancer_profiles
where verification_status = 'verified';
grant select on public.verified_talent to anon, authenticated;
grant all on public.verified_talent to service_role;
revoke select on public.freelancer_profiles from anon;
drop policy "Verified public" on public.freelancer_profiles;
drop policy "FP select" on public.freelancer_profiles;
create policy "FP select" on public.freelancer_profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()),'admin')));

drop policy "App insert" on public.task_applications;
create policy "App insert" on public.task_applications for insert to authenticated
  with check (
    freelancer_id = (select auth.uid())
    and (select public.has_role((select auth.uid()),'freelancer'))
    and exists (
      select 1 from public.freelancer_profiles f
      where f.user_id = (select auth.uid()) and f.verification_status = 'verified'
    )
    and exists (
      select 1 from public.tasks t
      where t.id = task_id and t.status = 'open'
    )
  );

drop policy "Sub insert" on public.submissions;
create policy "Sub insert" on public.submissions for insert to authenticated
  with check (
    freelancer_id = (select auth.uid())
    and review_status = 'submitted'
    and task_id in (
      select id from public.tasks
      where assigned_freelancer_id = (select auth.uid()) and status = 'in_progress'
    )
  );

create or replace function public.guard_submission_review() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.task_id is distinct from old.task_id
     or new.freelancer_id is distinct from old.freelancer_id
     or new.submission_text is distinct from old.submission_text
     or new.deliverable_link is distinct from old.deliverable_link
     or new.notes is distinct from old.notes then
    raise exception 'Reviewers cannot change the submitted work';
  end if;
  if new.review_status is distinct from old.review_status then
    if old.review_status <> 'submitted'
       or new.review_status not in ('approved','revision_requested')
       or not exists (select 1 from public.tasks t where t.id = old.task_id and t.status = 'under_review') then
      raise exception 'This submission is not awaiting review';
    end if;
  end if;
  return new;
end $$;
create trigger sub_review_guard before update on public.submissions
  for each row execute function public.guard_submission_review();

alter table public.payouts add constraint payouts_task_unique unique (task_id);

create or replace function public.sync_pending_payout_phone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.payouts set mpesa_phone = coalesce(new.mpesa_phone,'')
    where freelancer_id = new.id and status = 'pending';
  return new;
end $$;
create trigger profile_phone_sync after update of mpesa_phone on public.profiles
  for each row when (new.mpesa_phone is distinct from old.mpesa_phone)
  execute function public.sync_pending_payout_phone();