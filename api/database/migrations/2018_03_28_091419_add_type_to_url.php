<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddTypeToUrl extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared(sprintf(
            "CREATE TYPE url_type AS ENUM('%s');",
            implode("','", \App\Enums\UrlTypeEnum::getAll())
        ));

        DB::unprepared("ALTER TABLE urls ADD COLUMN type url_type");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        DB::unprepared("DROP TYPE url_type CASCADE");
    }
}
