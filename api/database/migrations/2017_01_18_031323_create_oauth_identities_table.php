<?php

use Illuminate\Database\Migrations\Migration;
use Shanginn\Postgresql\Schema\Blueprint;

class CreateOauthIdentitiesTable extends Migration
{
    public function up()
    {
        Schema::create('oauth_identities', function (Blueprint $table) {
            $table->increments('id');
            $table->integer('user_id')->unsigned();
            $table->string('provider_user_id');
            $table->string('provider');
            $table->string('token');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::drop('oauth_identities');
    }
}
