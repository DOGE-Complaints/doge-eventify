<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class ResizePlanUnitEnum extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::statement("ALTER TABLE plans DROP COLUMN IF EXISTS unit");
        DB::statement("DROP TYPE IF EXISTS plan_unit CASCADE");
        DB::statement("CREATE TYPE plan_unit AS ENUM ('DAY', 'MONTH', 'YEAR')");
        DB::statement("ALTER TABLE plans ADD COLUMN unit plan_unit");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::statement("DROP TYPE IF EXISTS plan_unit CASCADE");
    }
}
