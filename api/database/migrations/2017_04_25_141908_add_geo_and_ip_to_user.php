<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddGeoAndIpToUser extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->point('sign_up_geo')->nullable();
            $table->point('last_seen_geo')->nullable();
            $table->ipAddress('sign_up_ip')->nullable();
            $table->ipAddress('last_seen_ip')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('sign_up_geo', 'last_seen_geo', 'sign_up_ip', 'last_seen_ip');
        });
    }
}
