<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddLocaleToTextSearchLangFunction extends Migration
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
            CREATE OR REPLACE FUNCTION locale_to_ts_lang(locale_iso char(2))
            RETURNS regconfig AS $$
            BEGIN
                RETURN CASE
                    WHEN locale_iso = 'en' THEN 'english'
                    WHEN locale_iso = 'ru' THEN 'russian'
                    WHEN locale_iso = 'fr' THEN 'french'
                    WHEN locale_iso = 'de' THEN 'german'
                    WHEN locale_iso = 'da' THEN 'danish'
                    WHEN locale_iso = 'nl' THEN 'dutch'
                    WHEN locale_iso = 'fi' THEN 'finnish'
                    WHEN locale_iso = 'hu' THEN 'hungarian'
                    WHEN locale_iso = 'it' THEN 'italian'
                    WHEN locale_iso = 'no' THEN 'norwegian'
                    WHEN locale_iso = 'pt' THEN 'portuguese'
                    WHEN locale_iso = 'ro' THEN 'romanian'
                    WHEN locale_iso = 'es' THEN 'spanish'
                    WHEN locale_iso = 'sv' THEN 'swedish'
                    WHEN locale_iso = 'tr' THEN 'turkish'
                    ELSE 'english'
                END;
            END $$
            LANGUAGE plpgsql IMMUTABLE;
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
            DB::unprepared("DROP FUNCTION locale_to_ts_lang(char(2));");
        });
    }
}
