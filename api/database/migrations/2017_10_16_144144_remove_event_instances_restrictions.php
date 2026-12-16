<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RemoveEventInstancesRestrictions extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared("ALTER TABLE event_instances ALTER COLUMN starts_at DROP NOT NULL;");
        DB::unprepared("ALTER TABLE event_instances ALTER COLUMN duration DROP NOT NULL;");
        DB::unprepared("ALTER TABLE event_instances ALTER COLUMN day_part DROP NOT NULL;");
        DB::unprepared("ALTER TABLE event_instances ALTER COLUMN location_id DROP NOT NULL;");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
    }
}
