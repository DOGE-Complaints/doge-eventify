<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddForeignKeyToUserIds extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('oauth_identities', function (Blueprint $table) {
            $table->foreign('user_id')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::table('email_confirmations', function (Blueprint $table) {
            $table->foreign('user_id')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::table('events', function (Blueprint $table) {
            $table->unsignedInteger('organiser_id')->nullable(false)->change();
            $table->unsignedInteger('created_by')->nullable(false)->change();
            $table->unsignedInteger('updated_by')->nullable(false)->change();

            $table->foreign('created_by')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::table('places', function (Blueprint $table) {
            $table->unsignedInteger('created_by')->nullable(false)->change();
            $table->unsignedInteger('updated_by')->nullable(false)->change();

            $table->foreign('created_by')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::table('organisers', function (Blueprint $table) {
            $table->unsignedInteger('created_by')->nullable(false)->change();
            $table->unsignedInteger('updated_by')->nullable(false)->change();

            $table->foreign('created_by')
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
        //
    }
}
