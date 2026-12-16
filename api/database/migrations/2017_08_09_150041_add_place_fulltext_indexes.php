<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddPlaceFulltextIndexes extends Migration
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
                ALTER TABLE places_lls
                  ADD COLUMN title_lexemes TSVECTOR NOT NULL DEFAULT '',
                  ADD COLUMN description_lexemes TSVECTOR NOT NULL DEFAULT ''
            ");

            DB::unprepared("
              UPDATE places_lls SET
                title_lexemes = to_tsvector(locale_to_ts_lang(locale), COALESCE(title, '')),
                description_lexemes = to_tsvector(locale_to_ts_lang(locale), COALESCE(description, ''));
            ");

            DB::unprepared("
                CREATE FUNCTION places_lls_tsvector_trigger()
                RETURNS trigger AS $$ BEGIN
                    NEW.title_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.title, ''));
                    NEW.description_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.description, ''));
                    RETURN NEW;
                END $$
                LANGUAGE plpgsql STABLE;
            ");

            DB::unprepared("
                CREATE TRIGGER places_lls_tsvector
                BEFORE INSERT OR UPDATE ON places_lls
                FOR EACH ROW EXECUTE PROCEDURE places_lls_tsvector_trigger();
            ");

            DB::unprepared("
                CREATE INDEX places_lls_tsvector_description_index
                  ON places_lls USING GIN(to_tsvector(locale_to_ts_lang(locale), description));
                
                CREATE INDEX places_lls_tsvector_title_index
                  ON places_lls USING GIN(to_tsvector(locale_to_ts_lang(locale), title));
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
            DB::unprepared("DROP TRIGGER places_lls_tsvector ON places_lls CASCADE");
            DB::unprepared("DROP FUNCTION places_lls_tsvector_trigger() CASCADE");
        });

        Schema::table('places_lls', function (Blueprint $table) {
            $table->dropIndex('places_lls_tsvector_title_index');
            $table->dropIndex('places_lls_tsvector_description_index');
            $table->dropColumn('title_lexemes');
            $table->dropColumn('description_lexemes');
        });
    }
}
