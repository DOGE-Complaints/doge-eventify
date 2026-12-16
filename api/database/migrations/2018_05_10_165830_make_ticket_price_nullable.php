<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class MakeTicketPriceNullable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared("ALTER TABLE tickets ALTER COLUMN price_per DROP NOT NULL;");
        DB::unprepared("ALTER TABLE tickets ALTER COLUMN price DROP NOT NULL;");
        DB::unprepared("ALTER TABLE tickets ALTER COLUMN price_currency DROP NOT NULL;");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::unprepared("ALTER TABLE tickets ALTER COLUMN price_per SET NOT NULL;");
        DB::unprepared("ALTER TABLE tickets ALTER COLUMN price SET NOT NULL;");
        DB::unprepared("ALTER TABLE tickets ALTER COLUMN price_currency SET NOT NULL;");
    }
}
