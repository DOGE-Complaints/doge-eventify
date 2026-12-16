<?php

namespace Tests;

use Illuminate\Foundation\Testing\DatabaseMigrations;

abstract class TestCase extends \Illuminate\Foundation\Testing\TestCase
{
    use CreatesApplication;
    use HandlesUser;
    use DatabaseMigrations;
}
