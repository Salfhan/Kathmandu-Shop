-- Database-backed promo codes and auditable usage for Kathmandu Shop.
-- Apply once in the Supabase SQL Editor after 202611260001_shop_operations.sql.

create table if not exists public.shop_promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(btrim(code)) and code ~ '^[A-Z0-9_-]{3,32}$'),
  discount_type text not null check (discount_type in ('percent','fixed')),
  discount_value integer not null check (discount_value > 0 and ((discount_type = 'percent' and discount_value <= 100) or (discount_type = 'fixed' and discount_value <= 500000))),
  active boolean not null default true,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.shop_orders add column if not exists promo_code text;
create table if not exists public.shop_promo_redemptions (
  id uuid primary key default gen_random_uuid(),
  promo_code_id uuid not null references public.shop_promo_codes(id),
  code text not null,
  order_id uuid not null unique references public.shop_orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  minecraft_name text not null,
  product_name text not null,
  discount_amount integer not null check (discount_amount > 0),
  created_at timestamptz not null default now()
);
create index if not exists shop_promo_redemptions_created_idx on public.shop_promo_redemptions(created_at desc);
create index if not exists shop_promo_redemptions_code_idx on public.shop_promo_redemptions(promo_code_id, created_at desc);

alter table public.shop_promo_codes enable row level security;
alter table public.shop_promo_redemptions enable row level security;
drop policy if exists "Staff can view promo codes" on public.shop_promo_codes;
create policy "Staff can view promo codes" on public.shop_promo_codes for select to authenticated using (public.has_shop_role(array['owner','co-owner','admin']));
drop policy if exists "Only owner manages promo codes" on public.shop_promo_codes;
create policy "Only owner manages promo codes" on public.shop_promo_codes for all to authenticated using (public.has_shop_role(array['owner'])) with check (public.has_shop_role(array['owner']));
drop policy if exists "Staff can view promo usage" on public.shop_promo_redemptions;
create policy "Staff can view promo usage" on public.shop_promo_redemptions for select to authenticated using (public.has_shop_role(array['owner','co-owner','admin']));
grant select on public.shop_promo_codes, public.shop_promo_redemptions to authenticated;
grant insert, update, delete on public.shop_promo_codes to authenticated;

create or replace function public.shop_create_order(p_product_id uuid, p_edition text, p_minecraft_name text, p_quantity integer, p_promo_code text default '')
returns jsonb language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_product public.shop_products%rowtype;
  v_wallet public.kc_wallets%rowtype;
  v_promo public.shop_promo_codes%rowtype;
  v_subtotal bigint;
  v_discount bigint := 0;
  v_total bigint;
  v_balance bigint;
  v_order public.shop_orders%rowtype;
  v_code text := upper(btrim(coalesce(p_promo_code, '')));
begin
  if v_user is null then raise exception 'Sign in before purchasing'; end if;
  if p_edition not in ('Java','Bedrock') then raise exception 'Choose Java or Bedrock'; end if;
  if (p_edition = 'Java' and coalesce(p_minecraft_name,'') !~ '^[A-Za-z0-9_]{3,16}$')
     or (p_edition = 'Bedrock' and coalesce(p_minecraft_name,'') !~ '^[A-Za-z0-9 _-]{3,16}$') then raise exception 'Enter a valid Minecraft username'; end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 10 then raise exception 'Quantity must be between 1 and 10'; end if;
  select * into v_product from public.shop_products where id = p_product_id and active = true;
  if not found then raise exception 'This product is no longer available'; end if;
  v_subtotal := v_product.price::bigint * p_quantity;
  if v_code <> '' then
    select * into v_promo from public.shop_promo_codes where code = v_code for update;
    if not found or not v_promo.active then raise exception 'Invalid or inactive promo code'; end if;
    if v_promo.expires_at is not null and v_promo.expires_at <= now() then raise exception 'This promo code has expired'; end if;
    if v_promo.max_uses is not null and v_promo.uses_count >= v_promo.max_uses then raise exception 'This promo code has reached its usage limit'; end if;
    if v_promo.discount_type = 'percent' then v_discount := round(v_subtotal * v_promo.discount_value / 100.0);
    else v_discount := least(v_subtotal, v_promo.discount_value); end if;
  end if;
  v_total := greatest(0, v_subtotal - v_discount);
  insert into public.kc_wallets(user_id, balance) values (v_user, 0) on conflict (user_id) do nothing;
  select * into v_wallet from public.kc_wallets where user_id = v_user for update;
  if v_wallet.balance < v_total then raise exception 'Not enough Kathamandian Coins. Please top up your wallet first.'; end if;
  v_balance := v_wallet.balance - v_total;
  update public.kc_wallets set balance = v_balance, updated_at = now() where user_id = v_user;
  insert into public.shop_orders(user_id, edition, minecraft_name, product_id, product_name, quantity, unit_price, subtotal, discount_amount, total, currency, status, promo_code)
  values (v_user, p_edition, btrim(p_minecraft_name), v_product.id, v_product.name, p_quantity, v_product.price, v_subtotal, v_discount, v_total, 'KC', 'payment_verified', nullif(v_code,'')) returning * into v_order;
  insert into public.kc_transactions(user_id, kind, amount, balance_after, description) values (v_user, 'purchase', -v_total, v_balance, 'Purchase: ' || v_product.name);
  if v_code <> '' and v_discount > 0 then
    update public.shop_promo_codes set uses_count = uses_count + 1 where id = v_promo.id;
    insert into public.shop_promo_redemptions(promo_code_id, code, order_id, user_id, minecraft_name, product_name, discount_amount)
    values (v_promo.id, v_code, v_order.id, v_user, btrim(p_minecraft_name), v_product.name, v_discount);
  end if;
  return jsonb_build_object('order', jsonb_build_object('id', v_order.id, 'edition', v_order.edition, 'minecraftName', v_order.minecraft_name, 'productName', v_order.product_name, 'quantity', v_order.quantity, 'total', v_order.total, 'discountAmount', v_order.discount_amount, 'promoCode', v_order.promo_code, 'currency', v_order.currency, 'status', v_order.status, 'createdAt', v_order.created_at), 'walletBalance', v_balance);
end;
$$;
revoke all on function public.shop_create_order(uuid,text,text,integer,text) from public;
grant execute on function public.shop_create_order(uuid,text,text,integer,text) to authenticated;
