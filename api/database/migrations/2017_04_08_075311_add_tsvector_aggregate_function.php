<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddTsvectorAggregateFunction extends Migration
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
                CREATE OR REPLACE FUNCTION tsvector_agg(tsv1 tsvector, tsv2 tsvector)
                RETURNS tsvector AS $$
                BEGIN
                  RETURN coalesce(tsv1, '') || coalesce(tsv2, '');
                END;
                $$ LANGUAGE plpgsql IMMUTABLE;
            ");

            DB::unprepared("DROP AGGREGATE IF EXISTS tsvector_agg(tsvector);");
            DB::unprepared("
                CREATE AGGREGATE tsvector_agg (
                    BASETYPE = tsvector,
                    SFUNC = tsvector_agg,
                    STYPE = tsvector,
                    INITCOND = ''
                );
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
            //DB::unprepared("DROP AGGREGATE tsvector_agg(tsvector);");
            DB::unprepared("DROP FUNCTION tsvector_agg(tsvector, tsvector) CASCADE;");
        });
    }
}
