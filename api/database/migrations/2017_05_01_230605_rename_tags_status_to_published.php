<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class RenameTagsStatusToPublished extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('tags', function (Blueprint $table) {
            $table->renameColumn('status', 'published');
        });

        DB::transaction(function () {
            DB::unprepared("
                ALTER TABLE tags ALTER COLUMN published DROP DEFAULT;
                ALTER TABLE tags ALTER published TYPE bool USING CASE WHEN published=0 THEN FALSE ELSE TRUE END;
                ALTER TABLE tags ALTER COLUMN published SET DEFAULT FALSE;
            ");
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('tags', function (Blueprint $table) {
            $table->renameColumn('published', 'status');
        });

        DB::transaction(function () {
            DB::unprepared("
                ALTER TABLE tags ALTER COLUMN status DROP DEFAULT;
                ALTER TABLE tags ALTER status TYPE int USING CASE WHEN status=FALSE THEN 0 ELSE 1 END;
                ALTER TABLE tags ALTER COLUMN status SET DEFAULT 0;
            ");
        });
    }
}
