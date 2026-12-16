<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AddEnumPaymentStatusToOrdersTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        DB::unprepared("CREATE TYPE payment_status AS ENUM ('OPEN', 'CANCELLED', 'EXPIRED', 'FAILED', 'PENDING', 'PAID', 'PAIDOUT', 'REFUNDED', 'CHARGED_BACK')");
        DB::unprepared('ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status payment_status');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('payment_status');
        });

        DB::unprepared("DROP TYPE IF EXISTS payment_status");
    }
}
