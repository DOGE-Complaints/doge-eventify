<?php

namespace Tests;

//use Artisan;
use Illuminate\Contracts\Console\Kernel;

trait CreatesApplication
{
    /**
     * Creates the application.
     *
     * @return \Illuminate\Foundation\Application
     */
    public function createApplication()
    {
        /** @var \Illuminate\Foundation\Application $app */
        $app = (require __DIR__.'/../bootstrap/app.php');

        /** @var \App\Console\Kernel $kernel */
        $kernel = $app->make(Kernel::class);

        $kernel->bootstrap();

        //dump($app->make('config')->get('database.connections.pgsql.database'));

        return $app;
    }
}