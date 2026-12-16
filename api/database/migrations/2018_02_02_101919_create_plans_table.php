<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePlansTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {

        Schema::create('plans', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('duration')->default(1);
            $table->unsignedInteger('cost')->nullable();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->boolean('published');
            // ordering
            $table->unsignedInteger('ordering')->default(0);
            // state for archive, active, inactive status
            $table->smallInteger('state')->default('1');
            $table->char('locale', '5');
            $table->char('currency_iso', '3');
            $table->timestamps();

            $table->foreign('currency_iso')
                ->references('iso')->on('currencies')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        DB::statement("CREATE TYPE plan_unit AS ENUM ('day', 'month', 'year')");
        DB::statement("ALTER TABLE plans ADD COLUMN unit plan_unit");

    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('plans');

        DB::statement("DROP TYPE IF EXISTS plan_unit CASCADE");
    }
}
