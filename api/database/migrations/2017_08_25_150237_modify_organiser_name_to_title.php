<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class ModifyOrganiserNameToTitle extends Migration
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
                INSERT INTO organisers_lls (title, locale, organiser_id)
                    SELECT name, 'en', o.id
                    FROM organisers AS o
                    WHERE name IS NOT NULL
                    AND NOT EXISTS (
                        SELECT * FROM organisers_lls WHERE o.id != organiser_id AND locale != 'en'
                    )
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
    }
}
