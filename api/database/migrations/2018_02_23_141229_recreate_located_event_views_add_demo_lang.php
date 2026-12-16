<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateLocatedEventViewsAddDemoLang extends Migration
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
                SELECT DISTINCT l.id as location_id,
                    a.address, a.point[0]::float AS lat, a.point[1]::float AS lng,
                    ev.id as event_id, ev.title, ev.organiser_id, ev.organiser,
                    ev.cities, ev.regions, ev.countries, ev.holiday_breaks,
                    ev.date_from, ev.date_min, ev.date_to, ev.date_max,
                    ev.format_id, ev.age_categories, ev.age_from, ev.age_to,
                    ev.languages, ev.scheduling_type, ev.adult_presence,
                    ev.published, ev.status, ev.cover, ev.tags, ev.is_free_event,
                    ev.created_at, ev.created_by, ev.updated_at, ev.updated_by,
                    ev.creator, ev.editor, ev.rating, ev._txsearch, ev.demo_lang
                FROM event_views AS ev
                JOIN event_instances AS ei ON ev.id = ei.event_id
                JOIN locations  AS l ON l.id = ei.location_id
                JOIN addresses  AS a ON a.id = l.address_id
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
