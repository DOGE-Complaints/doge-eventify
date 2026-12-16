<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateCalendarTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('calendar', function (Blueprint $table) {
            $table->date('curr_date');
            $table->integer('week_day');
            $table->integer('week_number');

            $table->primary('curr_date');
            $table->index(['week_day', 'week_number']);
        });

        DB::transaction(function () {
            DB::unprepared("
                INSERT INTO calendar
                SELECT
                    curr_date::DATE,
                    EXTRACT(ISODOW FROM curr_date)::INT AS week_day,
                    ceil(date_part('day', curr_date::DATE) / 7)::INT AS week_number
                FROM generate_series('2000-01-01'::DATE, '2100-01-01'::DATE, '1 day'::INTERVAL) AS curr_date
                ORDER BY curr_date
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
        Schema::dropIfExists('calendar');
    }
}
