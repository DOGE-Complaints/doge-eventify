<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddOrganiserFulltextIndexes extends Migration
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
                ALTER TABLE organisers_lls
                  ADD COLUMN title_lexemes TSVECTOR NOT NULL DEFAULT '',
                  ADD COLUMN description_lexemes TSVECTOR NOT NULL DEFAULT ''
            ");

            DB::unprepared("
              UPDATE organisers_lls SET
                title_lexemes = to_tsvector(locale_to_ts_lang(locale), COALESCE(title, '')),
                description_lexemes = to_tsvector(locale_to_ts_lang(locale), COALESCE(description, ''));
            ");

            DB::unprepared("
                CREATE OR REPLACE FUNCTION organisers_lls_tsvector_trigger()
                RETURNS trigger AS $$ BEGIN
                    NEW.title_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.title, ''));
                    NEW.description_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.description, ''));
                    RETURN NEW;
                END $$
                LANGUAGE plpgsql STABLE;
            ");

            DB::unprepared("
                CREATE TRIGGER organisers_lls_tsvector
                BEFORE INSERT OR UPDATE ON organisers_lls
                FOR EACH ROW EXECUTE PROCEDURE organisers_lls_tsvector_trigger();
            ");

            DB::unprepared("
                CREATE INDEX organisers_lls_tsvector_description_index
                  ON organisers_lls USING GIN(to_tsvector(locale_to_ts_lang(locale), description));
                
                CREATE INDEX organisers_lls_tsvector_title_index
                  ON organisers_lls USING GIN(to_tsvector(locale_to_ts_lang(locale), title));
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
        DB::unprepared("DROP TRIGGER organisers_lls_tsvector ON organisers_lls CASCADE");
        DB::unprepared("DROP FUNCTION organisers_lls_tsvector_trigger() CASCADE");

        Schema::table('organisers_lls', function (Blueprint $table) {
            $table->dropIndex('organisers_lls_tsvector_title_index');
            $table->dropIndex('organisers_lls_tsvector_description_index');
            $table->dropColumn('title_lexemes');
            $table->dropColumn('description_lexemes');
        });
    }
}
