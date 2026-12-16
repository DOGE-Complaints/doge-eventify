<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class ChangeFilterSubscriptionStructure extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('filter_subscriptions', function (Blueprint $table) {
            $table->dropColumn('filter_string');
            $table->jsonb('url_params')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('filter_subscriptions', function (Blueprint $table) {
            $table->string('filter_string')->nullable();
            $table->dropColumn('url_params');
        });
    }
}
