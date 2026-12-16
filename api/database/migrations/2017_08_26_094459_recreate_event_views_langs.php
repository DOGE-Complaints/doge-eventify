<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateEventViewsLangs extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::transaction(function () {
            DB::unprepared("DROP VIEW IF EXISTS event_views;");
            DB::unprepared("
                CREATE OR REPLACE VIEW event_views AS
                WITH
                LLS AS (
                    SELECT event_id,
                        jsonb_object_agg(locale, title) AS title,
                        jsonb_object_agg(locale, description) AS description,
                        tsvector_agg(lexemes) as lexemes
                    FROM events_lls GROUP BY event_id
                ),
                O AS (
                    WITH O_LLS AS (
                        SELECT organiser_id,
                            jsonb_object_agg(locale, title) AS title,
                            jsonb_object_agg(locale, description) AS description,
                            tsvector_agg(title_lexemes) as title_lexemes,
                            tsvector_agg(description_lexemes) as description_lexemes
                        FROM organisers_lls
                        GROUP BY organiser_id
                    )
                    SELECT o.id AS organiser_id,
                        tsvector_agg(O_LLS.title_lexemes) AS title_lexemes,
                        tsvector_agg(O_LLS.description_lexemes) AS description_lexemes,
                        jsonb_build_object(
                            'title', O_LLS.title,
                            'description', O_LLS.description,
                            'name', o.name,
                            'alias', o.alias,
                            'activity_types', o.activity_types,
                            'languages', o.languages,
                            'cover_media_id', o.cover_media_id,
                            'published', o.published,
                            'status', o.status
                        ) AS organiser
                    FROM organisers AS o
                    LEFT JOIN O_LLS ON organiser_id = o.id
                    GROUP BY o.id, O_LLS.title, O_LLS.description
                ),
                M AS (
                    SELECT event_media.event_id,
                       '/'||concat_ws('/', disk, model_type, model_id, media.id, 'conversions')||'{{size}}.jpg' AS cover
                    FROM media
                    JOIN event_media ON media.id = event_media.media_id
                    JOIN events ON events.id = event_media.event_id
                    WHERE media.id = events.cover_media_id
                ),
                T AS (
                    WITH T_LLS AS (
                        SELECT tag_id, jsonb_object_agg(locale, title) AS title
                        FROM tags_lls
                        GROUP BY tag_id
                    )
                    SELECT event_tag.event_id, jsonb_object_agg(
                        tags.id, jsonb_build_object('title', T_LLS.title)
                    ) as tags
                    FROM tags
                    JOIN event_tag ON tags.id = event_tag.tag_id
                    JOIN T_LLS ON tags.id = T_LLS.tag_id
                    GROUP BY event_tag.event_id
                ),
                R AS (
                    SELECT avg(vote) AS rating, voteable_id as event_id
                    FROM votes
                    WHERE voteable_id IS NOT NULL AND voteable_type = 'events'
                    GROUP BY voteable_id
                ),
                MM AS (
                    SELECT event_id,
                        MIN(ei.date) AS date_min,
                        MAX(ei.date) AS date_max
                    FROM event_instances AS ei
                    WHERE ei.date IS NOT NULL
                    GROUP BY event_id
                ),
                U AS (
                    SELECT id, jsonb_build_object(
                        'name', name,
                        'email', email,
                        'interface_language', interface_language,
                        'languages', languages
                    ) AS usr
                    FROM users
                ),
                L AS (
                    SELECT ei.event_id,
                        jsonb_object_agg(DISTINCT ct.id, ct.title) AS cities,
                        jsonb_object_agg(DISTINCT cn.id, cn.title) AS countries
                    FROM event_instances AS ei
                    JOIN locations AS l ON l.id = ei.location_id
                    JOIN addresses AS a ON a.id = l.address_id
                    JOIN cities AS ct ON ct.id = a.city_id
                    JOIN countries as cn ON cn.id = ct.country_id
                    GROUP BY ei.event_id
                ),
                 H AS (
                    WITH H_LLS AS (
                        SELECT holiday_break_id, jsonb_object_agg(locale, title) AS title
                        FROM holiday_breaks_lls GROUP BY holiday_break_id
                    )
                    SELECT e_hb.event_id, jsonb_agg(jsonb_build_object(
                        'id', hb.id,
                        'title', H_LLS.title,
                        'from_date', hb.from_date,
                        'to_date', hb.to_date
                    )) AS holiday_breaks
                    FROM holiday_breaks AS hb
                    JOIN event_holiday_break AS e_hb ON hb.id = e_hb.holiday_break_id
                    JOIN H_LLS ON hb.id = H_LLS.holiday_break_id
                    GROUP BY e_hb.event_id
                ),
                LNG AS (
                    SELECT event_id, jsonb_agg(locale) AS locales
                    FROM events_lls
                    GROUP BY event_id
                )
                SELECT
                    e.id, LLS.title, e.organiser_id, O.organiser,
                    L.cities, L.countries, H.holiday_breaks,
                    e.date_from, MM.date_min, e.date_to, MM.date_max,
                    e.format, e.age_categories, e.age_from, e.age_to,
                    LNG.locales AS languages, e.scheduling_type, e.adult_presence,
                    e.published, e.status, M.cover, T.tags, e.is_free_event,
                    e.created_at::DATE, e.created_by, e.updated_at::DATE, e.updated_by,
                    u.usr AS creator, c.usr AS editor,
                    LLS.lexemes as _txsearch,
                    R.rating
                FROM events AS e
                    JOIN U AS u ON e.created_by = u.id
                    LEFT JOIN LNG ON LNG.event_id = e.id
                    LEFT JOIN U AS c ON e.updated_by = c.id
                    LEFT JOIN O   ON O.organiser_id = e.organiser_id
                    LEFT JOIN LLS ON LLS.event_id = e.id
                    LEFT JOIN MM  ON MM.event_id = e.id
                    LEFT JOIN M   ON M.event_id = e.id
                    LEFT JOIN T   ON T.event_id = e.id
                    LEFT JOIN L ON L.event_id = e.id
                    LEFT JOIN R ON R.event_id = e.id
                    LEFT JOIN H ON H.event_id = e.id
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
            DB::unprepared("DROP VIEW IF EXISTS event_views;");
        });
    }
}
