-- Introspect the hub schema from PostgreSQL catalogs.
-- Usage: psql -At -f tools/introspect.sql > schema.json   (against a database where schema.sql was applied)
-- Output: one JSON document with the tables of the hub's domain schemas: columns, constraints, indexes,
-- row level security flag, triggers and functions.
with
sch as (
  select unnest(array['party', 'place', 'media', 'offering', 'pricing', 'taxonomy', 'sync',
                      'governance', 'participant', 'federation', 'search']) as nspname
),
tbl as (
  select c.oid, n.nspname, c.relname, c.relrowsecurity
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname in (select nspname from sch) and c.relkind = 'r'
),
cols as (
  select a.attrelid, json_agg(json_build_object(
           'name', a.attname,
           'type', format_type(a.atttypid, a.atttypmod),
           'not_null', a.attnotnull,
           'default', pg_get_expr(d.adbin, d.adrelid),
           'generated', a.attgenerated <> ''
         ) order by a.attnum) as columns
  from pg_attribute a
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
           'ref_table', case when con.contype = 'f' then
                       (select n.nspname || '.' || c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
                        where c.oid = con.confrelid) end,
           'ref_columns', case when con.contype = 'f' then
                       (select json_agg(att.attname order by k.ord)
                        from unnest(con.confkey) with ordinality k(attnum, ord)
                        join pg_attribute att on att.attrelid = con.confrelid and att.attnum = k.attnum) end,
           'on_delete', case when con.contype = 'f' then con.confdeltype end,
           'definition', pg_get_constraintdef(con.oid)
         ) order by con.contype, con.conname) as constraints
  from pg_constraint con
  where con.conrelid in (select oid from tbl)
  group by con.conrelid
),
idx as (
  select i.indrelid, json_agg(json_build_object('name', ic.relname, 'definition', pg_get_indexdef(i.indexrelid),
                                                'unique', i.indisunique) order by ic.relname) as indexes
  from pg_index i join pg_class ic on ic.oid = i.indexrelid
  where i.indrelid in (select oid from tbl) and not i.indisprimary
  group by i.indrelid
),
trg as (
  select tg.tgrelid, json_agg(json_build_object('name', tg.tgname, 'function', p.proname) order by tg.tgname) as triggers
  from pg_trigger tg join pg_proc p on p.oid = tg.tgfoid
  where tg.tgrelid in (select oid from tbl) and not tg.tgisinternal
  group by tg.tgrelid
)
select json_build_object(
  'tables', (select json_agg(json_build_object(
                'schema', tbl.nspname,
                'name', tbl.relname,
                'rls', tbl.relrowsecurity,
                'comment', obj_description(tbl.oid, 'pg_class'),
                'columns', cols.columns,
                'constraints', coalesce(cons.constraints, '[]'::json),
                'indexes', coalesce(idx.indexes, '[]'::json),
                'triggers', coalesce(trg.triggers, '[]'::json)
              ) order by tbl.nspname, tbl.relname)
             from tbl left join cols on cols.attrelid = tbl.oid
                      left join cons on cons.conrelid = tbl.oid
                      left join idx on idx.indrelid = tbl.oid
                      left join trg on trg.tgrelid = tbl.oid),
  'functions', (select json_agg(json_build_object('schema', n.nspname, 'name', p.proname,
                'args', pg_get_function_arguments(p.oid), 'returns', pg_get_function_result(p.oid),
                'volatility', p.provolatile) order by n.nspname, p.proname)
            from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname in (select nspname from sch union select 'util'))
);
