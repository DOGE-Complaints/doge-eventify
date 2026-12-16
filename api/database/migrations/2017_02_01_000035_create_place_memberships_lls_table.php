<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePlaceMembershipsLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table place_memberships_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('place_memberships_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('place_membership_id');
            $table->string('title');
            $table->text('description')->nullable();

            $table->unique(['place_membership_id','locale']);
            $table->foreign('place_membership_id')
                ->references('id')->on('place_memberships')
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
       Schema::dropIfExists('place_memberships_lls');
     }
}
