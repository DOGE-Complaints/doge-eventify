<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateEventsTable extends Migration
{
    /**
     * Run the migrations.
     * @table events
     *
     * @return void
     */
    public function up()
    {
        Schema::create('events', function (Blueprint $table) {
            // 'audience', 'adult_presence' and 'format' added in
            // database/migrations/2017_02_01_132634_add_enum_types_to_tables.php

            $table->increments('id');
            $table->integer('cover_media_id')->nullable();

            $table->date('date_from')->nullable();
            $table->date('date_to')->nullable();
            $table->float('age_from')->nullable();
            $table->float('age_to')->nullable();
            $table->boolean('is_free_event')->default(false);

            //TODO: unjson if needed
            $table->jsonb('age_categories');
            $table->jsonb('languages')->nullable();

            $table->boolean('published')->default(false);
            $table->boolean('approved')->default(false);

            $table->unsignedInteger('organiser_id')->nullable();

            $table->nullableTimestamps();
            $table->unsignedInteger('created_by')->nullable();
            $table->unsignedInteger('updated_by')->nullable();
            $table->jsonb('metadata')->nullable();

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('cover_media_id')
                ->references('id')->on('media')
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
       Schema::dropIfExists('events');
     }
}
