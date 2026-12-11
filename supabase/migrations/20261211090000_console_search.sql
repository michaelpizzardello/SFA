-- Fold names the same way as lib/utils/text.js. strpos treats punctuation and
-- wildcard characters literally. The role restriction matches console-only reads.
create or replace function public.fold_console_search(value text)
returns text language sql immutable strict parallel safe
set search_path = ''
as $$
  select regexp_replace(
    replace(replace(replace(replace(
      translate(lower(normalize(value, NFKD)), 'øłđðŋı', 'olddni'),
      'æ', 'ae'), 'œ', 'oe'), 'ß', 'ss'), 'þ', 'th'),
    U&'[\0300-\036F\1AB0-\1AFF\1DC0-\1DFF\20D0-\20FF\FE20-\FE2F]', '', 'g')
$$;

create or replace function public.search_console_exhibitions(needle text)
returns setof public.admin_exhibitions language sql stable security invoker
as $$
  select e.* from public.admin_exhibitions e
  where strpos(public.fold_console_search(e.exhibition_name || ' ' || e.gallery_name), needle) > 0
$$;

create or replace function public.search_console_galleries(needle text)
returns setof public.galleries language sql stable security invoker
as $$
  select g.* from public.galleries g
  where strpos(public.fold_console_search(g.name || ' ' || coalesce(g.precinct, '')), needle) > 0
$$;

revoke all on function public.search_console_exhibitions(text), public.search_console_galleries(text)
  from public, anon, authenticated;
grant execute on function public.search_console_exhibitions(text), public.search_console_galleries(text)
  to service_role;
