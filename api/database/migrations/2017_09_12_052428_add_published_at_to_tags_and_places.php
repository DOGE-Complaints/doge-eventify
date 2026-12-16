<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddPublishedAtToTagsAndPlaces extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('places', function (Blueprint $table) {
            $table->unsignedInteger('published_by')->nullable();
            $table->timestamp('published_at')->nullable();

            $table->foreign('published_by')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::table('tags', function (Blueprint $table) {
            $table->unsignedInteger('published_by')->nullable();
            $table->timestamp('published_at')->nullable();

            $table->foreign('published_by')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('places', function (Blueprint $table) {
            $table->dropColumn('published_at');
            $table->dropColumn('published_by');
        });

        Schema::table('tags', function (Blueprint $table) {
            $table->dropColumn('published_at');
            $table->dropColumn('published_by');
        });
    }
}
