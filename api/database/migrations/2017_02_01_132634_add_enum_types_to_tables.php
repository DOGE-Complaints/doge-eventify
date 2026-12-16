<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;
use App\Enums\{
    SchedulingTypeEnum,
    PaymentMethodsEnum,
    PricePerEnum,
    EventFormatEnum,
    EventAudienceEnum,
    LanguageLevelEnum,
    AgeCategoryEnum,
    ReservationAlertTypeEnum,
    AdultPresenceEnum
};

class AddEnumTypesToTables extends Migration
{
    /**
     * @var array
     *
     * Format: [
     *   table_name => [column_name => enum_class]
     * ]
     */
    private $vars = [
        'prices' => [
            'per' => PricePerEnum::class
        ],
        'events' => [
            'format' => EventFormatEnum::class,
            'audience' => EventAudienceEnum::class,
            'adult_presence' => AdultPresenceEnum::class,
            'scheduling_type' => SchedulingTypeEnum::class
        ],
        'payment_options' => [
            'payment_method' => PaymentMethodsEnum::class
        ]
    ];

    /**
     * Run the migrations.
     * @return void
     * @throws Exception
     */
    public function up()
    {
        foreach ($this->vars as $table_name => $enums) {
            $enums_sql = implode(', ', array_map(function ($column, $enumClass) {
                $enum = array_flip(CreateEnums::$enums)[$enumClass];
                return "ADD COLUMN IF NOT EXISTS $column $enum";
            }, array_keys($enums), $enums));
            if ($enums_sql) {
                $result = DB::statement(DB::raw("ALTER TABLE $table_name $enums_sql;"));

                if (!$result) {
                    throw new Exception;
                }
            }
        }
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
