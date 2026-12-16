<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class OrganiserPublishedStatus extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('organisers', function (Blueprint $table) {
            $table->boolean('published')->default(false);
            $table->dropColumn('status');
        });

        DB::unprepared(
            "ALTER TABLE organisers ADD COLUMN status REVIEW_STATUS DEFAULT NULL;"
        );
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('organisers', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->dropColumn('published');
        });
    }
}
