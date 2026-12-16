<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreatePlaceViewsFixStatusChanger extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared("DROP VIEW IF EXISTS place_views");
        DB::unprepared("
            CREATE VIEW place_views AS
            WITH
            LLS AS (
                SELECT place_id, jsonb_object_agg(locale, title) AS title
                FROM places_lls
                GROUP BY place_id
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
            A AS (
                SELECT id as address_id, row_to_json(addresses) AS address
                FROM addresses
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
                SELECT p.id as place_id,
                    jsonb_object_agg(DISTINCT l.organiser_id, jsonb_build_object(
                        'id', l.organiser_id,
                        'title', O_LLS.title
                    )) AS organisers
                FROM places AS p
                JOIN addresses AS a ON p.address_id = a.id
                JOIN locations AS l ON l.address_id = a.id
                JOIN O_LLS ON l.organiser_id = O_LLS.organiser_id
                GROUP BY p.id
            )
            SELECT
                p.id, addresses.address, addresses.point, LLS.title, O.organisers,
                p.created_at::DATE, p.created_by, p.status_changed_at,
                addresses.city_id, cities.region_id, regions.country_id, p.published, p.status,
                u.usr AS creator, c.usr AS editor, s.usr AS status_changer
            FROM places AS p
            LEFT JOIN LLS ON LLS.place_id = p.id
            LEFT JOIN A ON p.address_id = A.address_id
            LEFT JOIN U AS u ON p.created_by = u.id
            LEFT JOIN U AS c ON p.updated_by = c.id
            LEFT JOIN U AS s ON p.status_changed_by = s.id
            LEFT JOIN O ON O.place_id = p.id
            LEFT JOIN addresses ON p.address_id = addresses.id
            LEFT JOIN cities ON cities.id = addresses.city_id
            LEFT JOIN regions ON regions.id = cities.region_id
        ");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::unprepared("DROP VIEW IF EXISTS place_views");
    }
}
