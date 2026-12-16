<?php

namespace App\Eloquent;

use Illuminate\Validation\Rule;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Eloquent\Media
 *
 * @property int $id
 * @property int $model_id
 * @property string $model_type
 * @property string $collection_name
 * @property string $name
 * @property string $file_name
 * @property string $mime_type
 * @property string $disk
 * @property int $size
 * @property array $manipulations
 * @property array $custom_properties
 * @property int $order_column
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read mixed $extension
 * @property-read mixed $human_readable_size
 * @property-read string $type
 * @property-read mixed $url
 * @property-read \Illuminate\Database\Eloquent\Model|\Eloquent $model
 * @method static \Illuminate\Database\Query\Builder|\Spatie\MediaLibrary\Media ordered()
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereCollectionName($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereCustomProperties($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereDisk($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereFileName($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereManipulations($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereMimeType($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereModelId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereModelType($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereName($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereOrderColumn($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereSize($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Eloquent\Media whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property-read mixed $dimensions
 * @property-read mixed $height
 * @property-read mixed $sizes
 * @property-read mixed $width
 * @property-read mixed $card
 * @property-read mixed $links
 * @property array $responsive_images
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Eloquent\Media whereResponsiveImages($value)
 */
class Media extends \Spatie\MediaLibrary\Models\Media
{
    protected $appends = ['links', 'url', 'width', 'height'];

    protected $hidden = ['pivot', 'manipulations'];

    /**
     * Get the full url to a original media file.
     *
     * @param string $conversionName
     *
     * @return string
     *
     * @throws \Spatie\MediaLibrary\Exceptions\InvalidConversion
     */
    public function getFullUrl(string $conversionName = ''): string
    {
        return secure_url($this->getUrl($conversionName));
    }

    public function getLinksAttribute()
    {
        $manipulations = $this->manipulations;

        return array_reduce(
            array_keys(config('medialibrary.thumbnails')),
            function ($result, $size) use ($manipulations) {
                $result['thumb'][$size] = $this->getFullUrl($size);

                if (isset($manipulations['card-' . $size])) {
                    $result['card'][$size] = $this->getFullUrl('card-' . $size);
                }

                if (isset($manipulations['card-' . $size])) {
                    $result['details'][$size] = $this->getFullUrl('details-' . $size);
                }

                return $result;
            },
            ['thumb' => [], 'card' => [], 'details' => []]
        );
    }

    public function getCardAttribute()
    {
        $manipulations = $this->manipulations;

        return array_reduce(
            array_keys(config('medialibrary.thumbnails')),
            function ($result, $size) use ($manipulations) {

                if (isset($manipulations['card-' . $size])) {
                    $result[$size] = $this->getFullUrl($size);
                }

                return $result;
            },
            []
        ) ?: null;
    }

    public function getUrlAttribute()
    {
        return $this->getFullUrl('xlg');
    }

    /**
     * @param Model|string $model
     * @param null $id
     * @return \Illuminate\Validation\Rules\Exists
     */
    public static function getExistsValidationRuleFor($model, $id = null)
    {
        if (!is_string($model)) {
            $id = (int) $model->getKey();
            $model = get_class($model);
        }

        return Rule::exists('media', 'id')
            ->where(function (Builder $query) use ($model, $id) {
                return $query
                    ->where('model_id', $id)
                    ->where('model_type', $model);
            });
    }

    public function getWidthAttribute()
    {
        return $this->dimensions['width'];
    }

    public function getHeightAttribute()
    {
        return $this->dimensions['height'];
    }

    /**
     * Gets dimensions of the media
     *
     * @return mixed|null
     */
    public function getDimensionsAttribute()
    {
        return $this->dimensions ??
            file_exists($path = $this->getPath()) &&
                ([$this->dimensions['width'], $this->dimensions['height']] = getimagesize($path)) ?
                    $this->dimensions : null;
    }
}
