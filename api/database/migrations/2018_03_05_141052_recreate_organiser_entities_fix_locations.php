<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateOrganiserEntitiesFixLocations extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::transaction(function () {
            DB::unprepared("
                DROP VIEW IF EXISTS organiser_entities_views;
                CREATE OR REPLACE VIEW organiser_entities_views AS
                WITH L AS (
                    SELECT jsonb_array_elements(languages) as languages, organiser_id
                    FROM events
                    GROUP BY languages, organiser_id
                ),
                AC AS (
                    SELECT jsonb_array_elements(age_categories) as age_categories, organiser_id
                    FROM events
                    GROUP BY age_categories, organiser_id
                ),
                T AS (
                    WITH T_LLS AS (
                        SELECT tag_id, jsonb_object_agg(locale, title) AS title
                        FROM tags_lls GROUP BY tag_id
                    )
                    SELECT DISTINCT e.organiser_id, jsonb_build_object(
                        'id', t.id,
                        'title', T_LLS.title
                    ) AS tags, t.id AS tag_id
                    FROM events AS e
                    JOIN event_tag AS et ON et.event_id = e.id
                    JOIN tags AS t ON et.tag_id = t.id
                    JOIN T_LLS ON T_LLS.tag_id = t.id
                    GROUP BY t.id, T_LLS.title, organiser_id
                ),
                F AS (
                    WITH F_LLS AS (
                        SELECT format_id, jsonb_object_agg(locale, title) AS title
                        FROM formats_lls GROUP BY format_id
                    )
                    SELECT DISTINCT e.organiser_id, jsonb_build_object(
                        'id', f.id,
                        'title', F_LLS.title
                    ) AS formats, f.id AS format_id
                    FROM events AS e
                    JOIN formats AS f ON e.format_id = f.id
                    JOIN F_LLS ON F_LLS.format_id = f.id
                    GROUP BY f.id, F_LLS.title, organiser_id
                ),
                LC AS (
                    WITH L_LLS AS (
                        SELECT location_id, jsonb_object_agg(locale, title) AS title
                        FROM locations_lls GROUP BY location_id
                    )
                    SELECT DISTINCT o.id as organiser_id, jsonb_build_object(
                        'id', l.id,
                        'title', L_LLS.title
                    ) AS locations, l.id AS location_id
                    FROM organisers AS o
                    LEFT JOIN locations AS l ON o.id = l.organiser_id
                    LEFT JOIN L_LLS ON L_LLS.location_id = l.id
                    GROUP BY l.id, L_LLS.title, o.id
                ),
                H AS (
                    WITH H_LLS AS (
                        SELECT holiday_break_id, jsonb_object_agg(locale, title) AS title
                        FROM holiday_breaks_lls GROUP BY holiday_break_id
                    )
                    SELECT DISTINCT h.organiser_id, jsonb_build_object(
                        'id', h.id,
                        'title', H_LLS.title,
                        'from_date', h.from_date,
                        'to_date', h.to_date
                    ) AS holiday_breaks, h.id AS holiday_break_id
                    FROM holiday_breaks AS h
                    JOIN H_LLS ON H_LLS.holiday_break_id = h.id
                    GROUP BY h.id, H_LLS.title, organiser_id
                )
                SELECT o.id as organiser_id,
                    COALESCE(jsonb_object_agg(F.format_id, F.formats) FILTER (WHERE F.formats IS NOT NULL), '{}') AS formats,
                    COALESCE(jsonb_object_agg(LC.location_id, LC.locations) FILTER (WHERE LC.locations IS NOT NULL), '{}') AS locations,
                    COALESCE(jsonb_agg(DISTINCT e.scheduling_type) FILTER (WHERE e.scheduling_type IS NOT NULL), '[]') AS scheduling_type,
                    COALESCE(jsonb_agg(DISTINCT L.languages) FILTER (WHERE L.languages IS NOT NULL), '[]') AS languages,
                    COALESCE(jsonb_agg(DISTINCT AC.age_categories) FILTER (WHERE AC.age_categories IS NOT NULL), '[]') AS age_categories,
                    COALESCE(jsonb_object_agg(tag_id, T.tags) FILTER (WHERE T.tags IS NOT NULL), '{}') AS tags,
                    COALESCE(jsonb_agg(DISTINCT H.holiday_breaks) FILTER (WHERE H.holiday_breaks IS NOT NULL), '[]') AS holiday_breaks
                FROM organisers AS o
                LEFT JOIN events AS e ON o.id = e.organiser_id
                LEFT JOIN L ON L.organiser_id = o.id
                LEFT JOIN LC ON LC.organiser_id = o.id
                LEFT JOIN AC ON AC.organiser_id = o.id
                LEFT JOIN T ON T.organiser_id = o.id
                LEFT JOIN F ON F.organiser_id = o.id
                LEFT JOIN H ON H.organiser_id = o.id
                GROUP BY o.id
            ");
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::transaction(function () {
            DB::unprepared("DROP VIEW IF EXISTS organiser_entities_views;");
        });
    }
}
