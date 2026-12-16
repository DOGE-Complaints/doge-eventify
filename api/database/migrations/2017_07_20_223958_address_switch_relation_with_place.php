<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddressSwitchRelationWithPlace extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {

        DB::transaction(function () {
            DB::unprepared("DROP VIEW IF EXISTS event_instance_views");
        });

        Schema::table('places', function (Blueprint $table) {
            $table->unsignedInteger('address_id')->nullable();

            $table->foreign('address_id')
                ->references('id')->on('addresses')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        DB::unprepared("
            UPDATE places
                SET address_id = addresses.id
                FROM addresses
                WHERE addresses.place_id = places.id
        ");

        Schema::table('addresses', function (Blueprint $table) {
            $table->dropColumn('place_id');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('addresses', function (Blueprint $table) {
            $table->unsignedInteger('place_id')->nullable();
            $table->foreign('place_id')
                ->references('id')->on('places')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        DB::unprepared("
            UPDATE addresses
                SET place_id = places.id
                FROM places
                WHERE places.address_id = places.id
        ");

        Schema::table('places', function (Blueprint $table) {
            $table->dropColumn('address_id');
        });
    }
}
