<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class ExtendOrganiser extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('organisers', function (Blueprint $table) {
            $table->renameColumn('title', 'name');
            $table->text('alias')->unique()->nullable();
            $table->jsonb('activity_types')->nullable();
            $table->jsonb('languages')->nullable();
            $table->integer('cover_media_id')->nullable();
        });

        Schema::create('organisers_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('organiser_id');
            $table->string('title')->nullable();
            $table->text('description')->nullable();

            $table->unique(['organiser_id', 'locale']);
            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::create('organiser_tag', function (Blueprint $table) {
            $table->unsignedInteger('organiser_id')->index();
            $table->unsignedInteger('tag_id')->index();

            $table->primary(['organiser_id', 'tag_id']);

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('tag_id')
                ->references('id')->on('tags')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::create('organiser_follower', function (Blueprint $table) {
            $table->unsignedInteger('organiser_id')->index();
            $table->unsignedInteger('user_id')->index();

            $table->primary(['organiser_id', 'user_id']);

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('user_id')
                ->references('id')->on('tags')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::create('organiser_media', function (Blueprint $table) {
            $table->unsignedInteger('organiser_id')->index();
            $table->unsignedInteger('media_id')->index();

            $table->primary(['organiser_id', 'media_id']);

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('media_id')
                ->references('id')->on('media')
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
        Schema::drop('organiser_media');
        Schema::drop('organiser_tag');
        Schema::drop('organiser_follower');
        Schema::drop('organisers_lls');

        Schema::table('organisers', function (Blueprint $table) {
            $table->renameColumn('name', 'title');
            $table->dropColumn('alias');
            $table->dropColumn('activity_types');
            $table->dropColumn('languages');
            $table->dropColumn('cover_media_id');
        });
    }
}
