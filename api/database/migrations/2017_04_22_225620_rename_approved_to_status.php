<?php

use App\Enums\ReviewStatusEnum;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RenameApprovedToStatus extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::transaction(function () {
            DB::unprepared(sprintf(
                "CREATE TYPE event_status AS ENUM('%s');",
                implode("','", ReviewStatusEnum::getAll())
            ));

            DB::unprepared(
                "ALTER TABLE events ADD COLUMN IF NOT EXISTS status EVENT_STATUS DEFAULT NULL;"
            );
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn('status');
        });

        DB::transaction(function () {
            DB::unprepared("DROP TYPE IF EXISTS event_status");
        });
    }
}
