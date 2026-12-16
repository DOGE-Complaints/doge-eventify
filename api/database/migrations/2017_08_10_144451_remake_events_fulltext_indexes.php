<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RemakeEventsFulltextIndexes extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // Remove old indexes
        DB::transaction(function () {
            DB::unprepared("DROP TRIGGER event_lls_tsvector ON events_lls;");
            DB::unprepared("DROP FUNCTION event_lls_tsvector_trigger();");
        });

        Schema::table('events_lls', function (Blueprint $table) {
            $table->dropIndex('events_lls_tsvector_title_index');
            $table->dropIndex('events_lls_tsvector_description_index');
        });

        //TODO: remove event_lls_tsvector_trigger
        DB::transaction(function () {
            DB::unprepared("
                ALTER TABLE events_lls
                  ADD COLUMN title_lexemes TSVECTOR NOT NULL DEFAULT '',
                  ADD COLUMN description_lexemes TSVECTOR NOT NULL DEFAULT ''
            ");

            DB::unprepared("
              UPDATE events_lls SET
                title_lexemes = to_tsvector(locale_to_ts_lang(locale), COALESCE(title, '')),
                description_lexemes = to_tsvector(locale_to_ts_lang(locale), COALESCE(description, ''));
            ");

            DB::unprepared("
                CREATE FUNCTION events_lls_tsvector_trigger()
                RETURNS trigger AS $$ BEGIN
                    NEW.title_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.title, ''));
                    NEW.description_lexemes := to_tsvector(locale_to_ts_lang(NEW.locale), COALESCE(NEW.description, ''));
                    RETURN NEW;
                END $$
                LANGUAGE plpgsql STABLE;
            ");

            DB::unprepared("
                CREATE TRIGGER events_lls_tsvector
                BEFORE INSERT OR UPDATE ON events_lls
                FOR EACH ROW EXECUTE PROCEDURE events_lls_tsvector_trigger();
            ");

            DB::unprepared("
                CREATE INDEX events_lls_tsvector_description_index
                  ON events_lls USING GIN(to_tsvector(locale_to_ts_lang(locale), description));
                
                CREATE INDEX events_lls_tsvector_title_index
                  ON events_lls USING GIN(to_tsvector(locale_to_ts_lang(locale), title));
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
            DB::unprepared("DROP TRIGGER events_lls_tsvector ON events_lls CASCADE");
            DB::unprepared("DROP FUNCTION events_lls_tsvector_trigger() CASCADE");
        });

        Schema::table('events_lls', function (Blueprint $table) {
            $table->dropIndex('events_lls_tsvector_title_index');
            $table->dropIndex('events_lls_tsvector_description_index');
            $table->dropColumn('title_lexemes');
            $table->dropColumn('description_lexemes');
        });

        DB::transaction(function () {
            DB::unprepared("
              UPDATE events_lls SET lexemes =
                  to_tsvector(locale_to_ts_lang(locale), COALESCE(title, '')) ||
                  to_tsvector(locale_to_ts_lang(locale), COALESCE(description, ''));
            ");

            DB::unprepared("
                CREATE FUNCTION event_lls_tsvector_trigger()
                RETURNS trigger AS $$ BEGIN
                    RETURN NEW;
                END $$
                LANGUAGE plpgsql STABLE;
            ");

            DB::unprepared("
                CREATE TRIGGER event_lls_tsvector
                BEFORE INSERT OR UPDATE ON events_lls
                FOR EACH ROW EXECUTE PROCEDURE event_lls_tsvector_trigger();
            ");

            DB::unprepared("
                CREATE INDEX events_lls_tsvector_description_index
                  ON events_lls USING GIN(to_tsvector('english', description));
                
                CREATE INDEX events_lls_tsvector_title_index
                  ON events_lls USING GIN(to_tsvector('english', title));
            ");
        });
    }
}
