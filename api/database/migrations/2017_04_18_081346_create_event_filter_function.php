<?php

use Illuminate\Database\Migrations\Migration;

class CreateEventFilterFunction extends Migration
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
                CREATE OR REPLACE FUNCTION get_repeats_for(eventInstanceId bigInt, dateFrom date, dateTo date)
                RETURNS SETOF date AS $$
                    SELECT COALESCE(ei.date, c.curr_date) AS calc_date
                    FROM event_instances AS ei
                    JOIN events AS e ON e.id = ei.event_id
                    LEFT JOIN calendar AS c ON (
                            ei.date IS NULL
                        AND c.week_day = ei.week_day
                        AND (ei.week_number IS NULL OR c.week_number = ei.week_number)
                        AND c.curr_date BETWEEN dateFrom AND dateTo
                        AND c.curr_date BETWEEN
                            COALESCE(e.date_from, '2010-01-01'::date) AND
                            COALESCE(e.date_to, '2100-01-01'::date)
                    )
                    WHERE ei.id = eventInstanceId
                    AND (
                        c.curr_date IS NOT NULL
                        OR (ei.date IS NOT NULL AND ei.date BETWEEN dateFrom AND dateTo)
                    )
                $$
                LANGUAGE SQL
                STABLE;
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
            DB::unprepared("DROP FUNCTION get_repeats_for(bigInt, date, date);");
        });
    }
}
