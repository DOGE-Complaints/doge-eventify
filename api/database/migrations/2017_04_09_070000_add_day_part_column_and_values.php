<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddDayPartColumnAndValues extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('event_instances', function (Blueprint $table) {
            $table->integer('day_part')->default(0);
            $table->index('day_part');
        });

        DB::transaction(function () {

            DB::unprepared("
                CREATE OR REPLACE FUNCTION day_part_calc(startsAt time)
                RETURNS int AS $$ BEGIN
                    RETURN CASE
                        WHEN startsAt BETWEEN '00:00:00'::time AND '11:59:59'::time THEN 1
                        WHEN startsAt BETWEEN '12:00:00'::time AND '17:59:59'::time THEN 2
                        WHEN startsAt BETWEEN '18:00:00'::time AND '23:59:59'::time THEN 3
                    END;
                END $$
                LANGUAGE plpgsql STABLE;
            ");

            DB::unprepared("
              UPDATE event_instances SET day_part = day_part_calc(starts_at);
            ");

            DB::unprepared("
              UPDATE event_instances SET (week_day, week_number) = (
                SELECT week_day, week_number
                FROM calendar WHERE curr_date = date
              )
              WHERE date IS NOT NULL
            ");

            DB::unprepared("
                CREATE OR REPLACE FUNCTION event_instance_day_part_calc_trigger()
                RETURNS trigger AS $$ BEGIN
                    NEW.day_part := day_part_calc(NEW.starts_at);
                    IF NEW.date IS NOT NULL THEN
                        SELECT c.week_day, c.week_number
                        INTO NEW.week_day, NEW.week_number
                        FROM calendar AS c
                        WHERE curr_date = NEW.date;
                    END IF;
                    RETURN NEW;
                END $$
                LANGUAGE plpgsql STABLE;
            ");

            DB::unprepared("
                CREATE TRIGGER event_instance_day_part
                BEFORE INSERT OR UPDATE ON event_instances
                FOR EACH ROW EXECUTE PROCEDURE event_instance_day_part_calc_trigger();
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
            DB::unprepared("DROP TRIGGER event_instance_day_part ON event_instances;");
            DB::unprepared("DROP FUNCTION event_instance_day_part_calc_trigger();");
            DB::unprepared("DROP FUNCTION day_part_calc(time);");
        });

        Schema::table('event_instances', function (Blueprint $table) {
            $table->dropColumn('day_part');
        });
    }
}
