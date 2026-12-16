<?php

namespace Tests;

use App\User;
use App\Organiser;

trait HandlesUser
{
    /**
     * @var User
     */
    protected $user;

    /**
     * @var Organiser
     */
    protected $organiser;

    /**
     * @return $this
     */
    protected function registerUser()
    {
        $this->user = factory(User::class)->create();

        return $this;
    }

    /**
     * @param User|null $creator
     * @return $this
     */
    protected function registerOrganiser(User $creator = null)
    {
        $oldUser = \Auth::user();

        // Auth creator to set proper created_by
        \Auth::setUser($creator ?? $this->user ?? $this->registerUser()->user);

        $this->organiser = factory(Organiser::class)->create();

        // Return old user
        $oldUser && \Auth::setUser($oldUser);

        return $this;
    }

    /**
     * @param Organiser|null $organiser
     * @param null $url
     * @return $this
     */
    protected function uploadMedia(Organiser $organiser = null, $url = null)
    {
        $organiser = $organiser ?? $this->organiser ?? $this->registerOrganiser()->organiser;

        $organiser->addMediaFromUrl($url ?? 'https://evt.life/media/logo.png')->toMediaCollection();

        return $this;
    }
}