<?php

namespace App;

use App\Eloquent\BaseModel as Model;

/**
 * App\Currency
 *
 * @mixin \Eloquent
 * @property string $iso
 * @property string $symbol
 * @property bool $prepend
 * @method static \Illuminate\Database\Query\Builder|\App\Currency whereIso($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Currency wherePrepend($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Currency whereSymbol($value)
 */
class Currency extends Model
{
    public $incrementing = false;

    public $timestamps = false;

    protected $primaryKey = 'iso';

    protected $fillable = ['iso', 'symbol', 'prepend'];
}
