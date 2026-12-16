<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateLocatedEventViewsAddSlug extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::transaction(function () {
            DB::unprepared("DROP VIEW IF EXISTS located_event_views;");
            DB::unprepared("
                CREATE OR REPLACE VIEW located_event_views AS
                WITH P AS (
                    WITH PL_LLS AS (
                        SELECT place_id,
                            jsonb_object_agg(locale, title) AS title,
                            jsonb_object_agg(locale, description) AS description
                        FROM places_lls
                        GROUP BY place_id
                    )
                    SELECT id as place_id, jsonb_build_object(
                        'id', p.id,
                        'title', PL_LLS.title,
                        'description', PL_LLS.description
                    ) AS place
                    FROM places AS p
                    LEFT JOIN PL_LLS on place_id = p.id
                )
                SELECT DISTINCT l.id as location_id, P.place,
                    a.address, a.point[0]::float AS lat, a.point[1]::float AS lng,
                    ev.id as event_id, ev.slug, ev.title, ev.description, ev.organiser_id, ev.organiser,
                    ev.cities, ev.countries, ev.holiday_breaks,
                    ev.date_from, ev.date_min, ev.date_to, ev.date_max,
                    ev.format_id, ev.age_categories, ev.age_from, ev.age_to,
                    ev.languages, ev.scheduling_type, ev.adult_presence,
                    ev.published, ev.status, ev.cover, ev.tags, ev.is_free_event,
                    ev.created_at, ev.created_by, ev.updated_at, ev.updated_by,
                    ev.creator, ev.editor, ev.rating, ev._txsearch, ev.demo_lang
                FROM event_views AS ev
                JOIN event_instances AS ei ON ev.id = ei.event_id
                LEFT JOIN locations AS l ON l.id = ei.location_id
                LEFT JOIN addresses AS a ON a.id = l.address_id
                LEFT JOIN P ON P.place_id = l.place_id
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
        DB::unprepared("DROP VIEW IF EXISTS located_event_views;");
    }
}
