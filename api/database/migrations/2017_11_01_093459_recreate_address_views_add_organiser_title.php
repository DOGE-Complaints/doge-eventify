<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RecreateAddressViewsAddOrganiserTitle extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared("DROP VIEW IF EXISTS address_views");
        DB::unprepared("
            CREATE VIEW address_views AS
            WITH
            P AS (
                WITH P_LLS AS (
                    SELECT place_id, jsonb_object_agg(locale, title) AS title
                    FROM places_lls
                    GROUP BY place_id
                )
                SELECT p.address_id, jsonb_object_agg(
                    P_LLS.place_id, jsonb_build_object(
                        'id', P_LLS.place_id,
                        'title', P_LLS.title
                    )
                ) as places
                FROM places AS p
                JOIN P_LLS ON P_LLS.place_id = p.id
                GROUP BY p.address_id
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
                SELECT a.id as address_id,
                    jsonb_object_agg(DISTINCT l.organiser_id::CHAR, jsonb_build_object(
                        'id', l.organiser_id,
                        'title', O_LLS.title
                    )) AS organisers
                FROM addresses AS a
                LEFT JOIN locations AS l ON l.address_id = a.id
                JOIN O_LLS ON l.organiser_id = O_LLS.organiser_id
                GROUP BY a.id
            )
            SELECT
                a.id, a.address, P.places, O.organisers, 
                a.created_at::DATE, a.created_by,
                a.city_id, cities.region_id, regions.country_id, 
                u.usr AS creator, c.usr AS editor
            FROM addresses AS a
            JOIN P ON P.address_id = a.id
            LEFT JOIN U AS u ON a.created_by = u.id
            LEFT JOIN U AS c ON a.updated_by = c.id
            LEFT JOIN O ON O.address_id = a.id
            LEFT JOIN cities ON cities.id = a.city_id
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
        DB::unprepared("DROP VIEW IF EXISTS address_views");
    }
}
