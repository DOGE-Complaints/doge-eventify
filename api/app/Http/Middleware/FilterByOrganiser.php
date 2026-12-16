<?php

namespace App\Http\Middleware;

// TODO: remove this middleware. we can do the same thing with ?filter param
use Closure;
use Illuminate\Database\Eloquent\Builder;

use App\{
    TicketConfig, Url, Event, Contact, Location, HolidayBreak, PaymentOption, PriceCategory
};

class FilterByOrganiser
{
    protected $organisersModels = [
        Contact::class,
        Url::class,
        HolidayBreak::class,
        Event::class,
        Location::class,
        PaymentOption::class,
        PriceCategory::class,
        TicketConfig::class,
    ];

    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle($request, Closure $next)
    {
        if ($organiserId = $request->header('X-Organiser-Id')) {
            foreach ($this->organisersModels as $model) {
                $model::addGlobalScope(function (Builder $builder) use ($organiserId) {
                    $builder->where('organiser_id', $organiserId);
                });
            }
        }

        return $next($request);
    }
}
