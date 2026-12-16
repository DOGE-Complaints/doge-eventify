<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class DropNotNullOnEventsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared("ALTER TABLE events ALTER COLUMN age_categories DROP NOT NULL;");
        DB::unprepared("ALTER TABLE events_lls ALTER COLUMN lexemes DROP NOT NULL;");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::unprepared("ALTER TABLE events ALTER COLUMN age_categories SET NOT NULL;");
        DB::unprepared("ALTER TABLE events_lls ALTER COLUMN lexemes SET NOT NULL;");
    }
}
