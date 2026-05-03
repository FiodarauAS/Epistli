-- Run this in Supabase → SQL Editor
-- Atomically checks and deducts 1 credit, or allows if subscription is active.
-- Returns true if analysis is allowed, false if no credits.

create or replace function public.use_credit(p_user_id uuid)
returns boolean language plpgsql security definer as $$
declare
  v_has_sub boolean := false;
begin
  -- Check active subscription
  select (status = 'active' and current_period_end > now())
  into v_has_sub
  from public.subscriptions
  where user_id = p_user_id;

  if v_has_sub then
    -- Subscription active — record usage but don't deduct
    update public.user_credits
    set total_used = total_used + 1, updated_at = now()
    where user_id = p_user_id;
    return true;
  end if;

  -- Deduct 1 credit atomically (only if balance > 0)
  update public.user_credits
  set balance = balance - 1,
      total_used = total_used + 1,
      updated_at = now()
  where user_id = p_user_id and balance > 0;

  return found;
end;
$$;
