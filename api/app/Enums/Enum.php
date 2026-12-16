<?php

namespace App\Enums;

use Illuminate\Contracts\Support\Arrayable;
use ReflectionClass;

class Enum implements Arrayable
{
    static $name;

    public static function getAll()
    {
        return array_values((new ReflectionClass(static::class))->getConstants());
    }

    /**
     * Get the instance as an array.
     *
     * @return array
     */
    public function toArray()
    {
        return static::getAll();
    }

    public static function createTypeQuery()
    {
        return \DB::raw("CREATE TYPE " . static::$name . " AS ENUM ('" . implode("','", static::getAll()) . "')");
    }

    public static function dropTypeQuery($ifExists = false)
    {
        return \DB::raw('DROP TYPE ' . ($ifExists ? ' IF EXISTS ' : '') . static::$name);
    }
}