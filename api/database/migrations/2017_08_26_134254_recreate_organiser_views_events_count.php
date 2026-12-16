<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateOrganiserViewsEventsCount extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::transaction(function () {
            DB::unprepared("DROP VIEW IF EXISTS organiser_views");
            DB::unprepared("
                CREATE OR REPLACE VIEW organiser_views AS
                WITH
                LLS AS (
                    SELECT organiser_id,
                        jsonb_object_agg(locale, title) AS title,
                        jsonb_object_agg(locale, description) AS description,
                        tsvector_agg(title_lexemes) as title_lexemes,
                        tsvector_agg(description_lexemes) as description_lexemes
                    FROM organisers_lls GROUP BY organiser_id
                ),
                M AS (
                    SELECT organiser_media.organiser_id,
                       '/'||concat_ws('/', disk, model_type, model_id, media.id, 'conversions')||'{{size}}.jpg' AS cover
                    FROM media
                    JOIN organiser_media ON media.id = organiser_media.media_id
                    JOIN organisers ON organisers.id = organiser_media.organiser_id
                    WHERE media.id = organisers.cover_media_id
                ),
                T AS (
                    WITH T_LLS AS (
                        SELECT tag_id, jsonb_object_agg(locale, title) AS title
                        FROM tags_lls
                        GROUP BY tag_id
                    )
                    SELECT organiser_tag.organiser_id, jsonb_object_agg(
                        tags.id, jsonb_build_object('title', T_LLS.title)
                    ) as tags
                    FROM tags
                    JOIN organiser_tag ON tags.id = organiser_tag.tag_id
                    JOIN T_LLS ON tags.id = T_LLS.tag_id
                    GROUP BY organiser_tag.organiser_id
                ),
                L AS (
                    SELECT o.id as organiser_id,
                        jsonb_object_agg(DISTINCT ct.id, ct.title) AS cities,
                        jsonb_object_agg(DISTINCT cn.id, cn.title) AS countries
                    FROM organisers AS o
                    JOIN events AS e ON e.organiser_id = o.id
                    JOIN event_instances AS ei ON ei.event_id = e.id
                    JOIN locations AS l ON l.id = ei.location_id
                    JOIN addresses AS a ON a.id = l.address_id
                    JOIN cities AS ct ON ct.id = a.city_id
                    JOIN countries as cn ON cn.id = ct.country_id
                    GROUP BY o.id
                ),
                R AS (
                    SELECT avg(vote) AS rating, voteable_id as organiser_id
                    FROM votes
                    WHERE voteable_id IS NOT NULL AND voteable_type = 'organisers'
                    GROUP BY voteable_id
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
                US AS (
                    SELECT o.id AS organiser_id,
                    COALESCE(jsonb_object_agg(U.id, U.usr) FILTER (WHERE U.id IS NOT NULL), '{}') AS usrs
                    FROM organisers AS o
                    LEFT JOIN organiser_user AS ou ON ou.organiser_id = o.id
                    LEFT JOIN U ON U.id = ou.user_id
                    GROUP BY o.id
                ),
                E AS (
                    SELECT organiser_id, organiser_id IS NOT NULL AS has_events
                    FROM events
                    GROUP BY organiser_id
                ),
                CNT AS (
                    SELECT organiser_id, COUNT(id) AS cnt
                    FROM events
                    GROUP BY organiser_id
                )
                SELECT
                    o.id, LLS.title, LLS.description,
                    US.usrs AS users, COALESCE(CNT.cnt, 0) as events_count,
                    e.organiser_id IS NOT NULL AS has_events,
                    L.cities, L.countries, M.cover, T.tags,
                    o.created_at, o.created_by, o.updated_at, o.updated_by,
                    o.alias, o.languages, o.status, o.published,
                    u.usr AS creator, c.usr AS editor,
                    R.rating
                FROM organisers AS o
                LEFT JOIN CNT ON CNT.organiser_id = o.id
                LEFT JOIN LLS ON LLS.organiser_id = o.id
                LEFT JOIN U AS u ON o.created_by = u.id
                LEFT JOIN E ON E.organiser_id = o.id
                LEFT JOIN US ON US.organiser_id = o.id
                LEFT JOIN M  ON M.organiser_id = o.id
                LEFT JOIN T  ON T.organiser_id = o.id
                LEFT JOIN U AS c ON o.updated_by = c.id
                LEFT JOIN L ON L.organiser_id = o.id
                LEFT JOIN R ON R.organiser_id = o.id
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
        DB::unprepared("DROP VIEW IF EXISTS organiser_views");
    }
}
