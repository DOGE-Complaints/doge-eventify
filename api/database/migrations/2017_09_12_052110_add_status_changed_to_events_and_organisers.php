<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddStatusChangedToEventsAndOrganisers extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('events', function (Blueprint $table) {
            $table->unsignedInteger('status_changed_by')->nullable();
            $table->timestamp('status_changed_at')->nullable();

            $table->foreign('status_changed_by')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        Schema::table('organisers', function (Blueprint $table) {
            $table->unsignedInteger('status_changed_by')->nullable();
            $table->timestamp('status_changed_at')->nullable();

            $table->foreign('status_changed_by')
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
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn('status_changed_at');
            $table->dropColumn('status_changed_by');
        });

        Schema::table('organisers', function (Blueprint $table) {
            $table->dropColumn('status_changed_at');
            $table->dropColumn('status_changed_by');
        });
    }
}
