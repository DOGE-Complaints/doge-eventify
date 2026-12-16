<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateFormsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('forms', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('organiser_id');
            $table->integer('file_media_id')->nullable();
            $table->string('title');
            $table->timestamps();
            $table->unsignedInteger('created_by');
            $table->unsignedInteger('updated_by');
            $table->unsignedInteger('deleted_by')->nullable();
            $table->jsonb('json_schema')->nullable();
            $table->jsonb('ui_schema')->nullable();
            $table->jsonb('data')->nullable();
            $table->char('lang', 2)->nullable();
            $table->text('organiser_email_tmpl')->nullable();
            $table->text('client_email_tmpl')->nullable();

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('file_media_id')
                ->references('id')->on('media')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->index('file_media_id');
            $table->index('organiser_id');

            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('forms');
    }
}
