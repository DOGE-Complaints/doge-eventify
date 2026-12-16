<?php

namespace App\Eloquent\Concerns;

use App\Organiser;
use App\User;
use Illuminate\Database\Eloquent\Model;

/** @mixin User */
trait CanCrud
{
    /**
     * @param Model $item
     * @return bool
     */
    public function canUpdate(Model $item)
    {
        return
            // User is Admin
            $this->hasRole('admin')

            // User is owner of the item
            || ($item->created_by === $this->id)

            // User trying to update himself
            || (get_class($item) === User::class && $item->id === $this->id)

            // Custom methods in updated item
            || (method_exists($item, 'canBeUpdatedBy') && $item->canBeUpdatedBy($this))

            // This is Organisible item and User is part of the Organiser
            || $this->organisers->contains(
                'id',
                $item->organiser_id ?? (get_class($item) === Organiser::class ? $item->id : null)
            );
    }

    /**
     * @param Model $item
     * @return bool
     */
    public function canDestroy(Model $item)
    {
        return $this->canUpdate($item);
    }
}