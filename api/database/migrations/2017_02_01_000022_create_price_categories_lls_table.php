<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePriceCategoriesLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table price_categories_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('price_categories_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('price_category_id');
            $table->string('title')->nullable();
            $table->text('description')->nullable();

            $table->unique(['price_category_id','locale']);
            $table->foreign('price_category_id')
                ->references('id')->on('price_categories')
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
       Schema::dropIfExists('price_categories_lls');
     }
}
