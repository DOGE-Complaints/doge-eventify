<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateOrganiserEntitiesView extends Migration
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
            )
            SELECT e.organiser_id,
                jsonb_agg(DISTINCT e.format) FILTER (WHERE e.format IS NOT NULL) AS format,
                jsonb_agg(DISTINCT e.scheduling_type) FILTER (WHERE e.scheduling_type IS NOT NULL) AS scheduling_type,
                jsonb_agg(DISTINCT L.languages) FILTER (WHERE L.languages IS NOT NULL) AS languages,
                jsonb_agg(DISTINCT AC.age_categories) FILTER (WHERE AC.age_categories IS NOT NULL) AS age_categories,
                jsonb_object_agg(tag_id, T.tags) AS tags
            FROM events AS e
            LEFT JOIN L ON L.organiser_id = e.organiser_id
            LEFT JOIN AC ON AC.organiser_id = e.organiser_id
            LEFT JOIN T ON T.organiser_id = e.organiser_id
            GROUP BY e.organiser_id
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
