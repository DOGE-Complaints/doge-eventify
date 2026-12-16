<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddFullTextSearchIndexes extends Migration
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
                ALTER TABLE events_lls ADD COLUMN lexemes TSVECTOR NOT NULL DEFAULT ''
            ");

            DB::unprepared("
              UPDATE events_lls SET lexemes =
                  to_tsvector(locale_to_ts_lang(locale), COALESCE(title, '')) ||
                  to_tsvector(locale_to_ts_lang(locale), COALESCE(description, ''));
            ");

            DB::unprepared("
                CREATE OR REPLACE FUNCTION event_lls_tsvector_trigger()
                RETURNS trigger AS $$ BEGIN
                    NEW.lexemes :=
                        to_tsvector(locale_to_ts_lang(NEW.locale), NEW.title) ||
                        to_tsvector(locale_to_ts_lang(NEW.locale), NEW.description);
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
                ALTER TABLE events_lls ALTER COLUMN lexemes DROP DEFAULT;
                
                CREATE INDEX events_lls_tsvector_description_index
                  ON events_lls USING GIN(to_tsvector('english', description));
                
                CREATE INDEX events_lls_tsvector_title_index
                  ON events_lls USING GIN(to_tsvector('english', title));
                
                CREATE INDEX organisers_tsvector_title_index
                  ON organisers USING GIN(to_tsvector('english', title));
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
            DB::unprepared("DROP TRIGGER event_lls_tsvector ON events_lls CASCADE;");
            DB::unprepared("DROP FUNCTION event_lls_tsvector_trigger() CASCADE;");
        });

        Schema::table('events_lls', function (Blueprint $table) {
            $table->dropIndex('events_lls_tsvector_title_index');
            $table->dropIndex('events_lls_tsvector_description_index');
            $table->dropColumn('lexemes');
        });

        Schema::table('organisers', function (Blueprint $table) {
            $table->dropIndex('organisers_tsvector_title_index');
        });
    }
}
