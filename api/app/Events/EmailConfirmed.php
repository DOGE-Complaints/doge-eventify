<?php

namespace App\Events;

use App\User;

class EmailConfirmed
{
    public $data;

    public $user;

    /**
     * Create a new event instance.
     *
     * @param  User  $user
     * @param  array $data
     */
    public function __construct(User $user, $data = null)
    {
        $this->user = $user;
        $this->data = $data;
    }
}