<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePricesTable extends Migration
{
    /**
     * Run the migrations.
     * @table prices
     *
     * @return void
     */
    public function up()
    {
        Schema::create('prices', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('price_category_id');
            $table->unsignedInteger('price_group_id');
            $table->char('currency_iso', 3)->nullable();
            $table->float('amount')->nullable();
            // 'per' added in
            // database/migrations/2017_02_01_132634_add_enum_types_to_tables.php

            $table->foreign('price_category_id')
                ->references('id')->on('price_categories')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('price_group_id')
                ->references('id')->on('price_groups')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('currency_iso')
                ->references('iso')->on('currencies')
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
       Schema::dropIfExists('prices');
     }
}
