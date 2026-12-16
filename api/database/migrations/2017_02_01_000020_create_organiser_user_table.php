<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateOrganiserUserTable extends Migration
{
    /**
     * Run the migrations.
     * @table organisers_users
     *
     * @return void
     */
    public function up()
    {
        Schema::create('organiser_user', function (Blueprint $table) {

            $table->unsignedInteger('organiser_id');
            $table->unsignedInteger('user_id');

            // Currently chosen by user Organiser
            $table->boolean('chosen')->default(false);

            $table->primary(['organiser_id', 'user_id']);

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('user_id')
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
       Schema::dropIfExists('organiser_user');
     }
}
