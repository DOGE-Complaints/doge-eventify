<?php

namespace App\Eloquent\Concerns;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Shanginn\Postgresql\Eloquent\Model;

/**
 * @mixin Model
 */
trait Userstamps
{
    use \Wildside\Userstamps\Userstamps;

    /**
     * Get the user that created the model.
     */
    public function creator() : belongsTo
    {
        return $this->belongsTo($this->getUserClass(), 'created_by');
    }

    /**
     * Get the user that edited the model.
     */
    public function editor() : belongsTo
    {
        return $this->belongsTo($this->getUserClass(), 'updated_by');
    }
}