<?php

namespace App\Providers;

use App\Listeners\RenameMediaAfterConversion;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as IlluminateEventServiceProvider;

use App\Events\ResponseWasMorphed;
use App\Events\EmailConfirmed;
use App\Events\OrderPaid;
use Shanginn\Relaqs\Events\AfterQueryExecuted;

use App\Listeners\CreateOrganiserAfterRegister;
use App\Listeners\SendOrderPaidNotification;
use App\Listeners\AlterDayPartFilter;

use App\Http\Response\Listeners\MetaHandler;

use SocialiteProviders\Manager\SocialiteWasCalled;
use SocialiteProviders\Google\GoogleExtendSocialite;
use SocialiteProviders\VKontakte\VKontakteExtendSocialite;
use Spatie\MediaLibrary\Events\ConversionHasBeenCompleted;

class EventServiceProvider extends IlluminateEventServiceProvider
{
    /**
     * The event listener mappings for the application.
     *
     * @var array
     */
    protected $listen = [
        ResponseWasMorphed::class => [
            MetaHandler::class,
        ],
        EmailConfirmed::class => [
            CreateOrganiserAfterRegister::class
        ],
        AfterQueryExecuted::class => [
            AlterDayPartFilter::class
        ],
        OrderPaid::class => [
            SendOrderPaidNotification::class
        ],
        SocialiteWasCalled::class => [
            VKontakteExtendSocialite::class,
            GoogleExtendSocialite::class,
        ],
        ConversionHasBeenCompleted::class => [
            RenameMediaAfterConversion::class
        ]
    ];

    /**
     * Register any events for your application.
     *
     * @return void
     */
    public function boot()
    {
        parent::boot();

        //
    }
}
