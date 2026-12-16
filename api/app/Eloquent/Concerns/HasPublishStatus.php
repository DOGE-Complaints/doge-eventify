<?php

namespace App\Eloquent\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * @mixin \Shanginn\Postgresql\Eloquent\Model
 */
trait HasPublishStatus
{
    public function publish()
    {
        $this->published = true;
        $this->forceSave();

        return $this;
    }

    public function unpublish()
    {
        $this->published = false;
        $this->forceSave();

        return $this;
    }

    /**
     * Scope a query to only published.
     *
     * @param Builder $query
     * @return Builder
     */
    public function scopePublished(Builder $query)
    {
        return $query->where('published', '=', true);
    }
}
