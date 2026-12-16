<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateEventsViewPostalCodeAndMedia extends Migration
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
                    SELECT event_id, jsonb_object_agg(locale, title) AS title,
                           tsvector_agg(lexemes) as lexemes
                    FROM events_lls GROUP BY event_id
                ),
                M AS (
                    SELECT event_media.event_id,
                        '/'||concat_ws('/', disk, model_type, model_id, media.id, file_name) AS cover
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
                P AS (
                    WITH P_LLS AS (
                        SELECT price_category_id, jsonb_object_agg(locale, title) AS title
                        FROM price_categories_lls
                        GROUP BY price_category_id
                    )
                    SELECT prices.price_group_id, jsonb_object_agg(
                        prices.id, jsonb_build_object(
                            'currency', jsonb_build_object(
                                'iso', prices.currency_iso,
                                'symbol', currencies.symbol,
                                'prepend', currencies.prepend
                            ),
                            'amount', prices.amount,
                            'per', prices.per,
                            'price_category_id', price_categories.id,
                            'title', P_LLS.title
                        )
                    ) AS prices
                    FROM prices
                    JOIN price_categories ON prices.price_category_id = price_categories.id
                    JOIN P_LLS ON price_categories.id = P_LLS.price_category_id
                    JOIN currencies ON currencies.iso = prices.currency_iso
                    GROUP BY prices.price_group_id
                ),
                R AS (
                    SELECT avg(vote) AS rating, voteable_id as event_id
                    FROM votes
                    WHERE voteable_id IS NOT NULL AND voteable_type = 'events'
                    GROUP BY voteable_id
                )
                SELECT
                    ei.id AS event_instance_id, e.id AS event_id, LLS.title,
                    e.date_from, e.date_to, ei.starts_at, ei.duration, ei.date, ei.day_part,
                    ei.week_day, ei.week_number,
                    e.format, e.age_categories, e.age_from, e.age_to,
                    e.languages, e.scheduling_type, e.adult_presence,
                    a.address, a.point[0]::float AS lat, a.point[1]::float AS lng,
                    e.published, e.status, M.cover, T.tags, e.is_free_event, P.prices,
                    LLS.lexemes || to_tsvector(o.title) as _txsearch, places.id as place_id,
                    a.postal_code, R.rating
                FROM event_instances AS ei
                JOIN events     AS e ON e.id = ei.event_id
                JOIN locations  AS l ON l.id = ei.location_id
                JOIN addresses  AS a ON a.id = l.address_id
                JOIN organisers AS o ON o.id = e.organiser_id
                JOIN LLS ON LLS.event_id = e.id
                JOIN M   ON M.event_id = e.id
                JOIN T   ON T.event_id = e.id
                JOIN P   ON P.price_group_id = ei.price_group_id
                LEFT JOIN R ON R.event_id = e.id
                LEFT JOIN places ON places.id = a.place_id
            ");
        });
        $newOrg = public_path() . '/media/organisers';
        $oldOrg = public_path() . '/media/Organiser';

        if (file_exists($newOrg)) {
            $dir = opendir($newOrg);
            @mkdir($oldOrg);

            while (($file = readdir($dir)) !== false) {
                if (($file != '.') && ($file != '..')) {
                    rename($newOrg . '/' . $file, $oldOrg . '/' . $file);
                }
            }
            closedir($dir);
        }

        if (file_exists($oldOrg)) {
            rename($oldOrg, $newOrg);
        }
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
