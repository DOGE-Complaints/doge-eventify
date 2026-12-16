<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateEventInstanceViewsAddSlug extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::transaction(function () {
            DB::unprepared("DROP VIEW IF EXISTS event_instance_views;");
            DB::unprepared("
                CREATE OR REPLACE VIEW event_instance_views AS
                WITH
                LLS AS (
                    SELECT event_id,
                           jsonb_object_agg(locale, title) AS title,
                           jsonb_object_agg(locale, description) AS description
                    FROM events_lls GROUP BY event_id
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
                    LEFT JOIN price_categories ON prices.price_category_id = price_categories.id
                    LEFT JOIN P_LLS ON price_categories.id = P_LLS.price_category_id
                    LEFT JOIN currencies ON currencies.iso = prices.currency_iso
                    GROUP BY prices.price_group_id
                ),
                R AS (
                    SELECT avg(vote) AS rating, voteable_id as event_id
                    FROM votes
                    WHERE voteable_id IS NOT NULL AND voteable_type = 'events'
                    GROUP BY voteable_id
                ),
                HB AS (
                    SELECT event_id, array_agg(daterange(from_date, (to_date + '1 day'::INTERVAL)::DATE)) AS breaks
                    FROM event_holiday_break AS ehb
                    JOIN holiday_breaks AS hb ON ehb.holiday_break_id = hb.id
                    GROUP BY event_id
                )
                SELECT
                    ei.id AS event_instance_id, e.id AS event_id, e.slug, LLS.title, LLS.description,
                    e.date_from, e.date_to, ei.starts_at, ei.duration, ei.date, ei.day_part,
                    ei.week_day, ei.week_number,
                    e.format_id, e.age_categories, e.age_from, e.age_to,
                    COALESCE(e.languages, '[]') AS languages, e.scheduling_type, e.adult_presence,
                    a.address, a.point[0]::float AS lat, a.point[1]::float AS lng,
                    e.published, e.status, M.cover, T.tags, e.is_free_event, P.prices,
                    places.id as place_id, ct.id AS city_id, ct.alias AS city_alias,
                    a.postal_code, R.rating, e.organiser_id, ei.location_id,
                    o.demo_lang, HB.breaks
                FROM event_instances AS ei
                JOIN events     AS e ON e.id = ei.event_id
                JOIN locations  AS l ON l.id = ei.location_id
                JOIN addresses  AS a ON a.id = l.address_id
                JOIN organisers AS o ON o.id = e.organiser_id
                JOIN LLS ON LLS.event_id = e.id
                JOIN M   ON M.event_id = e.id
                JOIN T   ON T.event_id = e.id
                LEFT JOIN cities AS ct ON ct.id = a.city_id
                LEFT JOIN HB ON HB.event_id = ei.event_id
                LEFT JOIN places ON places.id = l.place_id
                LEFT JOIN P ON P.price_group_id = ei.price_group_id
                LEFT JOIN R ON R.event_id = e.id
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
        DB::unprepared("DROP VIEW IF EXISTS event_instance_views;");
    }
}
