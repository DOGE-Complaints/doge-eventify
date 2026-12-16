<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddFilterIndexes extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('event_instances', function (Blueprint $table) {
            $table->index('starts_at');
            $table->index('duration');
            $table->index('date');
            $table->index('week_day');
            $table->index('price_group_id');
            $table->index('location_id');
        });

        Schema::table('events', function (Blueprint $table) {
            $table->index(['date_from', 'date_to']);
            $table->index(['age_from', 'age_to']);
            $table->index('format');
            $table->index('age_categories');
            $table->index('languages');
            $table->index('scheduling_type');
            $table->index('adult_presence');
            $table->index('published');
            $table->index('approved');
            $table->index('is_free_event');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('event_instances', function (Blueprint $table) {
            $table->dropIndex('event_instances_starts_at_index');
            $table->dropIndex('event_instances_duration_index');
            $table->dropIndex('event_instances_date_index');
            $table->dropIndex('event_instances_week_day_index');
            $table->dropIndex('event_instances_price_group_id_index');
            $table->dropIndex('event_instances_location_id_index');
        });

        Schema::table('events', function (Blueprint $table) {
            $table->dropIndex('events_date_from_date_to_index');
            $table->dropIndex('events_age_from_age_to_index');
            $table->dropIndex('events_age_categories_index');
            $table->dropIndex('events_languages_index');
            $table->dropIndex('events_scheduling_type_index');
            $table->dropIndex('events_adult_presence_index');
            $table->dropIndex('events_published_index');
            $table->dropIndex('events_approved_index');
            $table->dropIndex('events_is_free_event_index');
        });
    }
}
