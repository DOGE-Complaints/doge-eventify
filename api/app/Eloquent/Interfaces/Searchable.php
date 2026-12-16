<?php

namespace App\Eloquent\Interfaces;

interface Searchable
{
    public static function addSearchScope(string $search);
}