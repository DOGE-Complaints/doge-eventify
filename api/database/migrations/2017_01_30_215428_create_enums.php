<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;
use App\Enums\Enum;
use App\Enums\SchedulingTypeEnum;
use App\Enums\PaymentMethodsEnum;
use App\Enums\PricePerEnum;
use App\Enums\EventFormatEnum;
use App\Enums\EventAudienceEnum;
use App\Enums\LanguageLevelEnum;
use App\Enums\AgeCategoryEnum;
use App\Enums\ReservationAlertTypeEnum;
use App\Enums\AdultPresenceEnum;

class CreateEnums extends Migration
{
    public static $enums = [
        'event_format'    => EventFormatEnum::class,
        'event_audience'  => EventAudienceEnum::class,
        'language_level'  => LanguageLevelEnum::class,
        'age_category'    => AgeCategoryEnum::class,
        'reservation'     => ReservationAlertTypeEnum::class,
        'adult_presence'  => AdultPresenceEnum::class,
        'price_per'       => PricePerEnum::class,
        'payment_method'  => PaymentMethodsEnum::class,
        'scheduling_type' => SchedulingTypeEnum::class,
    ];

    private function getEnumSqls()
    {
        $sql = "DO $$
                BEGIN
                    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = '%s') THEN
                        CREATE TYPE %s AS ENUM('%s');
                    END IF;
                END
                $$;";

        return array_values(array_map(function ($class, $enum_name) use ($sql) {
            $values = implode("','", $class::getAll());
            return DB::raw(sprintf($sql, $enum_name, $enum_name, $values));
        }, static::$enums, array_keys(static::$enums)));
    }

    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        foreach ($this->getEnumSqls() as $enum_creation_sql) {
            DB::statement($enum_creation_sql);
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        foreach (static::$enums as $enum => $class_name) {
            DB::statement(DB::raw("DROP TYPE IF EXISTS $enum;"));
        }
    }
}
