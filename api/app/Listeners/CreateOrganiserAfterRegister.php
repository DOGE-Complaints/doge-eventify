<?php

namespace App\Listeners;

use App\Events\EmailConfirmed;
use App\Organiser;

class CreateOrganiserAfterRegister
{
    /**
     * Create the event listener.
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     *
     * @param  EmailConfirmed  $event
     */
    public function handle(EmailConfirmed $event)
    {
        if ($orgData = $event->data['organiser'] ?? false) {
            Organiser::create($orgData);

            if (isset($orgData['title'])) {
                $user = $event->user;
                $langs = array_keys($orgData['title']);
                $userLangs = $user->languages ?? [];

                if (count($missedLangs = array_diff($langs, $userLangs))) {
                    $user->languages = array_merge($missedLangs, $userLangs);
                    $user->save();
                }
            }
        }
    }
}