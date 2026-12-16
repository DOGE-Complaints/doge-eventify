<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

use App\Tag;
use App\Url;
use App\City;
use App\User;
use App\Event;
use App\Affiche;
use App\Organiser;
use App\OrganiserCalendar;

use App\Eloquent\Media;

use App\Eloquent\Observers\UrlObserver;
use App\Eloquent\Observers\CityObserver;
use App\Eloquent\Observers\AfficheObserver;
use App\Eloquent\Observers\OrganiserCalendarObserver;

use Doctrine\Common\Inflector\Inflector;
use Illuminate\Database\Eloquent\Relations\Relation;

use App\Eloquent\Observers\UserObserver;
use App\Eloquent\Observers\EventObserver;
use App\Eloquent\Observers\OrganiserObserver;

use App\Http\Response;
use League\Fractal\Manager;
use App\Http\Serializer\Serializer;
use App\Http\Transformer\Adapter\Fractal;
use App\Http\Response\Factory as ResponseFactory;
use App\Transformer\Factory as TransformerFactory;
use Illuminate\Contracts\Routing\ResponseFactory as ResponseFactoryContract;

use Api;
use Spatie\MediaLibrary\FileManipulator;
use Yalt;
use Relaqser;
use DateTime;
use Validator;
use Carbon\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Array of config items that are instantiable.
     *
     * @var array
     */
    protected $instantiable = [
        'middleware', 'auth', 'throttling', 'transformer', 'formats',
    ];

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        Inflector::rules('singular', array(
            'irregular' => ['affiches' => 'affiche']
        ));

        Carbon::setToStringFormat('Y-m-d H:i:s');

        $this->bindClasses();
        $this->registerMorphMap();
        $this->observe();
        $this->addValidators();
        $this->setResponseStaticInstances();
    }

    /**
     * Register the service provider.
     *
     * @return void
     */
    public function register()
    {
        $this->registerClassAliases();
    }

    /**
     * Register the class aliases.
     *
     * @return void
     */
    protected function registerClassAliases()
    {
        $aliases = [
            \App\Http\Request::class => \App\Contracts\Http\Request::class,
            'api.transformer' => \App\Transformer\Factory::class,
        ];

        foreach ($aliases as $key => $value) {
            foreach ((array) $value as $alias) {
                $this->app->alias($key, $alias);
            }
        }
    }

    protected function setResponseStaticInstances()
    {
        Response::setFormatters($this->config('formats'));
        Response::setTransformer($this->app['api.transformer']);
        Response::setEventDispatcher($this->app['events']);
    }

    /**
     * Register transformers
     */
    protected function registerMorphMap()
    {
        Relation::morphMap([
            'tags' => Tag::class,
            'events' => Event::class,
            'organisers' => Organiser::class,
        ]);
    }

    /**
     * Bind application classes
     */
    protected function bindClasses()
    {
        $this->app->singleton('api', function () {
            return new \App\Support\Api;
        });

        $this->app->singleton('google_maps_api', function () {
            return new \App\Support\GMapsApi;
        });

        // Register the transformer factory.
        $this->app->singleton('api.transformer', function ($app) {
            $transformerAdapter = new Fractal((new Manager)->setSerializer(new Serializer));

            return new TransformerFactory($app, $transformerAdapter);
        });

        // Register the response factory implementation.
        $this->app->singleton(ResponseFactoryContract::class, function ($app) {
            return new ResponseFactory($app[TransformerFactory::class]);
        });

        // Register the response factory implementation.
//        $this->app->singleton(FileManipulator::class, function () {
//            dd(1);
//        });
    }

    /**
     * Add custom validators
     *
     * @return void
     */
    protected function addValidators()
    {
        Validator::extend('password', function ($attribute, $password, $parameters, $validator) {
            return strlen($password) >= 7;
        });

        Validator::extend('org_media_exists', function ($attribute, $value, $params) {
            if ($value instanceof Media) {
                return true;
            }

            $organiser = Api::getOrganiserFromRequestOrFail();
            $morphType = Relaqser::getMorphByClass(Organiser::class);

            return Validator::make(
                [$value],
                [Media::getExistsValidationRuleFor($morphType, $organiser->getKey())]
            )->passes();
        });

        Validator::extend('org_event_exists', function ($attribute, $value, $params) {
            $organiser = Api::getOrganiserFromRequestOrFail();

            return Validator::make(
                [$value],
                [Rule::exists('events', 'id')->where('organiser_id', $organiser->getKey())]
            )->passes();
        });

        Validator::extend('date_format_default', function ($attribute, $value) {
            return is_string($value)
                && ($date = DateTime::createFromFormat($format = config('app.date_format'), $value))
                    && $date->format($format) === $value;
        });

        Validator::extend('enum_class', function ($attribute, $value, $params) {
            /** @var \App\Enums\Enum $enum */
            return class_exists($enum = 'App\Enums\\' . $params[0])
                && in_array($value, $enum::getAll());
        });

        Validator::extend('lang_iso', function ($attribute, $value, $params) {
            return Yalt::isValidLocale($value);
        });

        Validator::extend('coords_box', function ($attribute, $value, $params) {
            return count(explode(' ', $value)) === 2;
        });

        Validator::replacer('enum_class', function ($message, $attribute, $rule, $parameters) {
            return str_replace(':enum', strtoupper(Str::snake($parameters[0])), $message);
        });
    }

    /**
     * Register observers
     *
     * @return void
     */
    protected function observe()
    {
        User::observe(UserObserver::class);
        Event::observe(EventObserver::class);
        Organiser::observe(OrganiserObserver::class);
        OrganiserCalendar::observe(OrganiserCalendarObserver::class);
        City::observe(CityObserver::class);
        Affiche::observe(AfficheObserver::class);
        Url::observe(UrlObserver::class);
    }

    /**
     * Retrieve and instantiate a config value if it exists and is a class.
     *
     * @param string $item
     * @param bool   $instantiate
     *
     * @return mixed
     */
    protected function config($item, $instantiate = true)
    {
        $value = $this->app['config']->get('api.'.$item);

        if (is_array($value)) {
            return $instantiate ? $this->instantiateConfigValues($item, $value) : $value;
        }

        return $instantiate ? $this->instantiateConfigValue($item, $value) : $value;
    }

    /**
     * Instantiate an array of instantiable configuration values.
     *
     * @param string $item
     * @param array  $values
     *
     * @return array
     */
    protected function instantiateConfigValues($item, array $values)
    {
        foreach ($values as $key => $value) {
            $values[$key] = $this->instantiateConfigValue($item, $value);
        }

        return $values;
    }

    /**
     * Instantiate an instantiable configuration value.
     *
     * @param string $item
     * @param mixed  $value
     *
     * @return mixed
     */
    protected function instantiateConfigValue($item, $value)
    {
        if (is_string($value) && in_array($item, $this->instantiable)) {
            return $this->app->make($value);
        }

        return $value;
    }
}
