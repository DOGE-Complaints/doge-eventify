<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class ImproveOrganiserCalendarTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('organiser_calendars', function (Blueprint $table) {
            $table->timestamp('enabled_at')->nullable();
            $table->integer('seconds_left')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('organiser_calendars', function (Blueprint $table) {
            $table->dropColumn('enabled_at');
            $table->dropColumn('seconds_left');
        });
    }
}
