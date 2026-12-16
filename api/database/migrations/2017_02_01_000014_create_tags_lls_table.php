<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateTagsLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table tags_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tags_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('tag_id');
            $table->string('title');

            $table->unique(['tag_id','locale']);
            $table->foreign('tag_id')
                ->references('id')->on('tags')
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
       Schema::dropIfExists('tags_lls');
     }
}
