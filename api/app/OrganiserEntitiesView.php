<?php

namespace App;

use App\Eloquent\BaseModel as Model;

/**
 * App\OrganiserEntitiesView
 *
 * @property int $organiser_id
 * @property array $format
 * @property array $scheduling_type
 * @property array $languages
 * @property array $age_categories
 * @property array $tags
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereAgeCategories($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereFormat($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereLanguages($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereSchedulingType($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereTags($value)
 * @mixin \Eloquent
 * @property array $holiday_breaks
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereHolidayBreaks($value)
 * @property array $formats
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereFormats($value)
 * @property array $locations
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserEntitiesView whereLocations($value)
 */
class OrganiserEntitiesView extends Model
{
    protected $primaryKey = 'organiser_id';

    protected $casts = [
        'locations' => 'array',
        'scheduling_type' => 'array',
        'languages' => 'array',
        'age_categories' => 'array',
        'tags' => 'array',
        'holiday_breaks' => 'array',
        'formats' => 'array',
    ];
}
