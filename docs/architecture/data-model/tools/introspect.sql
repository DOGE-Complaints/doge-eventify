-- Introspect the Eventify schema straight from PostgreSQL catalogs (no PHP involved).
-- Usage: psql -h localhost -p 55433 -U eventify eventify -At -f introspect.sql > schema.json
-- Output: one JSON document with tables, columns, keys, foreign keys, enums, views, functions, triggers.
with
tbl as (
  select c.oid, c.relname
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r'
),
cols as (
  select a.attrelid, json_agg(json_build_object(
           'name', a.attname,
           'type', format_type(a.atttypid, a.atttypmod),
           'not_null', a.attnotnull,
           'default', pg_get_expr(d.adbin, d.adrelid),
           'is_enum', t.typtype = 'e'
         ) order by a.attnum) as columns
  from pg_attribute a
  join pg_type t on t.oid = a.atttypid
  left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
  where a.attnum > 0 and not a.attisdropped and a.attrelid in (select oid from tbl)
  group by a.attrelid
),
cons as (
  select con.conrelid, json_agg(json_build_object(
           'name', con.conname,
           'type', con.contype,             -- p primary, f foreign, u unique, c check
           'columns', (select json_agg(att.attname order by k.ord)
                       from unnest(con.conkey) with ordinality k(attnum, ord)
                       join pg_attribute att on att.attrelid = con.conrelid and att.attnum = k.attnum),
           'ref_table', case when con.contype = 'f' then con.confrelid::regclass::text end,
           'ref_columns', case when con.contype = 'f' then
                       (select json_agg(att.attname order by k.ord)
                        from unnest(con.confkey) with ordinality k(attnum, ord)
                        join pg_attribute att on att.attrelid = con.confrelid and att.attnum = k.attnum) end,
           'on_delete', case when con.contype = 'f' then con.confdeltype end,  -- a no action, r restrict, c cascade, n set null, d set default
           'definition', pg_get_constraintdef(con.oid)
         ) order by con.contype, con.conname) as constraints
  from pg_constraint con
  where con.conrelid in (select oid from tbl)
  group by con.conrelid
),
idx as (
  select i.indrelid, json_agg(pg_get_indexdef(i.indexrelid) order by 1) as indexes
  from pg_index i where i.indrelid in (select oid from tbl) and not i.indisprimary
  group by i.indrelid
)
select json_build_object(
  'tables', (select json_agg(json_build_object(
                'name', tbl.relname,
                'comment', obj_description(tbl.oid, 'pg_class'),
                'columns', cols.columns,
                'constraints', coalesce(cons.constraints, '[]'::json),
                'indexes', coalesce(idx.indexes, '[]'::json)
              ) order by tbl.relname)
             from tbl left join cols on cols.attrelid = tbl.oid
                      left join cons on cons.conrelid = tbl.oid
                      left join idx on idx.indrelid = tbl.oid),
  'enums', (select json_agg(json_build_object('name', t.typname,
                'labels', (select json_agg(e.enumlabel order by e.enumsortorder) from pg_enum e where e.enumtypid = t.oid)))
            from pg_type t join pg_namespace n on n.oid = t.typnamespace
            where n.nspname = 'public' and t.typtype = 'e'),
  'composite_types', (select json_agg(t.typname)
            from pg_type t join pg_namespace n on n.oid = t.typnamespace join pg_class c on c.oid = t.typrelid
            where n.nspname = 'public' and t.typtype = 'c' and c.relkind = 'c'),
  'views', (select json_agg(json_build_object('name', c.relname, 'definition', pg_get_viewdef(c.oid, true)) order by c.relname)
            from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and c.relkind in ('v','m')),
  'functions', (select json_agg(json_build_object('name', p.proname,
                'args', pg_get_function_arguments(p.oid),
                'returns', pg_get_function_result(p.oid),
                'language', l.lanname,
                'source', p.prosrc) order by p.proname)
            from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_language l on l.oid = p.prolang
            where n.nspname = 'public'),
  'triggers', (select json_agg(json_build_object('table', c.relname, 'name', tg.tgname,
                'definition', pg_get_triggerdef(tg.oid)) order by c.relname, tg.tgname)
            from pg_trigger tg join pg_class c on c.oid = tg.tgrelid join pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and not tg.tgisinternal)
);
